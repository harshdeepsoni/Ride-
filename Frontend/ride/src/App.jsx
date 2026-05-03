import React, { useState, useCallback, useEffect } from "react";
import Navbar         from "./component/Navbar";
import HomePage       from "./pages/HomePage";
import LoginPage      from "./pages/LoginPage";
import SignupPage     from "./pages/SignupPage";
import BookingPage    from "./pages/BookingPage";
import MyRidesPage    from "./pages/MyRidePage";
import Services       from "./pages/Services";
import About          from "./pages/About";
import Dashboard      from "./pages/Dashboard";
import ProfilePage    from "./pages/ProfilePage";

// ── NEW FEATURE PAGES ──────────────────────────────────────
import VoiceBookingPage from "./pages/VoiceBookingPage";   // Feature 1: Voice Booking
import FamilyDashboard  from "./pages/FamilyDashboard";    // Feature 3: Family Dashboard
import WalletPage       from "./pages/WalletPage";         // Feature 4: Senior Wallet
import SmartSOS       from "./component/SmartSOS";          // Feature 5: Smart SOS 

import { getToken, clearToken, userAPI } from "./api";

function App() {
  const [currentPage,  setCurrentPage]  = useState("home");
  const [user,         setUser]         = useState(null);
  const [destination,  setDestination]  = useState(null);
  const [voiceVehicle, setVoiceVehicle] = useState(null);  // vehicle pre-selected via voice
  const [loading,      setLoading]      = useState(true);

  // Auto login on page load
  useEffect(() => {
    const init = async () => {
      const token = getToken();
      if (!token) { setLoading(false); return; }
      try {
        const profile = await userAPI.getProfile();
        setUser(profile);
        setCurrentPage("dashboard");
      } catch {
        clearToken();
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleLogin  = useCallback((u) => { setUser(u); setCurrentPage("dashboard"); }, []);
  const handleSignup = useCallback((u) => { setUser(u); setCurrentPage("dashboard"); }, []);
  const handleLogout = useCallback(() => { clearToken(); setUser(null); setCurrentPage("home"); }, []);
  const handleUpdate = useCallback((u) => setUser(u), []);

  const guard = (page) => user ? page : <LoginPage setCurrentPage={setCurrentPage} setUser={handleLogin}/>;

  const renderPage = () => {
    switch (currentPage) {
      case "home":      return <HomePage user={user} setCurrentPage={setCurrentPage} setDestination={setDestination}/>;
      case "login":     return <LoginPage  setCurrentPage={setCurrentPage} setUser={handleLogin}/>;
      case "signup":    return <SignupPage setCurrentPage={setCurrentPage} setUser={handleSignup}/>;
      case "dashboard": return guard(<Dashboard user={user} setCurrentPage={setCurrentPage}/>);
      case "booking":   return guard(<BookingPage user={user} destination={destination} initialVehicleName={voiceVehicle} setCurrentPage={setCurrentPage}/>);
      case "rides":     return guard(<MyRidesPage user={user} setCurrentPage={setCurrentPage}/>);
      case "profile":   return guard(<ProfilePage user={user} setUser={handleUpdate} setCurrentPage={setCurrentPage}/>);
      case "services":  return <Services user={user} setCurrentPage={setCurrentPage}/>;
      case "about":     return <About    user={user} setCurrentPage={setCurrentPage}/>;

      // ── New Feature Pages ──────────────────────────────────
      case "voice":     return guard(<VoiceBookingPage user={user} setCurrentPage={setCurrentPage} setDestination={setDestination} setVoiceVehicle={setVoiceVehicle}/>);
      case "family":    return <FamilyDashboard setCurrentPage={setCurrentPage}/>;
      case "wallet":    return guard(<WalletPage user={user} setCurrentPage={setCurrentPage}/>);

      default:          return <HomePage user={user} setCurrentPage={setCurrentPage} setDestination={setDestination}/>;
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"/>
        <p className="text-white font-semibold">Loading...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} user={user} setUser={handleLogout}/>
      {renderPage()}
    </div>
  );
}

export default App;
