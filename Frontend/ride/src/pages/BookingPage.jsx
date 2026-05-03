import React, { useState, useEffect, useRef, useCallback } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import {
  MapPin, Clock, Phone, Star, Navigation, CheckCircle,
  MessageCircle, Shield, ChevronRight, Smartphone, LocateFixed, Search,
} from "lucide-react";
import PaymentPage from "./PaymentPage";
import { rideAPI } from "../api";

// ══════════════════════════════════════════════════════════
// UTILS
// ══════════════════════════════════════════════════════════
const R2D = Math.PI / 180;
function getDistance(la, lo, la2, lo2) {
  const dL = (la2 - la) * R2D, dN = (lo2 - lo) * R2D;
  const a = Math.sin(dL/2)**2 + Math.cos(la*R2D)*Math.cos(la2*R2D)*Math.sin(dN/2)**2;
  return (6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))).toFixed(1);
}
function getBearing(la, lo, la2, lo2) {
  const d = (lo2 - lo) * R2D;
  const y = Math.sin(d) * Math.cos(la2*R2D);
  const x = Math.cos(la*R2D)*Math.sin(la2*R2D) - Math.sin(la*R2D)*Math.cos(la2*R2D)*Math.cos(d);
  return ((Math.atan2(y,x)/R2D) + 360) % 360;
}
function lerp(a, b, t) { return a + (b - a) * t; }
function easeInOut(t) { return t < 0.5 ? 2*t*t : -1+(4-2*t)*t; }

// ══════════════════════════════════════════════════════════
// PRICING
// ══════════════════════════════════════════════════════════
const RATES = {
  "Bike":           { base:10, perKm:8  },
  "Auto":           { base:15, perKm:12 },
  "Car (4-Seater)": { base:25, perKm:15 },
  "SUV (7-Seater)": { base:30, perKm:20 },
};
const calcFare = (name, km) => {
  const r = RATES[name] || { base:20, perKm:12 };
  return Math.round(r.base + r.perKm * parseFloat(km||0));
};

// ══════════════════════════════════════════════════════════
// VEHICLE MAP ICONS  — top-down SVG, rotate with bearing
// ══════════════════════════════════════════════════════════
const VCOLORS = {
  "Bike":"#3b82f6","Auto":"#f59e0b",
  "Car (4-Seater)":"#f97316","SUV (7-Seater)":"#8b5cf6",
};
function vehicleSVGBody(name, c) {
  if (name === "Bike") return `
    <rect x="20" y="8" width="4" height="28" rx="2" fill="white" opacity=".95"/>
    <rect x="13" y="11" width="18" height="3" rx="1.5" fill="white" opacity=".75"/>
    <ellipse cx="22" cy="10" rx="3" ry="4" fill="#1e293b"/>
    <ellipse cx="22" cy="34" rx="3" ry="4" fill="#1e293b"/>
    <ellipse cx="22" cy="22" rx="2.5" ry="3" fill="${c}" opacity=".6"/>`;
  if (name === "Auto") return `
    <rect x="14" y="10" width="16" height="24" rx="4" fill="white" opacity=".95"/>
    <rect x="15.5" y="12" width="13" height="9" rx="2" fill="${c}" opacity=".65"/>
    <rect x="14" y="22" width="3.5" height="9" rx="1.5" fill="${c}" opacity=".4"/>
    <ellipse cx="22" cy="10" rx="3.5" ry="4" fill="#1e293b"/>
    <ellipse cx="13" cy="31" rx="3" ry="3.5" fill="#1e293b"/>
    <ellipse cx="31" cy="31" rx="3" ry="3.5" fill="#1e293b"/>`;
  if (name === "SUV (7-Seater)") return `
    <rect x="12" y="8" width="20" height="28" rx="5" fill="white" opacity=".95"/>
    <rect x="13.5" y="10" width="17" height="12" rx="2.5" fill="${c}" opacity=".65"/>
    <rect x="13.5" y="24" width="17" height="8" rx="2" fill="${c}" opacity=".45"/>
    <rect x="9"  y="11" width="5" height="9" rx="2.5" fill="#1e293b"/>
    <rect x="30" y="11" width="5" height="9" rx="2.5" fill="#1e293b"/>
    <rect x="9"  y="22" width="5" height="9" rx="2.5" fill="#1e293b"/>
    <rect x="30" y="22" width="5" height="9" rx="2.5" fill="#1e293b"/>`;
  // Car default
  return `
    <rect x="14" y="9" width="16" height="26" rx="5" fill="white" opacity=".95"/>
    <rect x="15.5" y="11" width="13" height="10" rx="2" fill="${c}" opacity=".65"/>
    <rect x="15.5" y="23" width="13" height="7" rx="1.5" fill="${c}" opacity=".45"/>
    <rect x="11" y="13" width="4.5" height="8" rx="2" fill="#1e293b"/>
    <rect x="28.5" y="13" width="4.5" height="8" rx="2" fill="#1e293b"/>
    <rect x="11" y="23" width="4.5" height="8" rx="2" fill="#1e293b"/>
    <rect x="28.5" y="23" width="4.5" height="8" rx="2" fill="#1e293b"/>`;
}
function makeVehicleIcon(name = "Car (4-Seater)", deg = 0) {
  const c = VCOLORS[name] || "#f97316";
  return L.divIcon({
    className: "",
    html: `<div style="width:44px;height:44px;transform:rotate(${deg}deg);display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 4px 12px rgba(0,0,0,0.5))">
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        <circle cx="22" cy="22" r="22" fill="${c}" opacity=".15"/>
        <circle cx="22" cy="22" r="17" fill="${c}"/>
        ${vehicleSVGBody(name, c)}
        <polygon points="22,4 18.5,10 25.5,10" fill="white" opacity=".95"/>
      </svg></div>`,
    iconSize: [44,44], iconAnchor: [22,22],
  });
}
function makePickupIcon() {
  return L.divIcon({
    className:"",
    html:`<div style="width:22px;height:22px;background:#22c55e;border-radius:50%;border:3px solid white;box-shadow:0 0 0 6px rgba(34,197,94,.25),0 2px 8px rgba(0,0,0,.3)"></div>`,
    iconSize:[22,22], iconAnchor:[11,11],
  });
}
function makeDestIcon() {
  return L.divIcon({
    className:"",
    html:`<div style="display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 3px 6px rgba(0,0,0,.4))">
      <div style="background:#ef4444;width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white"></div>
      <div style="width:2px;height:10px;background:#ef4444;border-radius:1px"></div>
    </div>`,
    iconSize:[28,38], iconAnchor:[14,38],
  });
}

