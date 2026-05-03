import React, { useState, useEffect } from "react";
import {
  Users, Car, MapPin, Phone, Wallet,
  LogIn, UserPlus, RefreshCw, CheckCircle
} from "lucide-react";
import { familyAPI, walletAPI, setFamilyToken, getFamilyToken, clearFamilyToken } from "../api";

const StatusBadge = ({ s }) => {
  const map = {
    completed: "bg-green-100 text-green-700",
    cancelled:  "bg-red-100 text-red-700",
    searching:  "bg-yellow-100 text-yellow-700",
    found:      "bg-orange-100 text-orange-700",
    journey:    "bg-blue-100 text-blue-700",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-bold capitalize ${map[s] || "bg-gray-100 text-gray-600"}`}>
      {s}
    </span>
  );
};

// ═══════════════════════════════════════════
// REGISTER FORM
// ═══════════════════════════════════════════
function RegisterForm({ onDone }) {
  const [form, setForm]       = useState({ user_id: "", name: "", phone: "", relation: "Son", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [err, setErr]         = useState("");
  const relations = ["Son", "Daughter", "Spouse", "Caretaker", "Other"];

  const submit = async () => {
    if (!form.user_id || !form.name || !form.phone || !form.password)
      return setErr("Sab zaroori fields bharo");
    setLoading(true); setErr("");
    try {
      const data = await familyAPI.register(form);
      setFamilyToken(data.token);
      onDone(data);
    } catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500 mb-2">Senior ka User ID daalo (unhe unka ID app mein profile mein milega)</p>
      {err && <p className="text-red-500 text-sm bg-red-50 rounded-xl px-3 py-2">{err}</p>}
      {[
        { key: "user_id",  label: "Senior's User ID", type: "number",   ph: "e.g. 42" },
        { key: "name",     label: "Aapka Naam",        type: "text",     ph: "Rahul Sharma" },
        { key: "phone",    label: "Aapka Phone",       type: "tel",      ph: "10-digit number" },
        { key: "email",    label: "Email (optional)",  type: "email",    ph: "rahul@gmail.com" },
        { key: "password", label: "Password",          type: "password", ph: "••••••" },
      ].map(({ key, label, type, ph }) => (
        <div key={key}>
          <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
          <input type={type} placeholder={ph} value={form[key]}
            onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
            className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-orange-500 focus:outline-none"/>
        </div>
      ))}
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1">Relation</label>
        <select value={form.relation} onChange={e => setForm(f => ({ ...f, relation: e.target.value }))}
          className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-orange-500 focus:outline-none">
          {relations.map(r => <option key={r}>{r}</option>)}
        </select>
      </div>
      <button onClick={submit} disabled={loading}
        className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-3 rounded-2xl font-bold shadow-lg disabled:opacity-50 flex items-center justify-center gap-2">
        {loading ? <RefreshCw size={18} className="animate-spin"/> : <UserPlus size={18}/>}
        {loading ? "Register ho raha hai..." : "Register as Family Member"}
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════
// LOGIN FORM
// ═══════════════════════════════════════════
function LoginForm({ onDone }) {
  const [form, setForm]       = useState({ phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [err, setErr]         = useState("");

  const submit = async () => {
    if (!form.phone || !form.password) return setErr("Phone aur password daalo");
    setLoading(true); setErr("");
    try {
      const data = await familyAPI.login(form);
      setFamilyToken(data.token);
      onDone(data);
    } catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-4">
      {err && <p className="text-red-500 text-sm bg-red-50 rounded-xl px-3 py-2">{err}</p>}
      {[
        { key: "phone",    label: "Aapka Phone", type: "tel",      ph: "10-digit number" },
        { key: "password", label: "Password",    type: "password", ph: "••••••" },
      ].map(({ key, label, type, ph }) => (
        <div key={key}>
          <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
          <input type={type} placeholder={ph} value={form[key]}
            onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
            className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:border-orange-500 focus:outline-none"/>
        </div>
      ))}
      <button onClick={submit} disabled={loading}
        className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-3 rounded-2xl font-bold shadow-lg disabled:opacity-50 flex items-center justify-center gap-2">
        {loading ? <RefreshCw size={18} className="animate-spin"/> : <LogIn size={18}/>}
        {loading ? "Login ho raha hai..." : "Family Login"}
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════
// MAIN FAMILY DASHBOARD
// ═══════════════════════════════════════════
export default function FamilyDashboard({ setCurrentPage }) {
  const [authMode,  setAuthMode]  = useState("login");
  const [family,    setFamily]    = useState(null);
  const [senior,    setSenior]    = useState(null);
  const [rides,     setRides]     = useState([]);
  const [balance,   setBalance]   = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [tab,       setTab]       = useState("rides");
  const [topupAmt,  setTopupAmt]  = useState("");
  const [topupMsg,  setTopupMsg]  = useState("");
  const [booking,   setBooking]   = useState(false);
  const [booked,    setBooked]    = useState(null);
  const [bookForm,  setBookForm]  = useState({ dest: "", vehicle: "Car (4-Seater)" });
  const [destRes,   setDestRes]   = useState([]);
  const [destObj,   setDestObj]   = useState(null);

  useEffect(() => {
    if (getFamilyToken()) loadDashboard();
  }, []); // eslint-disable-line

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [profile, rideList, bal] = await Promise.all([
        familyAPI.getSeniorProfile(),
        familyAPI.getSeniorRides(),
        walletAPI.getSeniorBalance(),
      ]);
      setSenior(profile);
      setRides(rideList);
      setBalance(bal.balance);
    } catch (e) {
      clearFamilyToken(); setFamily(null);
    } finally { setLoading(false); }
  };

  const onAuthDone = (data) => { setFamily(data.family); loadDashboard(); };

  const handleTopup = async () => {
    const amt = parseFloat(topupAmt);
    if (!amt || amt <= 0) return setTopupMsg("Valid amount daalo");
    try {
      const res = await walletAPI.topup({ amount: amt });
      setBalance(res.balance);
      setTopupMsg(`✅ ₹${amt} add ho gaya! New balance: ₹${res.balance}`);
      setTopupAmt("");
    } catch (e) { setTopupMsg(`❌ ${e.message}`); }
  };

  const searchDest = async (val) => {
    setBookForm(f => ({ ...f, dest: val }));
    setDestObj(null);
    if (val.length < 3) { setDestRes([]); return; }
    const res = await (await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val + " Jaipur")}&format=json&limit=5&countrycodes=in`
    )).json();
    setDestRes(res);
  };

  const handleBookForSenior = async () => {
    if (!destObj) return alert("Destination select karein");
    setBooking(true);
    try {
      const res = await familyAPI.bookForSenior({
        pickup_name: "Current Location", pickup_lat: 26.9124, pickup_lng: 75.7873,
        dest_name:   destObj.name, dest_lat: destObj.lat, dest_lng: destObj.lng,
        vehicle_type: bookForm.vehicle, distance_km: 5, fare: 120,
      });
      setBooked(res);
      await loadDashboard();
    } catch (e) { alert(e.message); }
    finally { setBooking(false); }
  };

  // ── Auth screen ────────────────────────────────────
  if (!family && !senior) return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 flex items-center justify-center px-4 py-10">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full border border-orange-100">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Users className="text-orange-500" size={32}/>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Family Dashboard</h2>
          <p className="text-gray-500 text-sm mt-1">Apne senior ki care karein</p>
        </div>
        <div className="flex rounded-xl overflow-hidden border-2 border-gray-200 mb-6">
          {["login","register"].map(m => (
            <button key={m} onClick={() => setAuthMode(m)}
              className={`flex-1 py-2.5 text-sm font-semibold transition-all ${
                authMode === m ? "bg-orange-500 text-white" : "bg-white text-gray-600"
              }`}>
              {m === "login" ? "Login" : "Register"}
            </button>
          ))}
        </div>
        {authMode === "login" ? <LoginForm onDone={onAuthDone}/> : <RegisterForm onDone={onAuthDone}/>}
      </div>
    </div>
  );

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <RefreshCw className="animate-spin text-orange-500" size={40}/>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 py-6 px-4">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-3xl p-6 mb-6 text-white shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-orange-100 text-sm">{family?.relation || "Family Member"}</p>
              <h2 className="text-2xl font-bold">{family?.name}</h2>
            </div>
            <button onClick={() => { clearFamilyToken(); setFamily(null); setSenior(null); setRides([]); }}
              className="bg-white/20 text-white px-3 py-2 rounded-xl text-xs font-bold">
              Logout
            </button>
          </div>
          {senior && (
            <div className="bg-white/15 rounded-2xl p-4">
              <p className="text-orange-100 text-xs mb-1">Managing Senior</p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-lg">{senior.name}</p>
                  <p className="text-orange-200 text-sm flex items-center gap-1">
                    <Phone size={12}/> {senior.phone}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-orange-100 text-xs">Wallet Balance</p>
                  <p className="text-2xl font-bold">
                    {balance !== null ? `₹${balance.toFixed(2)}` : "—"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex rounded-2xl overflow-hidden border-2 border-gray-200 mb-5 bg-white">
          {[
            { id: "rides", label: "📋 Rides" },
            { id: "topup", label: "💳 Top-up" },
            { id: "book",  label: "🚗 Book Ride" },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 py-3 text-sm font-semibold transition-all ${
                tab === t.id ? "bg-orange-500 text-white" : "text-gray-600 hover:bg-orange-50"
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── RIDES TAB ─────────────────────── */}
        {tab === "rides" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900">{senior?.name}'s Rides</h3>
              <button onClick={loadDashboard} className="text-orange-500 text-sm font-semibold flex items-center gap-1">
                <RefreshCw size={14}/> Refresh
              </button>
            </div>
            {rides.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center shadow">
                <Car className="text-gray-300 mx-auto mb-3" size={40}/>
                <p className="text-gray-400">Koi ride nahi abhi tak</p>
              </div>
            ) : rides.map(ride => (
              <div key={ride.id} className="bg-white rounded-2xl p-5 shadow">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="text-green-500" size={14}/>
                    <span className="font-semibold text-gray-800 truncate max-w-[120px]">
                      {ride.pickup_name?.split(",")[0]}
                    </span>
                    <span className="text-gray-400">→</span>
                    <MapPin className="text-red-500" size={14}/>
                    <span className="font-semibold text-gray-800 truncate max-w-[120px]">
                      {ride.dest_name?.split(",")[0]}
                    </span>
                  </div>
                  <StatusBadge s={ride.status}/>
                </div>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>{ride.vehicle_type} • {ride.distance_km} km</span>
                  <span className="font-bold text-orange-600">₹{ride.fare}</span>
                </div>
                {ride.booked_by_name && (
                  <p className="text-xs text-blue-600 mt-1">📱 Booked by {ride.booked_by_name}</p>
                )}
                {ride.driver_name && (
                  <p className="text-xs text-gray-400 mt-1">🧑 Driver: {ride.driver_name}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── TOP-UP TAB ────────────────────── */}
        {tab === "topup" && (
          <div className="bg-white rounded-3xl shadow-xl p-6 border border-orange-100">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Wallet className="text-green-600" size={24}/>
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Senior Wallet Top-up</h3>
                <p className="text-gray-400 text-sm">Current balance: <span className="font-bold text-green-600">₹{balance?.toFixed(2) || "0.00"}</span></p>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2 mb-4">
              {[100, 200, 500, 1000].map(amt => (
                <button key={amt} onClick={() => setTopupAmt(String(amt))}
                  className={`py-2.5 rounded-xl text-sm font-bold border-2 transition-all ${
                    topupAmt === String(amt)
                      ? "border-orange-500 bg-orange-50 text-orange-600"
                      : "border-gray-200 text-gray-600 hover:border-orange-300"
                  }`}>
                  ₹{amt}
                </button>
              ))}
            </div>
            <input type="number" placeholder="Ya custom amount daalo" value={topupAmt}
              onChange={e => setTopupAmt(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-lg font-bold text-center focus:border-orange-500 focus:outline-none mb-4"/>
            {topupMsg && (
              <p className={`text-sm font-semibold text-center mb-3 ${topupMsg.startsWith("✅") ? "text-green-600" : "text-red-500"}`}>
                {topupMsg}
              </p>
            )}
            <button onClick={handleTopup} disabled={!topupAmt}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg disabled:opacity-50">
              Add ₹{topupAmt || "0"} to Wallet
            </button>
            <p className="text-xs text-gray-400 text-center mt-3">
              💳 Paisa wallet mein add hoga — senior apni rides isse pay kar sakta hai
            </p>
          </div>
        )}

        {/* ── BOOK RIDE TAB ─────────────────── */}
        {tab === "book" && (
          <div className="bg-white rounded-3xl shadow-xl p-6 border border-orange-100">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Car className="text-orange-500" size={24}/>
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Book Ride for {senior?.name}</h3>
                <p className="text-gray-400 text-sm">Aap unke liye ride book karein</p>
              </div>
            </div>

            {booked ? (
              <div className="text-center py-6">
                <CheckCircle className="text-green-500 mx-auto mb-3" size={48}/>
                <h3 className="text-xl font-bold text-gray-900 mb-1">Ride Book Ho Gayi!</h3>
                <p className="text-gray-500 text-sm mb-1">OTP: <span className="font-bold text-orange-600">{booked.otp}</span></p>
                <p className="text-xs text-gray-400 mb-4">Ye OTP driver ko dikhana hoga</p>
                <button onClick={() => setBooked(null)}
                  className="bg-orange-500 text-white px-6 py-3 rounded-2xl font-bold">
                  Book Another
                </button>
              </div>
            ) : (
              <>
                <div className="mb-4 relative">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    <MapPin size={12} className="inline mr-1 text-red-500"/>Destination
                  </label>
                  <input type="text" placeholder="Kahan jaana hai?" value={bookForm.dest}
                    onChange={e => searchDest(e.target.value)}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-3 text-sm focus:border-orange-500 focus:outline-none"/>
                  {destRes.length > 0 && !destObj && (
                    <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-2xl shadow-xl mt-1 z-20 overflow-hidden">
                      {destRes.slice(0, 4).map((p, i) => (
                        <div key={i}
                          onClick={() => {
                            setDestObj({ lat: +p.lat, lng: +p.lon, name: p.display_name });
                            setBookForm(f => ({ ...f, dest: p.display_name.split(",").slice(0,2).join(",") }));
                            setDestRes([]);
                          }}
                          className="flex items-start gap-2 px-3 py-3 border-b border-gray-100 last:border-0 cursor-pointer hover:bg-orange-50">
                          <MapPin className="text-orange-500 flex-shrink-0 mt-0.5" size={14}/>
                          <p className="text-xs text-gray-800">{p.display_name}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="mb-5">
                  <label className="block text-xs font-semibold text-gray-600 mb-2">Vehicle Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { name: "Bike",           icon: "🏍️" },
                      { name: "Auto",           icon: "🛺" },
                      { name: "Car (4-Seater)", icon: "🚗" },
                      { name: "SUV (7-Seater)", icon: "🚙" },
                    ].map(v => (
                      <button key={v.name}
                        onClick={() => setBookForm(f => ({ ...f, vehicle: v.name }))}
                        className={`flex items-center gap-2 px-3 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                          bookForm.vehicle === v.name
                            ? "border-orange-500 bg-orange-50 text-orange-600"
                            : "border-gray-200 text-gray-600 hover:border-orange-200"
                        }`}>
                        <span className="text-xl">{v.icon}</span> {v.name}
                      </button>
                    ))}
                  </div>
                </div>
                <button onClick={handleBookForSenior} disabled={booking || !destObj}
                  className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg disabled:opacity-50 flex items-center justify-center gap-2">
                  {booking ? <RefreshCw size={18} className="animate-spin"/> : <Car size={18}/>}
                  {booking ? "Booking..." : `Book ${bookForm.vehicle} for ${senior?.name}`}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
