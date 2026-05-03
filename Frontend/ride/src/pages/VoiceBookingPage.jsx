import React, { useState, useRef, useEffect, useCallback } from "react";
import { Mic, MicOff, MapPin, CheckCircle, RefreshCw, Volume2, Navigation } from "lucide-react";

// ─────────────────────────────────────────────────────────────
// VEHICLE CONFIG
// ─────────────────────────────────────────────────────────────
const VEHICLES = [
  { name: "Bike",           emoji: "🏍️", seats: 1, base: 10, perKm: 8  },
  { name: "Auto",           emoji: "🛺",  seats: 3, base: 15, perKm: 12 },
  { name: "Car (4-Seater)", emoji: "🚗",  seats: 4, base: 25, perKm: 15 },
  { name: "SUV (7-Seater)", emoji: "🚙",  seats: 7, base: 30, perKm: 20 },
];

function calcFare(vehicleName, distKm) {
  const v = VEHICLES.find(v => v.name === vehicleName);
  if (!v) return 120;
  return Math.round(v.base + v.perKm * (parseFloat(distKm) || 5));
}

function haversine(la, lo, la2, lo2) {
  const R = 6371, d2r = Math.PI / 180;
  const dL = (la2 - la) * d2r, dN = (lo2 - lo) * d2r;
  const a = Math.sin(dL/2)**2 + Math.cos(la*d2r)*Math.cos(la2*d2r)*Math.sin(dN/2)**2;
  return Math.max(1, Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))));
}