// ══════════════════════════════════════════════════════════
// MAP ENGINE — single instance, RAF-based 60fps animation
// ══════════════════════════════════════════════════════════
function MapEngine({ pickup, destination, carTarget, vehicleName  }) {
  const map        = useMap();
  const carMarker  = useRef(null);
  const curPos     = useRef(null);          // actual rendered position
  const rafId      = useRef(null);
  const routeLine  = useRef(null);
  const travLine   = useRef(null);
  const destMarker = useRef(null);
  const pickMarker = useRef(null);
  const initDone   = useRef(false);

  // ── init markers once ──────────────────────────────────
  useEffect(() => {
    if (initDone.current) return;
    initDone.current = true;
    curPos.current = { ...carTarget };

    pickMarker.current = L.marker([pickup.lat, pickup.lng], { icon: makePickupIcon(), zIndexOffset: 500 })
      .addTo(map).bindTooltip("📍 Pickup", { permanent:false });

    carMarker.current = L.marker([carTarget.lat, carTarget.lng], {
      icon: makeVehicleIcon(vehicleName, 0),
      zIndexOffset: 1000,
    }).addTo(map);

    map.setView([pickup.lat, pickup.lng], 14);
    return () => {
      cancelAnimationFrame(rafId.current);
      map.eachLayer(l => { try { map.removeLayer(l); } catch(err){
         console.error(err);
      } });
    };
  }, []); // eslint-disable-line

  // ── update pickup marker if pickup changes ─────────────
  useEffect(() => {
    if (!initDone.current || !pickMarker.current) return;
    pickMarker.current.setLatLng([pickup.lat, pickup.lng]);
    map.setView([pickup.lat, pickup.lng], 14, { animate:true });
  }, [pickup.lat, pickup.lng]); // eslint-disable-line

  // ── add destination + route when set ──────────────────
  useEffect(() => {
    if (!destination || !initDone.current) return;
    if (destMarker.current) try { map.removeLayer(destMarker.current); } catch(err){ console.error(err);}
    if (routeLine.current)  try { map.removeLayer(routeLine.current); } catch(err){ console.error(err);}
    if (travLine.current)   try { map.removeLayer(travLine.current); } catch(err){ console.error(err);}

    destMarker.current = L.marker([destination.lat, destination.lng], {
      icon: makeDestIcon(), zIndexOffset: 500
    }).addTo(map).bindTooltip("🏁 Drop", { permanent:false });

    routeLine.current = L.polyline(
      [[pickup.lat,pickup.lng],[destination.lat,destination.lng]],
      { color:"#94a3b8", weight:5, dashArray:"10 7", opacity:.65 }
    ).addTo(map);

    travLine.current = L.polyline([], { color:"#22c55e", weight:5, opacity:.9 }).addTo(map);

    map.fitBounds(
      L.latLngBounds([[pickup.lat,pickup.lng],[destination.lat,destination.lng]]),
      { padding:[60,60], animate:true }
    );
  }, [destination?.lat, destination?.lng]); // eslint-disable-line

  // ── RAF smooth animation every time carTarget changes ─
  useEffect(() => {
    if (!carMarker.current || !curPos.current) return;

    const from     = { ...curPos.current };
    const to       = carTarget;
    const DURATION = 2200; // ms for this segment
    const startT   = performance.now();
    const bearing  = getBearing(from.lat, from.lng, to.lat, to.lng);

    // Update icon rotation immediately
    carMarker.current.setIcon(makeVehicleIcon(vehicleName, bearing));

    cancelAnimationFrame(rafId.current);

    function step(now) {
      const elapsed = now - startT;
      const raw     = Math.min(1, elapsed / DURATION);
      const t       = easeInOut(raw);           // smooth ease

      const lat = lerp(from.lat, to.lat, t);
      const lng = lerp(from.lng, to.lng, t);

      // Move marker — direct Leaflet call, no React re-render
      carMarker.current.setLatLng([lat, lng]);

      // Update travelled line
      if (travLine.current && pickup) {
        travLine.current.setLatLngs([[pickup.lat,pickup.lng],[lat,lng]]);
      }

      // Camera follow — smooth pan only every ~8 frames
      if (Math.floor(raw * 100) % 8 === 0) {
        map.panTo([lat, lng], { animate:true, duration:0.4, easeLinearity:0.5 });
      }

      curPos.current = { lat, lng };

      if (raw < 1) rafId.current = requestAnimationFrame(step);
    }

    rafId.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId.current);
  }, [carTarget.lat, carTarget.lng]); // eslint-disable-line

  return null;
}

