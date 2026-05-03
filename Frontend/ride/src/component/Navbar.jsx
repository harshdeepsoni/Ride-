import React, { useState } from "react";
import { Car, User, Moon, Sun, Shield } from "lucide-react";

function Navbar({ currentPage, setCurrentPage, user, setUser }) {
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleTheme = () => {
    setDark(!dark);
    document.documentElement.classList.toggle("dark");
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      setUser();
    }
  };

  const navBtn = (page, label) => (
    <button key={page} onClick={() => { setCurrentPage(page); setMobileOpen(false); }}
      className={`text-sm font-medium transition-colors ${currentPage === page ? "text-orange-500" : "text-gray-700 dark:text-gray-200 hover:text-orange-500"}`}>
      {label}
    </button>
  );

  return (
    <nav className="w-full bg-white dark:bg-gray-900 shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="h-16 flex items-center justify-between">

          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentPage(user ? "dashboard" : "home")}>
            <Car className="h-8 w-8 text-orange-500" />
            <span className="text-xl font-bold text-gray-800 dark:text-white">Senior Ride</span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-5">
            {!user ? (
              <>
                {navBtn("home", "Home")}
                {navBtn("services", "Services")}
                {navBtn("about", "About")}
                <button onClick={() => setCurrentPage("login")} className="text-sm font-medium text-gray-700 hover:text-orange-500 transition-colors">Login</button>
                <button onClick={() => setCurrentPage("signup")} className="bg-orange-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-orange-600 transition-colors">Sign Up</button>
              </>
            ) : (
              <>
                {navBtn("home", "Home")}
                {navBtn("booking", "Book Ride")}
                {navBtn("rides", "My Rides")}
                {navBtn("services", "Services")}
                {navBtn("about", "About")}
                {navBtn("voice", "Voice Booking")}
                {navBtn("wallet", "Wallet")}
                {navBtn("family", "Family Dashboard")}

                {/* Profile */}
                <button onClick={() => setCurrentPage("profile")}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-orange-50 dark:bg-gray-800 hover:bg-orange-100 transition-colors">
                  <div className="w-7 h-7 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-gray-800 dark:text-white">{user.name}</span>
                </button>

                {/* SOS */}
                <button
                  onClick={() => {
                    const msg = encodeURIComponent(`🚨 SOS from ${user.name}! Please help immediately.`);
                    window.open(`https://wa.me/?text=${msg}`, "_blank");
                  }}
                  className="flex items-center gap-1 bg-red-600 text-white px-3 py-2 rounded-lg text-xs font-bold hover:bg-red-700 transition-colors animate-pulse"
                >
                  <Shield size={14} /> SOS
                </button>

                <button onClick={handleLogout} className="bg-red-100 text-red-600 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-200 transition-colors">
                  Logout
                </button>
              </>
            )}

            <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>

          {/* Mobile toggle */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-gray-700 dark:text-white text-2xl">
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white dark:bg-gray-900 border-t border-orange-100 px-6 py-4 space-y-3">
          {!user ? (
            <>
              {["home","services","about"].map(p => navBtn(p, p.charAt(0).toUpperCase() + p.slice(1)))}
              <button onClick={() => { setCurrentPage("login"); setMobileOpen(false); }} className="block w-full text-left text-sm font-medium text-orange-500 py-2">Login</button>
              <button onClick={() => { setCurrentPage("signup"); setMobileOpen(false); }} className="block w-full bg-orange-500 text-white py-3 rounded-xl font-semibold text-center">Sign Up</button>
            </>
          ) : (
            <>
              {[["home","Home"],["booking","Book Ride"],["rides","My Rides"],["profile","My Profile"],["services","Services"],["about","About"]].map(([p,l]) => navBtn(p, l))}
              <button onClick={handleLogout} className="block w-full bg-red-100 text-red-600 py-3 rounded-xl font-semibold text-center">Logout</button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;
