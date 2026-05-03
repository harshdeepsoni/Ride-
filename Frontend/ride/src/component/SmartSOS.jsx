import React, { useState, useEffect, useRef, useCallback } from "react";
import { Shield, AlertTriangle, MapPin, Phone, X } from "lucide-react";
import { sosAPI } from "../api";

// ── Deviation detection utils ─────────────────────────────────
function getDistance(la, lo, la2, lo2) {
  const R2D = Math.PI / 180;
  const dL = (la2 - la) * R2D, dN = (lo2 - lo) * R2D;
  const a = Math.sin(dL / 2) ** 2 + Math.cos(la * R2D) * Math.cos(la2 * R2D) * Math.sin(dN / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function isDeviating(currentLat, currentLng, pickupLat, pickupLng, destLat, destLng) {
  const totalDist = getDistance(pickupLat, pickupLng, destLat, destLng);
  if (totalDist < 0.1) return false;
  const distFromPickup = getDistance(pickupLat, pickupLng, currentLat, currentLng);
  const distFromDest   = getDistance(currentLat, currentLng, destLat, destLng);
  return (distFromPickup + distFromDest - totalDist) > 1.5;
}

// ── Smart SOS Button ──────────────────────────────────────────
export function SmartSOSButton({ user, driver, rideId, pickup }) {
  const [sent,      setSent]      = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [holding,   setHolding]   = useState(false);
  const countRef = useRef(null);

  const triggerSOS = useCallback(async () => {
    setSent(true);
    const lat = pickup?.lat;
    const lng = pickup?.lng;

    try { await sosAPI.trigger({ ride_id: rideId, lat, lng }); } catch (_) {}

    const msg = encodeURIComponent(
      `🚨 SOS ALERT!\n${user?.name} ko madad chahiye!\nDriver: ${driver?.name || "N/A"} | ${driver?.phone || "N/A"}\nGadi: ${driver?.plate || "N/A"}\nLocation: https://maps.google.com/?q=${lat},${lng}`
    );
    window.open(`https://wa.me/?text=${msg}`, "_blank");
    setTimeout(() => setSent(false), 10000);
  }, [user, driver, rideId, pickup]);

  const startHold = () => {
    setHolding(true);
    let c = 3;
    setCountdown(c);
    countRef.current = setInterval(() => {
      c--;
      setCountdown(c);
      if (c <= 0) {
        clearInterval(countRef.current);
        setHolding(false);
        setCountdown(null);
        triggerSOS();
      }
    }, 1000);
  };

  const cancelHold = () => {
    clearInterval(countRef.current);
    setHolding(false);
    setCountdown(null);
  };

  useEffect(() => () => clearInterval(countRef.current), []);

  return (
    <button
      onMouseDown={startHold}
      onMouseUp={cancelHold}
      onTouchStart={startHold}
      onTouchEnd={cancelHold}
      className={`relative flex items-center gap-2 px-4 py-3 rounded-2xl font-bold text-sm shadow-lg select-none transition-all ${
        sent    ? "bg-gray-500 text-white" :
        holding ? "bg-red-800 text-white scale-95" :
                  "bg-red-600 text-white hover:bg-red-700"
      }`}
    >
      <Shield size={16}/>
      {sent ? "SOS Sent ✅" : holding ? `Hold ${countdown}s...` : "🚨 SOS"}
    </button>
  );
}

// ── Route Deviation Monitor ───────────────────────────────────
export function RouteDeviationMonitor({ rideId, pickup, destination, carTarget, user, driver }) {
  const [alert,     setAlert]     = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const lastAlertTime = useRef(0);

  useEffect(() => {
    if (!carTarget || !pickup || !destination || dismissed) return;

    const isOff = isDeviating(
      carTarget.lat, carTarget.lng,
      pickup.lat, pickup.lng,
      destination.lat, destination.lng
    );

    if (isOff && Date.now() - lastAlertTime.current > 30000) {
      lastAlertTime.current = Date.now();
      setAlert(true);
      sosAPI.deviation({ ride_id: rideId, current_lat: carTarget.lat, current_lng: carTarget.lng })
        .catch(() => {});
    } else if (!isOff) {
      setAlert(false);
    }
  }, [carTarget, pickup, destination, dismissed, rideId]);

  if (!alert || dismissed) return null;

  return (
    <div className="fixed inset-x-4 top-20 z-[9999] animate-bounce">
      <div className="bg-red-600 text-white rounded-2xl p-4 shadow-2xl border-2 border-red-400">
        <div className="flex items-start gap-3">
          <AlertTriangle className="flex-shrink-0 mt-0.5" size={22}/>
          <div className="flex-1">
            <p className="font-bold text-sm">⚠️ Route Deviation Detected!</p>
            <p className="text-xs text-red-200 mt-1">
              Gaadi expected route se bhatkti lag rahi hai. Driver se puche ya SOS use karein.
            </p>
            <div className="flex gap-2 mt-3">
              <a href={`tel:${driver?.phone}`}
                className="flex items-center gap-1 bg-white/20 text-white px-3 py-2 rounded-xl text-xs font-bold">
                <Phone size={12}/> Call Driver
              </a>
              <button
                onClick={() => {
                  const msg = encodeURIComponent(
                    `⚠️ Route Deviation Alert!\n${user?.name} ki gadi expected route se bhag gayi!\nDriver: ${driver?.name} | ${driver?.phone}\nLocation: https://maps.google.com/?q=${carTarget?.lat},${carTarget?.lng}`
                  );
                  window.open(`https://wa.me/?text=${msg}`, "_blank");
                }}
                className="flex items-center gap-1 bg-white/20 text-white px-3 py-2 rounded-xl text-xs font-bold">
                <MapPin size={12}/> Share Location
              </button>
            </div>
          </div>
          <button onClick={() => setDismissed(true)} className="flex-shrink-0">
            <X size={16} className="text-red-200"/>
          </button>
        </div>
      </div>
    </div>
  );
}

const SmartSOS = (props) => {
  return (
    <>
      <SmartSOSButton {...props} />
      <RouteDeviationMonitor {...props} />
    </>
  );
};

export default SmartSOS;