// ══════════════════════════════════════════════════════════
// LOCATION SEARCH (pickup + destination)
// ══════════════════════════════════════════════════════════
function LocationSearch({ placeholder, onSelect, defaultValue = "" }) {
  const [q, setQ]       = useState(defaultValue);
  const [res, setRes]   = useState([]);
  const [busy, setBusy] = useState(false);
  const timer           = useRef(null);

  useEffect(() => { setQ(defaultValue); }, [defaultValue]);

  const search = v => {
    setQ(v); clearTimeout(timer.current);
    if (v.length < 3) { setRes([]); return; }
    setBusy(true);
    timer.current = setTimeout(async () => {
      try {
        setRes(await (await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(v)}&format=json&limit=6&countrycodes=in`
        )).json());
      } catch(err) { console.error(err); } setBusy(false);
    }, 400);
  };
  const pick = p => {
    setQ(p.display_name.split(",").slice(0,2).join(","));
    setRes([]);
    onSelect({ lat:+p.lat, lng:+p.lon, name:p.display_name });
  };

  return (
    <div className="relative w-full">
      <div className="relative">
        <input value={q} onChange={e => search(e.target.value)} autoComplete="off"
          placeholder={placeholder}
          className="w-full border-2 border-gray-200 pl-4 pr-10 py-3 rounded-xl text-sm focus:border-orange-500 focus:outline-none"/>
        {busy
          ? <div className="absolute right-3 top-3.5 w-4 h-4 border-2 border-orange-400 border-t-transparent rounded-full animate-spin"/>
          : <Search className="absolute right-3 top-3.5 text-gray-400" size={16}/>
        }
      </div>
      {res.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1 bg-white border-2 border-orange-200 rounded-2xl shadow-2xl overflow-y-auto max-h-56 z-[9999]">
          {res.map((p,i) => (
            <div key={i} onMouseDown={e=>{e.preventDefault(); pick(p);}}
              className="flex items-start gap-3 px-4 py-3 border-b border-gray-100 last:border-0 cursor-pointer hover:bg-orange-50 active:bg-orange-100">
              <MapPin className="text-orange-500 flex-shrink-0 mt-0.5" size={14}/>
              <p className="text-sm text-gray-800 leading-snug">{p.display_name}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// SHARED BUTTONS
// ══════════════════════════════════════════════════════════
function SOSBtn({ user, driver, pickup }) {
  const [sent, setSent] = useState(false);
  return (
    <button onClick={() => {
      window.open(`https://wa.me/?text=${encodeURIComponent(
        `🚨 SOS!\n${user?.name} needs help!\nhttps://maps.google.com/?q=${pickup.lat},${pickup.lng}\nDriver: ${driver?.name||"N/A"} | ${driver?.phone||"N/A"}`
      )}`,"_blank");
      setSent(true); setTimeout(()=>setSent(false),5000);
    }} className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-bold text-sm shadow-lg ${sent?"bg-gray-500 text-white":"bg-red-600 text-white hover:bg-red-700"}`}>
      <Shield size={16}/>{sent?"Sent ✅":"🚨 SOS"}
    </button>
  );
}
function WABtn({ driver, pickup, destination, isJourney }) {
  return (
    <button onClick={() => {
      const msg = isJourney
        ? `🚗 Ride started!\nDriver: ${driver?.name}\nFrom: ${pickup.name?.split(",")[0]}\nTo: ${destination?.name?.split(",")[0]}`
        : `🚗 Driver coming!\n${driver?.name} | ${driver?.phone}\n${driver?.vehicle} (${driver?.plate})\nPickup: https://maps.google.com/?q=${pickup.lat},${pickup.lng}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`,"_blank");
    }} className="flex items-center gap-2 bg-green-500 text-white px-4 py-3 rounded-2xl font-bold text-sm shadow-lg hover:bg-green-600">
      <MessageCircle size={16}/> Share
    </button>
  );
}

// ══════════════════════════════════════════════════════════
// MAIN BookingPage
// ══════════════════════════════════════════════════════════
const DRIVER_START = { lat:26.938, lng:75.812 };
const DEFAULT_PICKUP = { lat:26.9124, lng:75.7873, name:"Jaipur, Rajasthan" };