// ─────────────────────────────────────────────────────────────
// SPEECH HELPERS
// ─────────────────────────────────────────────────────────────
function speak(text, onEnd) {
  if (!window.speechSynthesis) { onEnd?.(); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang  = "en-IN";
  u.rate  = 0.92;
  u.pitch = 1.05;
  if (onEnd) u.onend = onEnd;
  window.speechSynthesis.speak(u);
}

// voice-to-vehicle name matching
function matchVehicle(t) {
  const s = t.toLowerCase();
  if (/\bsuv\b|7.seat/i.test(s))       return "SUV (7-Seater)";
  if (/\bcar\b|4.seat|sedan|cab/i.test(s)) return "Car (4-Seater)";
  if (/\bauto\b|rickshaw|tuk/i.test(s)) return "Auto";
  if (/\bbike\b|moto|two.wheel/i.test(s)) return "Bike";
  // number shortcuts
  if (/\bone\b|1/.test(s))   return "Bike";
  if (/\btwo\b|2/.test(s))   return "Auto";
  if (/\bthree\b|3/.test(s)) return "Car (4-Seater)";
  if (/\bfour\b|4/.test(s))  return "SUV (7-Seater)";
  return null;
}

function isYes(t) { return /^(yes|haan|ha|ok|okay|sure|confirm|book|go ahead|do it|yep|correct|right|perfect)$/i.test(t.trim()); }
function isNo(t)  { return /^(no|nahi|na|nope|cancel|stop|change|different|wrong|don't|dont)$/i.test(t.trim()); }

// ─────────────────────────────────────────────────────────────
// NON-DESTINATION FILTER
// ─────────────────────────────────────────────────────────────
const NON_DEST = /^(yes|no|ok|okay|sure|cancel|help|haan|nahi|na|confirm|stop|hi|hello|hey|book|ride)$/i;

function extractDestination(transcript) {
  const t = transcript.toLowerCase().trim();
  const patterns = [
    /(?:go to|take me to|going to|drop me at|navigate to|head to|i want to go to|i need to go to|book.*?to|jaana hai|jana hai|le chalo|jaao)\s+(.+)/i,
    /(.+?)\s+(?:jaana hai|jana hai|jaao|please|drop)/i,
    /(?:mujhe|take me)\s+(.+?)\s+(?:jaana|jana|please|drop)/i,
  ];
  for (const p of patterns) {
    const m = t.match(p);
    if (m) {
      let d = m[1].replace(/\b(by |via |bike|auto|car|suv|please)\b/gi, "").trim();
      if (d.length > 1 && !NON_DEST.test(d)) return d;
    }
  }
  // Fallback: entire transcript IS the destination
  let cleaned = t.replace(/^(please |book |ride |the |a |an )/, "").trim();
  if (cleaned.length > 1 && !NON_DEST.test(cleaned)) return cleaned;
  return null;
}

// ─────────────────────────────────────────────────────────────
// MIC HOOK — listens once and returns final transcript
// ─────────────────────────────────────────────────────────────
function useMic() {
  const recRef = useRef(null);
  const listen = useCallback((onResult, onError) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { onError("Browser doesn't support voice. Please use Chrome."); return; }
    window.speechSynthesis.cancel(); // stop speaking before listening
    const rec = new SR();
    recRef.current = rec;
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    let heard = "";
    rec.onresult = (e) => { heard = Array.from(e.results).map(r => r[0].transcript).join(" "); };
    rec.onend    = () => onResult(heard);
    rec.onerror  = (e) => onError(e.error === "not-allowed" ? "Mic blocked. Please allow microphone." : "Couldn't hear you. Try again.");
    rec.start();
  }, []);
  const stop = useCallback(() => { try { recRef.current?.stop(); } catch(e) { console.error(e); } }, []);
  return { listen, stop };
}

// ─────────────────────────────────────────────────────────────
// STEP INDICATOR
// ─────────────────────────────────────────────────────────────
const STEP_LABELS = ["GPS", "Destination", "Vehicle", "Confirm"];
function StepBar({ current }) {
  const steps = ["gps", "destination", "vehicle", "confirm"];
  const idx   = steps.indexOf(current);
  return (
    <div className="flex items-center justify-center gap-2 py-3 px-4">
      {STEP_LABELS.map((label, i) => (
        <React.Fragment key={label}>
          <div className="flex flex-col items-center gap-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              i < idx  ? "bg-green-500 text-white" :
              i === idx ? "bg-orange-500 text-white ring-4 ring-orange-300" :
              "bg-gray-700 text-gray-400"
            }`}>
              {i < idx ? "✓" : i + 1}
            </div>
            <span className={`text-xs ${i === idx ? "text-orange-400 font-bold" : "text-gray-500"}`}>{label}</span>
          </div>
          {i < STEP_LABELS.length - 1 && (
            <div className={`flex-1 h-0.5 mb-4 rounded-full ${i < idx ? "bg-green-500" : "bg-gray-700"}`}/>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ANIMATED MIC BUTTON
// ─────────────────────────────────────────────────────────────
function MicBtn({ listening, disabled, onClick }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className={`w-24 h-24 rounded-full flex items-center justify-center shadow-2xl transition-all mx-auto ${
        listening  ? "bg-red-600 scale-110 ring-8 ring-red-400/40" :
        disabled   ? "bg-gray-700 cursor-not-allowed" :
        "bg-gradient-to-br from-orange-500 to-red-600 hover:scale-105 active:scale-95"
      }`}>
      {listening
        ? <MicOff className="text-white" size={36}/>
        : <Mic    className="text-white" size={36}/>
      }
    </button>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────
export default function VoiceBookingPage({ user, setCurrentPage, setDestination, setVoiceVehicle }) {
  // wizard step: gps | destination | vehicle | confirm | done
  const [step,        setStep]       = useState("gps");
  const [listening,   setListening]  = useState(false);
  const [statusMsg,   setStatusMsg]  = useState("");
  const [errorMsg,    setErrorMsg]   = useState("");
  const [transcript,  setTranscript] = useState("");

  // collected data
  const [pickup,      setPickup]     = useState(null);
  const [dest,        setDest]       = useState(null);   // { lat, lng, name }
  const [vehicle,     setVehicle]    = useState(null);   // vehicle name string
  const [distKm,      setDistKm]     = useState(5);

  const { listen, stop } = useMic();
  const greetedRef = useRef(false);

  const fare = vehicle ? calcFare(vehicle, distKm) : null;

  // ── 1. On mount: greet + auto get GPS ───────────────────
  useEffect(() => {
    if (greetedRef.current) return;
    greetedRef.current = true;
    const name = user?.name?.split(" ")[0] || "there";
    setStatusMsg("Getting your location...");
    speak(`Hello ${name}! Let me first get your current location.`, () => getGPS());
  }, []); // eslint-disable-line

  // ── GPS ─────────────────────────────────────────────────
  const getGPS = useCallback(() => {
    setStep("gps");
    setStatusMsg("Fetching GPS location...");
    setErrorMsg("");
    if (!navigator.geolocation) {
      setErrorMsg("GPS not supported. Please allow location access.");
      setPickup({ lat: 26.9124, lng: 75.7873, name: "Jaipur, Rajasthan (default)" });
      goToDestStep({ lat: 26.9124, lng: 75.7873, name: "Jaipur, Rajasthan" });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        try {
          const res  = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
          const data = await res.json();
          const loc  = { lat, lng, name: data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}` };
          setPickup(loc);
          goToDestStep(loc);
        } catch {
          const loc = { lat, lng, name: `${lat.toFixed(4)}, ${lng.toFixed(4)}` };
          setPickup(loc);
          goToDestStep(loc);
        }
      },
      () => {
        // GPS denied — use Jaipur default
        const loc = { lat: 26.9124, lng: 75.7873, name: "Jaipur, Rajasthan (default)" };
        setPickup(loc);
        setErrorMsg("Location permission denied — using default location.");
        goToDestStep(loc);
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  }, []); // eslint-disable-line

  // ── Go to destination step ───────────────────────────────
  const goToDestStep = useCallback((loc) => {
    const shortName = loc.name.split(",")[0];
    setStep("destination");
    setStatusMsg("");
    setErrorMsg("");
    speak(`Got it! Your pickup is ${shortName}. Now tell me — where would you like to go?`, () => {
      setTimeout(() => startDestListen(), 400);
    });
  }, []); // eslint-disable-line

  // ── Listen for destination ───────────────────────────────
  const startDestListen = useCallback(() => {
    setListening(true);
    setStatusMsg("Listening for destination...");
    setTranscript("");
    listen(
      (text) => {
        setListening(false);
        setTranscript(text);
        if (!text.trim()) {
          setStatusMsg("Nothing heard.");
          speak("I didn't hear anything. Please try again.", () => setTimeout(startDestListen, 600));
          return;
        }
        const dest = extractDestination(text);
        if (!dest) {
          setStatusMsg("Couldn't catch the destination.");
          speak("Sorry, I couldn't catch the destination. Please say something like: Take me to the airport.", () => setTimeout(startDestListen, 600));
          return;
        }
        searchDestination(dest);
      },
      (err) => { setListening(false); setErrorMsg(err); setStatusMsg(""); }
    );
  }, [listen]); // eslint-disable-line

  // ── Search destination via Nominatim ────────────────────
  const searchDestination = useCallback(async (query) => {
    setStatusMsg(`Searching for "${query}"...`);
    speak(`Searching for ${query}.`);
    try {
      const lat = pickup?.lat || 26.9124, lng = pickup?.lng || 75.7873;
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5&lat=${lat}&lon=${lng}&addressdetails=1`;
      const places = await (await fetch(url)).json();
      if (!places.length) throw new Error("not found");
      const p   = places[0];
      const loc = { lat: +p.lat, lng: +p.lon, name: p.display_name };
      const km  = haversine(lat, lng, loc.lat, loc.lng);
      setDest(loc);
      setDistKm(km);
      const shortName = p.display_name.split(",").slice(0, 2).join(", ");
      setStatusMsg(`Found: ${shortName}`);
      speak(`Found ${shortName}. Is this correct? Say Yes or No.`, () => {
        setTimeout(() => listenDestConfirm(loc, km), 400);
      });
    } catch {
      setStatusMsg("Location not found.");
      speak(`Couldn't find ${query}. Please try again.`, () => setTimeout(startDestListen, 600));
    }
  }, [pickup]); // eslint-disable-line

  // ── Confirm destination by voice ────────────────────────
  const listenDestConfirm = useCallback((loc, km) => {
    setListening(true);
    setStatusMsg("Say Yes or No...");
    listen(
      (text) => {
        setListening(false);
        if (isYes(text)) {
          setStatusMsg("Destination confirmed!");
          setStep("vehicle");
          speak("Great! Now which vehicle would you like? Bike, Auto, Car, or SUV?", () => {
            setTimeout(() => startVehicleListen(), 400);
          });
        } else if (isNo(text)) {
          setDest(null);
          speak("No problem. Please tell me your destination again.", () => setTimeout(startDestListen, 400));
        } else {
          speak("Please say Yes or No.", () => setTimeout(() => listenDestConfirm(loc, km), 400));
        }
      },
      (err) => { setListening(false); setErrorMsg(err); }
    );
  }, [listen]); // eslint-disable-line

  // ── Listen for vehicle ───────────────────────────────────
  const startVehicleListen = useCallback(() => {
    setListening(true);
    setStatusMsg("Listening for vehicle choice...");
    listen(
      (text) => {
        setListening(false);
        const v = matchVehicle(text);
        if (v) {
          setVehicle(v);
          const f = calcFare(v, distKm);
          setStep("confirm");
          setStatusMsg(`${v} selected — ₹${f}`);
          speak(`${v} selected! The fare will be approximately ${f} rupees for ${distKm} kilometers. Say Yes to confirm and book, or No to change.`, () => {
            setTimeout(() => listenFinalConfirm(v, f), 400);
          });
        } else {
          speak("I didn't catch that. Please say Bike, Auto, Car, or SUV.", () => setTimeout(startVehicleListen, 400));
        }
      },
      (err) => { setListening(false); setErrorMsg(err); }
    );
  }, [listen, distKm]); // eslint-disable-line

  // ── Final confirm ─────────────────────────────────────────
  const listenFinalConfirm = useCallback((v, f) => {
    setListening(true);
    setStatusMsg("Say Yes to book or No to change...");
    listen(
      (text) => {
        setListening(false);
        if (isYes(text)) {
          bookRide(v);
        } else if (isNo(text)) {
          setStep("vehicle");
          setVehicle(null);
          speak("Okay! Which vehicle would you like? Bike, Auto, Car, or SUV?", () => setTimeout(startVehicleListen, 400));
        } else {
          speak("Please say Yes to confirm or No to change.", () => setTimeout(() => listenFinalConfirm(v, f), 400));
        }
      },
      (err) => { setListening(false); setErrorMsg(err); }
    );
  }, [listen]); // eslint-disable-line

  // ── Book — hand off to BookingPage ───────────────────────
  const bookRide = useCallback((v) => {
    speak("Booking your ride now. Please wait!", () => {
      setDestination(dest);
      setVoiceVehicle(v);
      setCurrentPage("booking");
    });
    setStep("done");
    setStatusMsg("Booking...");
  }, [dest, setDestination, setVoiceVehicle, setCurrentPage]);

  // ─────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">

      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-red-600 px-6 py-5">
        <h1 className="text-2xl font-bold text-white">🎤 Voice Booking</h1>
        <p className="text-orange-100 text-sm mt-1">Hands-free ride booking — just speak</p>
      </div>

      {/* Step bar */}
      <div className="bg-gray-800 border-b border-gray-700">
        <StepBar current={step}/>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 gap-6">

        {/* ── GPS step ── */}
        {step === "gps" && (
          <div className="text-center space-y-4">
            <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto">
              <Navigation className="text-blue-400 animate-pulse" size={40}/>
            </div>
            <p className="text-white text-xl font-bold">Getting your location...</p>
            <p className="text-gray-400 text-sm">Please allow location permission</p>
            {errorMsg && <p className="text-red-400 text-sm">{errorMsg}</p>}
            <button onClick={getGPS} className="mt-4 bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-blue-500">
              Try Again
            </button>
          </div>
        )}

        {/* ── Destination step ── */}
        {step === "destination" && (
          <div className="w-full max-w-md space-y-5">
            {/* Pickup info */}
            {pickup && (
              <div className="bg-green-900/40 border border-green-700 rounded-2xl p-4 flex items-start gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full mt-1 flex-shrink-0"/>
                <div>
                  <p className="text-green-400 text-xs font-bold uppercase tracking-wide">Your Pickup</p>
                  <p className="text-white text-sm mt-1">{pickup.name.split(",").slice(0, 3).join(", ")}</p>
                </div>
              </div>
            )}

            {/* Listening area */}
            <div className="bg-gray-800 border border-gray-700 rounded-3xl p-6 text-center space-y-4">
              <p className="text-gray-300 text-lg font-semibold">Where would you like to go?</p>
              {transcript && (
                <div className="bg-orange-500/20 border border-orange-500/40 rounded-2xl px-4 py-3">
                  <p className="text-orange-300 text-sm italic">"{transcript}"</p>
                </div>
              )}
              <p className={`text-sm ${listening ? "text-red-400 animate-pulse" : "text-gray-400"}`}>
                {listening ? "🎤 Listening..." : statusMsg || "Tap mic to speak"}
              </p>
              <MicBtn listening={listening} disabled={false} onClick={() => listening ? stop() : startDestListen()}/>
              {errorMsg && <p className="text-red-400 text-xs">{errorMsg}</p>}
            </div>

            {/* Quick destination chips */}
            <div>
              <p className="text-gray-500 text-xs mb-2 text-center">Quick options:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {["Airport", "Hospital", "Railway Station", "City Mall", "Bus Stand"].map(place => (
                  <button key={place} onClick={() => searchDestination(place)}
                    className="bg-gray-700 text-gray-300 text-xs px-4 py-2 rounded-full border border-gray-600 hover:border-orange-500 hover:text-orange-300 transition-all">
                    {place}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Vehicle step ── */}
        {step === "vehicle" && (
          <div className="w-full max-w-md space-y-5">
            {/* Route summary */}
            <div className="bg-gray-800 rounded-2xl p-4 flex items-center gap-3 border border-gray-700">
              <MapPin className="text-red-400 flex-shrink-0" size={18}/>
              <div className="flex-1 min-w-0">
                <p className="text-gray-400 text-xs">Going to</p>
                <p className="text-white text-sm font-semibold truncate">{dest?.name.split(",").slice(0, 2).join(", ")}</p>
              </div>
              <span className="text-orange-400 text-sm font-bold flex-shrink-0">{distKm} km</span>
            </div>

            {/* Vehicle cards */}
            <p className="text-white font-bold text-lg text-center">Choose your vehicle</p>
            <div className="grid grid-cols-2 gap-3">
              {VEHICLES.map(v => (
                <button key={v.name} onClick={() => {
                    setVehicle(v.name);
                    const f = calcFare(v.name, distKm);
                    setStep("confirm");
                    speak(`${v.name} selected! Fare is ${f} rupees. Say Yes to book or No to change.`, () => setTimeout(() => listenFinalConfirm(v.name, f), 400));
                  }}
                  className={`flex flex-col items-center py-4 px-3 rounded-2xl border-2 transition-all ${
                    vehicle === v.name
                      ? "bg-orange-500 border-orange-400 text-white"
                      : "bg-gray-800 border-gray-600 text-gray-300 hover:border-orange-500 active:scale-95"
                  }`}>
                  <span className="text-3xl mb-1">{v.emoji}</span>
                  <span className="text-sm font-bold">{v.name.split(" ")[0]}</span>
                  <span className="text-xs text-gray-400">{v.seats} seat{v.seats > 1 ? "s" : ""}</span>
                  <span className="text-sm font-bold text-orange-400 mt-1">₹{calcFare(v.name, distKm)}</span>
                </button>
              ))}
            </div>

            {/* Voice option */}
            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-4 text-center space-y-3">
              <p className="text-gray-400 text-sm">Or say: "Bike", "Auto", "Car", "SUV"</p>
              <p className={`text-sm ${listening ? "text-red-400 animate-pulse" : "text-gray-500"}`}>
                {listening ? "🎤 Listening..." : statusMsg}
              </p>
              <MicBtn listening={listening} disabled={false} onClick={() => listening ? stop() : startVehicleListen()}/>
            </div>
            {errorMsg && <p className="text-red-400 text-sm text-center">{errorMsg}</p>}
          </div>
        )}

        {/* ── Confirm step ── */}
        {step === "confirm" && dest && vehicle && (
          <div className="w-full max-w-md space-y-4">
            <div className="text-center mb-2">
              <p className="text-gray-400 text-sm">Booking summary</p>
              <p className="text-white text-2xl font-bold mt-1">₹{fare}</p>
            </div>

            {/* Summary card */}
            <div className="bg-gray-800 rounded-3xl p-5 border border-gray-700 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full mt-1.5 flex-shrink-0"/>
                <div>
                  <p className="text-green-400 text-xs font-bold uppercase">Pickup</p>
                  <p className="text-white text-sm">{pickup?.name.split(",").slice(0, 2).join(", ")}</p>
                </div>
              </div>
              <div className="w-0.5 h-4 bg-gray-600 ml-1.5"/>
              <div className="flex items-start gap-3">
                <MapPin className="text-red-400 flex-shrink-0 mt-0.5" size={14}/>
                <div>
                  <p className="text-red-400 text-xs font-bold uppercase">Drop</p>
                  <p className="text-white text-sm">{dest.name.split(",").slice(0, 2).join(", ")}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-700">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{VEHICLES.find(v => v.name === vehicle)?.emoji}</span>
                  <span className="text-white font-semibold">{vehicle}</span>
                </div>
                <div className="text-right">
                  <p className="text-orange-400 font-bold text-lg">₹{fare}</p>
                  <p className="text-gray-500 text-xs">{distKm} km</p>
                </div>
              </div>
            </div>

            {/* Voice confirmation area */}
            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-4 text-center space-y-3">
              <p className="text-gray-400 text-sm">Say <span className="text-green-400 font-bold">"Yes"</span> to confirm or <span className="text-red-400 font-bold">"No"</span> to change</p>
              <p className={`text-sm ${listening ? "text-red-400 animate-pulse font-semibold" : "text-gray-500"}`}>
                {listening ? "🎤 Listening..." : statusMsg || "Tap mic to speak"}
              </p>
              <MicBtn listening={listening} disabled={false} onClick={() => listening ? stop() : listenFinalConfirm(vehicle, fare)}/>
            </div>

            {/* Manual buttons */}
            <div className="flex gap-3">
              <button onClick={() => bookRide(vehicle)}
                className="flex-1 bg-green-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:bg-green-500 active:scale-95 transition-all">
                ✅ Yes, Book Now!
              </button>
              <button onClick={() => {
                  setStep("vehicle"); setVehicle(null);
                  speak("Okay! Please choose a different vehicle.");
                }}
                className="flex-1 bg-gray-700 text-gray-300 py-4 rounded-2xl font-bold hover:bg-gray-600 transition-all">
                ❌ Change
              </button>
            </div>
            {errorMsg && <p className="text-red-400 text-sm text-center">{errorMsg}</p>}
          </div>
        )}

        {/* ── Done / redirecting ── */}
        {step === "done" && (
          <div className="text-center space-y-4">
            <CheckCircle className="text-green-500 mx-auto" size={72}/>
            <p className="text-white text-2xl font-bold">Booking your ride!</p>
            <p className="text-gray-400">Taking you to the ride screen...</p>
            <div className="flex justify-center gap-2">
              {[0, 0.2, 0.4].map((d, i) => (
                <div key={i} className="w-3 h-3 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: `${d}s` }}/>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom nav bar */}
      {step !== "done" && step !== "gps" && (
        <div className="bg-gray-800 border-t border-gray-700 px-4 py-3 flex items-center justify-between">
          <button onClick={() => setCurrentPage("dashboard")} className="text-gray-500 text-sm hover:text-gray-300">
            ← Cancel
          </button>
          <button onClick={() => {
              window.speechSynthesis.cancel();
              greetedRef.current = false;
              setStep("gps"); setPickup(null); setDest(null); setVehicle(null);
              setTranscript(""); setStatusMsg(""); setErrorMsg(""); setListening(false);
              setTimeout(() => {
                greetedRef.current = true;
                setStatusMsg("Getting your location...");
                getGPS();
              }, 100);
            }}
            className="flex items-center gap-2 text-gray-500 text-sm hover:text-gray-300">
            <RefreshCw size={14}/> Start Over
          </button>
          <button onClick={() => speak(statusMsg || "Please speak your destination.")}
            className="text-gray-500 hover:text-gray-300">
            <Volume2 size={20}/>
          </button>
        </div>
      )}
    </div>
  );
}