export default function BookingPage({ user, destination: initDest, initialVehicleName, setCurrentPage }) {
  const [pickup, setPickup]     = useState(DEFAULT_PICKUP);
  const [dest, setDest]         = useState(initDest || null);
  const [step, setStep]         = useState("select");   // select|searching|found|journey|completed|payment|rating
  const [vehicle, setVehicle]   = useState(
    initialVehicleName
      ? { id: initialVehicleName, name: initialVehicleName, icon: {"Bike":"🏍️","Auto":"🛺","Car (4-Seater)":"🚗","SUV (7-Seater)":"🚙"}[initialVehicleName] || "🚗", color: "from-orange-500 to-red-600" }
      : null
  );
  const [driver, setDriver]     = useState(null);
  const [otp, setOtp]           = useState("");
  const [driverInput, setDriverInput] = useState("");
  const [carTarget, setCarTarget] = useState(DRIVER_START);  // where car should move TO
  const [eta, setEta]           = useState("8 mins");
  const [finalFare, setFinalFare] = useState(0);
  const [locBusy, setLocBusy]   = useState(false);
  const [mapPhase, setMapPhase] = useState("pre"); // pre|journey

  const moveInterval = useRef(null);
  const moveStep     = useRef(0);

  const vehicles = [
    { id:1, name:"Bike",           icon:"🏍️", time:"2 mins", color:"from-blue-500 to-blue-600" },
    { id:2, name:"Auto",           icon:"🛺",  time:"3 mins", color:"from-yellow-500 to-orange-500" },
    { id:3, name:"Car (4-Seater)", icon:"🚗",  time:"5 mins", color:"from-orange-500 to-red-600" },
    { id:4, name:"SUV (7-Seater)", icon:"🚙",  time:"7 mins", color:"from-purple-500 to-pink-600" },
  ];

  const distKm    = dest ? getDistance(pickup.lat, pickup.lng, dest.lat, dest.lng) : 0;
  const estFare   = vehicle ? calcFare(vehicle.name, distKm) : 0;

  // ── GPS: get current location ────────────────────────
  const getMyLocation = () => {
    if (!navigator.geolocation) { alert("Browser me GPS support nahi hai."); return; }
    setLocBusy(true);
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const { latitude: lat, longitude: lng } = pos.coords;
        try {
          const data = await (await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
          )).json();
          setPickup({ lat, lng, name: data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}` });
        } catch(err) {
          console.error(err);
          setPickup({ lat, lng, name: `${lat.toFixed(4)}, ${lng.toFixed(4)}` });
        }
        setLocBusy(false);
      },
      () => { alert("Location access denied. Please allow location permission."); setLocBusy(false); }
    );
  };

  // ── If coming from voice booking, auto-get GPS + skip to searching ───
  useEffect(() => {
    if (initialVehicleName && initDest) {
      // Get real GPS pickup then jump straight to searching
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const { latitude: lat, longitude: lng } = pos.coords;
            try {
              const data = await (await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`)).json();
              setPickup({ lat, lng, name: data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}` });
            } catch { setPickup({ lat, lng, name: `${lat.toFixed(4)}, ${lng.toFixed(4)}` }); }
            setTimeout(() => setStep("searching"), 500);
          },
          () => setStep("searching"),
          { timeout: 6000 }
        );
      } else {
        setTimeout(() => setStep("searching"), 500);
      }
    }
  }, []); // eslint-disable-line

  // ── Cleanup on unmount ───────────────────────────────
  useEffect(() => () => clearInterval(moveInterval.current), []);

  // ── Phase 1: Driver moves to pickup (found step) ─────
  const startDriverApproach = useCallback((driverStart) => {
    clearInterval(moveInterval.current);
    moveStep.current = 0;
    const STEPS = 12, INTERVAL = 2500;
    moveInterval.current = setInterval(() => {
      moveStep.current++;
      const t = easeInOut(moveStep.current / STEPS);
      setCarTarget({
        lat: lerp(driverStart.lat, pickup.lat, t),
        lng: lerp(driverStart.lng, pickup.lng, t),
      });
      const d = getDistance(
        lerp(driverStart.lat, pickup.lat, t), lerp(driverStart.lng, pickup.lng, t),
        pickup.lat, pickup.lng
      );
      setEta(`${Math.max(1, Math.round(parseFloat(d) * 2.8))} mins`);
      if (moveStep.current >= STEPS) clearInterval(moveInterval.current);
    }, INTERVAL);
  }, [pickup]);

  // ── Phase 2: Ride to destination (journey step) ──────
  const startJourney = useCallback(() => {
    if (!dest) return;
    clearInterval(moveInterval.current);
    moveStep.current = 0;
    setMapPhase("journey");
    const STEPS = 20, INTERVAL = 2000;
    moveInterval.current = setInterval(() => {
      moveStep.current++;
      const t = easeInOut(moveStep.current / STEPS);
      setCarTarget({
        lat: lerp(pickup.lat, dest.lat, t),
        lng: lerp(pickup.lng, dest.lng, t),
      });
      const d = getDistance(
        lerp(pickup.lat, dest.lat, t), lerp(pickup.lng, dest.lng, t),
        dest.lat, dest.lng
      );
      setEta(`${Math.max(1, Math.round(parseFloat(d) * 2.4))} mins`);
      if (moveStep.current >= STEPS) {
        clearInterval(moveInterval.current);
        setFinalFare(estFare || calcFare(vehicle?.name, distKm));
        setStep("completed");
      }
    }, INTERVAL);
  }, [dest, pickup, estFare, vehicle, distKm]);

  // ── Searching → DB save + found ─────────────────────
  useEffect(() => {
    if (step !== "searching") return;
    const t = setTimeout(async () => {
      const dStart = {
        lat: pickup.lat + 0.028,
        lng: pickup.lng + 0.035,
      };
      setCarTarget(dStart);
      setDriver({ name:"Rajesh Kumar", phone:"+91 98765 43210", rating:4.9, rides:1870, vehicle:vehicle?.name, plate:"RJ 14 AB 1234" });
      // DB mein ride save karo, OTP backend se lo
      try {
        const res = await rideAPI.book({
          pickup_name:pickup.name, pickup_lat:pickup.lat, pickup_lng:pickup.lng,
          dest_name:dest?.name,   dest_lat:dest?.lat,   dest_lng:dest?.lng,
          vehicle_type:vehicle?.name, distance_km:distKm, fare:estFare,
        });
        setOtp(res.otp);
      } catch {
        setOtp(String(Math.floor(1000 + Math.random() * 9000)));
      }
      setStep("found");
      setTimeout(() => startDriverApproach(dStart), 300);
    }, 3000);
    return () => clearTimeout(t);
  }, [step]); // eslint-disable-line

  // Derived distances for UI
  const distCarPickup  = getDistance(carTarget.lat, carTarget.lng, pickup.lat, pickup.lng);
  const distRemaining  = dest ? getDistance(carTarget.lat, carTarget.lng, dest.lat, dest.lng) : distKm;
  const totalD         = parseFloat(distKm) || 1;
  const covered        = mapPhase==="journey" ? Math.max(0, totalD - parseFloat(distRemaining)) : 0;
  const progress       = Math.min(100, Math.round((covered / totalD) * 100));

  // ════════════════════════════════════════════════════
  // ── SELECT PAGE ─────────────────────────────────────
  // ════════════════════════════════════════════════════
  if (step === "select") return (
    <div className="min-h-screen bg-gray-900 py-8 px-4">
      <div className="max-w-xl mx-auto">
        <h2 className="text-3xl font-bold text-white mb-6 text-center">🚗 Book a Ride</h2>

        {/* Location Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-6 mb-5">
          {/* ── PICKUP ── */}
          <div className="mb-3">
            <div className="text-xs text-green-600 font-bold uppercase tracking-wide mb-2 flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-green-500 rounded-full"/>Pickup Location
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <LocationSearch
                  placeholder="Search pickup location…"
                  defaultValue={pickup.name?.split(",").slice(0,2).join(",")}
                  onSelect={p => setPickup(p)}
                />
              </div>
              {/* GPS button */}
              <button onClick={getMyLocation} disabled={locBusy}
                className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center shadow-md border-2 transition-all ${locBusy?"border-orange-300 bg-orange-50 animate-pulse":"border-green-400 bg-green-50 hover:bg-green-100"}`}
                title="Use My Location">
                {locBusy
                  ? <div className="w-5 h-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"/>
                  : <LocateFixed className="text-green-600" size={20}/>
                }
              </button>
            </div>
            {/* Pickup preview badge */}
            {pickup && (
              <div className="mt-2 flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-3 py-2">
                <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"/>
                <p className="text-xs text-green-700 font-medium truncate">{pickup.name?.split(",").slice(0,3).join(", ")}</p>
              </div>
            )}
          </div>

          {/* Connector line */}
          <div className="flex items-center gap-2 mb-3 pl-1">
            <div className="flex flex-col items-center gap-1">
              <div className="w-0.5 h-2 bg-gray-200 rounded"/>
              <div className="w-0.5 h-2 bg-gray-200 rounded"/>
              <div className="w-0.5 h-2 bg-gray-200 rounded"/>
            </div>
          </div>

          {/* ── DESTINATION ── */}
          <div>
            <p className="text-xs text-red-600 font-bold uppercase tracking-wide mb-2 flex items-center gap-2">
              <MapPin className="text-red-500" size={12}/>Drop Location
            </p>
            {dest ? (
              <div className="flex items-center gap-2 bg-red-50 rounded-xl px-4 py-3 border-2 border-red-200">
                <p className="font-bold text-gray-900 text-sm flex-1 truncate">{dest.name}</p>
                <button onMouseDown={e=>{e.preventDefault();setDest(null);}} className="text-red-500 font-bold text-xs bg-red-100 px-2 py-1 rounded-lg flex-shrink-0">✕</button>
              </div>
            ) : (
              <LocationSearch placeholder="Where to go? Search destination…" onSelect={setDest}/>
            )}
          </div>

          {/* Distance */}
          {dest && pickup && (
            <div className="mt-3 flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-xl p-3">
              <Navigation className="text-blue-500" size={14}/>
              <p className="text-sm font-semibold text-blue-800">
                Distance: <span className="font-bold text-blue-600">{distKm} km</span>
              </p>
            </div>
          )}
        </div>

        {/* Vehicles */}
        <div className="bg-white rounded-3xl shadow-2xl p-6 mb-5">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Choose Vehicle</h3>
          <div className="space-y-3">
            {vehicles.map(v => {
              const fare = dest ? calcFare(v.name, distKm) : null;
              return (
                <div key={v.id} onClick={()=>setVehicle(v)}
                  className={`flex items-center justify-between p-4 rounded-2xl border-2 cursor-pointer transition-all ${vehicle?.id===v.id?"border-orange-500 bg-orange-50":"border-gray-100 hover:border-orange-200 hover:bg-orange-50/20"}`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 bg-gradient-to-br ${v.color} rounded-2xl flex items-center justify-center shadow-md`}>
                      <span className="text-3xl">{v.icon}</span>
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{v.name}</p>
                      <p className="text-xs text-gray-400 flex items-center gap-1"><Clock size={11}/>{v.time}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-lg font-bold text-orange-600">{fare ? `₹${fare}` : "—"}</p>
                      <p className="text-xs text-gray-400">{dest ? `₹${RATES[v.name]?.perKm}/km` : "select dest"}</p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${vehicle?.id===v.id?"border-orange-500 bg-orange-500":"border-gray-300"}`}>
                      {vehicle?.id===v.id && <div className="w-2.5 h-2.5 bg-white rounded-full"/>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button onClick={()=>dest&&vehicle&&pickup&&setStep("searching")} disabled={!dest||!vehicle||!pickup}
          className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all ${dest&&vehicle&&pickup?"bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-xl hover:scale-[1.01]":"bg-gray-700 text-gray-400 cursor-not-allowed"}`}>
          {!pickup?"Set Pickup First":!dest?"Select Destination":!vehicle?"Select a Vehicle":<><span>Confirm {vehicle.name} · ₹{estFare}</span><ChevronRight size={20}/></>}
        </button>
        <button onClick={()=>setCurrentPage("dashboard")} className="w-full mt-3 py-3 text-gray-500 text-sm hover:text-gray-300">Cancel</button>
      </div>
    </div>
  );

  // ── SEARCHING ──────────────────────────────────────────
  if (step === "searching") return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-center">
        <div className="w-28 h-28 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl"
          style={{animation:"pulse 1.5s infinite"}}>
          <span className="text-5xl">{vehicle?.icon}</span>
        </div>
        <h2 className="text-3xl font-bold text-white mb-3">Finding Your Driver</h2>
        <p className="text-gray-400 mb-8">Searching for {vehicle?.name}…</p>
        <div className="flex justify-center gap-2">
          {[0,.2,.4].map((d,i)=><div key={i} className="w-3 h-3 bg-orange-500 rounded-full animate-bounce" style={{animationDelay:`${d}s`}}/>)}
        </div>
      </div>
    </div>
  );

  // ════════════════════════════════════════════════════════
  // ── FOUND + JOURNEY: SINGLE PERSISTENT MAP ────────────
  // ════════════════════════════════════════════════════════
  if (step === "found" || step === "journey") {
    const isJourney = step === "journey";
    const otpMatch  = driverInput === otp;

    return (
      <div className="min-h-screen bg-gray-900 flex flex-col">
        {/* ── MAP (always mounted, never remounts) ─────── */}
        <div className="relative flex-shrink-0" style={{height:"48vh"}}>
          <MapContainer
            key="ride-map"               // stable key = never remounts
            center={[pickup.lat, pickup.lng]}
            zoom={14}
            style={{height:"100%",width:"100%"}}
            zoomControl={false}
            scrollWheelZoom={false}
            attributionControl={true}
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              attribution="© CARTO © OSM"
            />
            <MapEngine
              pickup={pickup}
              destination={isJourney ? dest : null}
              carTarget={carTarget}
              vehicleName={vehicle?.name}
              phase={mapPhase}
            />
          </MapContainer>

          {/* Top status bar */}
          <div className="absolute top-3 left-3 right-3 z-[1000] flex items-center justify-between pointer-events-none">
            <div className="bg-white/95 backdrop-blur rounded-2xl px-4 py-2 shadow-xl flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse inline-block"/>
              <span className="text-sm font-bold text-gray-800">
                {isJourney ? "Ride in Progress" : "Driver On The Way"}
              </span>
            </div>
            <div className={`text-white rounded-2xl px-4 py-2 shadow-xl font-bold text-sm ${isJourney?"bg-green-600":"bg-orange-500"}`}>
              {isJourney ? `${distRemaining} km left` : `${distCarPickup} km away`}
            </div>
          </div>

          {/* Vehicle label badge */}
          <div className="absolute bottom-3 left-3 z-[1000] bg-gray-900/80 backdrop-blur text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-2 pointer-events-none">
            <span>{vehicle?.icon}</span>
            <span>{vehicle?.name}</span>
          </div>
        </div>

        {/* ── BOTTOM SHEET ───────────────────────────── */}
        <div className="flex-1 bg-gray-900 overflow-y-auto px-4 pt-4 pb-8 space-y-4">

          {/* Stats row */}
          {!isJourney ? (
            <div className="grid grid-cols-3 gap-3">
              {[
                { l:"Driver→You",  v:`${distCarPickup} km`, s:`ETA ${eta}`,                   c:"text-orange-400" },
                { l:"You→Drop",    v:`${distKm} km`,        s:dest?.name?.split(",")[0]||"",   c:"text-blue-400" },
                { l:"Est. Fare",   v:`₹${estFare}`,         s:"dist-based",                    c:"text-green-400" },
              ].map(r=>(
                <div key={r.l} className="bg-gray-800 rounded-2xl p-3 text-center border border-gray-700">
                  <p className="text-xs text-gray-400">{r.l}</p>
                  <p className={`text-sm font-bold ${r.c}`}>{r.v}</p>
                  <p className="text-xs text-gray-500 truncate">{r.s}</p>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Progress bar */}
              <div className="bg-gray-800 rounded-2xl p-4 border border-gray-700">
                <div className="flex justify-between text-xs text-gray-400 mb-2">
                  <span>📍 {pickup.name?.split(",")[0]}</span>
                  <span className="text-green-400 font-bold">{progress}%</span>
                  <span>🏁 {dest?.name?.split(",")[0]}</span>
                </div>
                <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-green-400 to-green-600 rounded-full transition-all duration-1000"
                    style={{width:`${progress}%`}}/>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { l:"Remaining", v:`${distRemaining} km`, c:"text-orange-400" },
                  { l:"ETA",       v:eta,                   c:"text-blue-400" },
                  { l:"Fare",      v:`₹${estFare}`,         c:"text-green-400" },
                ].map(r=>(
                  <div key={r.l} className="bg-gray-800 rounded-2xl p-3 text-center border border-gray-700">
                    <p className="text-xs text-gray-400">{r.l}</p>
                    <p className={`text-base font-bold ${r.c}`}>{r.v}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Driver card */}
          <div className="bg-gray-800 rounded-3xl p-5 border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                  {driver?.name[0]}
                </div>
                <div>
                  <p className="font-bold text-white">{driver?.name}</p>
                  <p className="text-sm text-gray-400">{driver?.phone}</p>
                  <p className="text-xs text-gray-500">{driver?.plate} • {driver?.rides} rides</p>
                </div>
              </div>
              <div className="flex items-center gap-1 bg-yellow-500/20 border border-yellow-500/30 px-3 py-2 rounded-xl">
                <Star className="text-yellow-400 fill-yellow-400" size={14}/>
                <span className="text-yellow-300 font-bold">{driver?.rating}</span>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <a href={`tel:${driver?.phone}`} className="flex items-center gap-2 bg-green-600 text-white px-4 py-3 rounded-2xl font-bold text-sm">
                <Phone size={15}/>Call
              </a>
              <WABtn driver={driver} pickup={pickup} destination={dest} isJourney={isJourney}/>
              <SOSBtn user={user} driver={driver} pickup={pickup}/>
            </div>
          </div>

          {/* OTP (only in found step) */}
          {!isJourney && (
            <div className="bg-gray-800 rounded-3xl p-5 border border-gray-700">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 bg-blue-500/20 rounded-full flex items-center justify-center">
                  <Smartphone className="text-blue-400" size={18}/>
                </div>
                <div>
                  <p className="text-white font-bold text-sm">Your Ride OTP</p>
                  <p className="text-gray-400 text-xs">Show this to your driver</p>
                </div>
              </div>
              <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl p-5 text-center mb-4">
                <p className="text-white/70 text-xs font-bold uppercase tracking-widest mb-1">Show to Driver</p>
                <p className="text-white text-5xl font-bold tracking-[0.6em]">{otp}</p>
              </div>
              {/* Driver entry */}
              <div className="bg-gray-700/50 border border-gray-600 rounded-2xl p-4">
                <p className="text-gray-300 text-xs font-bold uppercase tracking-wide mb-3 flex items-center gap-2">
                  <Smartphone size={13} className="text-orange-400"/>Driver's App — Enter OTP
                </p>
                <div className="flex gap-3">
                  <input type="text" value={driverInput}
                    onChange={e=>setDriverInput(e.target.value.replace(/\D/g,"").slice(0,4))}
                    placeholder="_ _ _ _"
                    className="flex-1 bg-gray-600 border-2 border-gray-500 text-white px-4 py-3 rounded-xl text-2xl text-center font-bold tracking-[0.5em] focus:border-orange-500 focus:outline-none"/>
                  <button disabled={driverInput.length!==4}
                    onClick={() => {
                      if (otpMatch) { setStep("journey"); startJourney(); }
                      else setDriverInput("");
                    }}
                    className={`px-5 py-3 rounded-xl font-bold text-sm transition-all ${
                      driverInput.length!==4 ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                      : otpMatch ? "bg-green-500 text-white hover:bg-green-600"
                      : "bg-red-500 text-white"
                    }`}>
                    {driverInput.length!==4 ? "Verify" : otpMatch ? "✅ Start" : "❌ Wrong"}
                  </button>
                </div>
                {driverInput.length===4 && !otpMatch && (
                  <p className="text-red-400 text-xs mt-2">❌ Wrong OTP — dobara daalo</p>
                )}
              </div>
            </div>
          )}

          {/* Journey: complete button */}
          {isJourney && (
            <button
              onClick={()=>{clearInterval(moveInterval.current);setFinalFare(estFare);setStep("completed");}}
              className="w-full bg-gradient-to-r from-green-500 to-green-700 text-white py-4 rounded-2xl font-bold text-lg shadow-xl">
              Complete Ride (Demo)
            </button>
          )}
        </div>
      </div>
    );
  }

  // ── COMPLETED ──────────────────────────────────────────
  if (step === "completed") {
    const fare = finalFare || estFare;
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md space-y-4">
          <div className="bg-white rounded-3xl shadow-2xl p-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="text-green-500" size={52}/>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Ride Complete! 🎉</h2>
            <p className="text-gray-400 text-sm">{pickup.name?.split(",")[0]} → {dest?.name?.split(",")[0]}</p>
            <p className="text-gray-400 text-sm mt-1">{distKm} km • {vehicle?.name}</p>
          </div>

          {/* Passenger receipt */}
          <div className="bg-white rounded-3xl shadow-2xl p-6 border-l-4 border-blue-500">
            <p className="text-xs text-blue-600 font-bold uppercase tracking-wide mb-3 flex items-center gap-2">
              <Smartphone size={13}/>Your Receipt
            </p>
            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between text-gray-600"><span>Base fare</span><span>₹{RATES[vehicle?.name]?.base}</span></div>
              <div className="flex justify-between text-gray-600">
                <span>{distKm} km × ₹{RATES[vehicle?.name]?.perKm}</span>
                <span>₹{Math.round((RATES[vehicle?.name]?.perKm||0)*distKm)}</span>
              </div>
              <div className="border-t pt-2 flex justify-between font-bold text-xl text-gray-900">
                <span>Total</span><span className="text-orange-600">₹{fare}</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={()=>{setFinalFare(fare);setStep("payment");}}
                className="flex-1 bg-gradient-to-r from-orange-500 to-red-600 text-white py-3 rounded-2xl font-bold">
                Pay Online ₹{fare}
              </button>
              <button onClick={()=>setStep("rating")}
                className="flex-1 border-2 border-gray-200 text-gray-700 py-3 rounded-2xl font-semibold">
                Cash
              </button>
            </div>
          </div>

          {/* Driver receipt */}
          <div className="bg-gray-800 rounded-3xl shadow-2xl p-6 border-l-4 border-orange-500">
            <p className="text-xs text-orange-400 font-bold uppercase tracking-wide mb-3 flex items-center gap-2">
              <Smartphone size={13}/>Driver's Phone — {driver?.name}
            </p>
            <div className="space-y-2 text-sm mb-3">
              <div className="flex justify-between text-gray-400"><span>Passenger</span><span className="text-white font-semibold">{user?.name||"User"}</span></div>
              <div className="flex justify-between text-gray-400"><span>Distance</span><span className="text-white font-semibold">{distKm} km</span></div>
              <div className="border-t border-gray-600 pt-2 flex justify-between font-bold text-xl">
                <span className="text-gray-300">Earned</span>
                <span className="text-green-400">₹{Math.round(fare*0.8)}<span className="text-xs text-gray-400 ml-1">(80%)</span></span>
              </div>
            </div>
            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-3 text-center">
              <p className="text-green-400 font-bold text-sm">✅ Collect ₹{fare} from passenger</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── PAYMENT ────────────────────────────────────────────
  if (step === "payment") return (
    <PaymentPage amount={finalFare||estFare} driver={driver} destination={dest}
      setCurrentPage={setCurrentPage} onPaymentDone={()=>setStep("rating")}/>
  );

  // ── RATING ─────────────────────────────────────────────
  if (step === "rating") return (
    <RatingScreen driver={driver} vehicle={vehicle} fare={finalFare||estFare}
      onDone={()=>setCurrentPage("dashboard")}/>
  );

  return null;
}

// ══════════════════════════════════════════════════════════
// RATING SCREEN
// ══════════════════════════════════════════════════════════
function RatingScreen({ driver, vehicle, fare, onDone }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover]   = useState(0);
  const [done, setDone]     = useState(false);

  if (done) return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl p-12 text-center max-w-sm w-full shadow-2xl">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Thank You!</h2>
        <p className="text-gray-400 mb-6">You gave {rating} ⭐ to {driver?.name}</p>
        <button onClick={onDone} className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-4 rounded-2xl font-bold shadow-lg">Back to Home</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl p-10 text-center max-w-sm w-full shadow-2xl">
        <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4 shadow-lg">
          {driver?.name?.[0]}
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Rate Your Ride</h2>
        <p className="text-gray-400 text-sm mb-1">{driver?.name} • {vehicle?.name}</p>
        <p className="text-orange-600 font-bold mb-5">Fare: ₹{fare}</p>
        <div className="flex justify-center gap-2 mb-7">
          {[1,2,3,4,5].map(s=>(
            <button key={s} onMouseEnter={()=>setHover(s)} onMouseLeave={()=>setHover(0)} onClick={()=>setRating(s)}
              className={`text-5xl transition-transform hover:scale-125 ${s<=(hover||rating)?"text-yellow-400":"text-gray-200"}`}>★</button>
          ))}
        </div>
        <button onClick={()=>rating>0&&setDone(true)} disabled={rating===0}
          className={`w-full py-4 rounded-2xl font-bold text-lg ${rating>0?"bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg":"bg-gray-200 text-gray-400 cursor-not-allowed"}`}>
          Submit Rating
        </button>
        <button onClick={onDone} className="w-full mt-3 py-3 text-gray-400 text-sm hover:text-gray-600">Skip</button>
      </div>
    </div>
  );
}
