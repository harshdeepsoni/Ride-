import React, { useState } from "react";
import { MapPin } from "lucide-react";

function HomePage({ user, setCurrentPage, setDestination }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  const searchPlace = async (val) => {
    setQuery(val);
    if (val.length < 3) return setResults([]);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${val}&format=json&limit=5`);
      setResults(await res.json());
    } catch (e) {}
  };

  const selectPlace = (place) => {
    setDestination({ lat: +place.lat, lng: +place.lon, name: place.display_name });
    setResults([]);
    setQuery("");
    setCurrentPage(user ? "booking" : "login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">

      {/* HERO */}
      <section className="max-w-7xl mx-auto px-4 pt-16 pb-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">

          {/* Left */}
          <div className="space-y-6">
            <span className="bg-orange-100 text-orange-800 px-4 py-2 rounded-full text-sm font-semibold">
              🎉 Now serving seniors across India
            </span>
            <h2 className="text-5xl font-bold text-gray-900 leading-tight">
              Safe & Comfortable
              <span className="block bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                Rides for Seniors
              </span>
            </h2>
            <p className="text-xl text-gray-600">Worry-free transport for senior citizens. Trained drivers, accessible vehicles, 24/7 support.</p>
            <div className="grid grid-cols-2 gap-3">
              {["✅ Verified Drivers", "⭐ 5-Star Service", "🕐 24/7 Available", "📞 Instant Support"].map((t) => (
                <div key={t} className="bg-white rounded-xl px-4 py-3 shadow-md border border-orange-100 text-sm font-semibold text-gray-800">{t}</div>
              ))}
            </div>
          </div>

          {/* Right - Search */}
          <div className="bg-white rounded-3xl shadow-2xl p-8 border border-orange-100">
            <h3 className="text-2xl font-bold text-gray-900 mb-2 text-center">Book Your Ride</h3>
            <p className="text-gray-600 text-center mb-6">Where would you like to go?</p>

            <div className="relative mb-4">
              <MapPin className="absolute left-4 top-4 text-orange-500" size={22} />
              <input
                type="text"
                value={query}
                onChange={(e) => searchPlace(e.target.value)}
                placeholder="Search destination..."
                className="w-full border-2 border-gray-200 pl-12 pr-4 py-4 rounded-2xl text-lg focus:border-orange-500 focus:outline-none"
              />
              {results.length > 0 && (
                <div className="absolute w-full mt-2 bg-white border-2 border-gray-200 rounded-2xl shadow-xl max-h-64 overflow-y-auto z-10">
                  {results.map((p, i) => (
                    <div key={i} onClick={() => selectPlace(p)} className="p-3 border-b border-gray-100 cursor-pointer hover:bg-orange-50 flex items-start gap-2">
                      <MapPin className="text-orange-500 flex-shrink-0 mt-1" size={18} />
                      <p className="text-sm text-gray-800">{p.display_name}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {!user ? (
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 text-center">
                <p className="text-sm text-orange-800 mb-3"><span className="font-semibold">New here?</span> Login or Sign Up to book</p>
                <div className="flex gap-3">
                  <button onClick={() => setCurrentPage("login")} className="flex-1 bg-white text-orange-600 py-2.5 rounded-xl font-semibold border-2 border-orange-200 hover:border-orange-400">Login</button>
                  <button onClick={() => setCurrentPage("signup")} className="flex-1 bg-gradient-to-r from-orange-500 to-red-600 text-white py-2.5 rounded-xl font-semibold shadow-lg">Sign Up</button>
                </div>
              </div>
            ) : (
              <button onClick={() => setCurrentPage("booking")} className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg">
                Search Rides
              </button>
            )}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">How It Works</h2>
          <p className="text-gray-600 mb-12">Simple, safe, reliable in 3 steps</p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "1", title: "Create Account", desc: "Sign up in seconds with your phone number.", color: "from-blue-500 to-blue-600" },
              { step: "2", title: "Search & Book", desc: "Enter destination, choose vehicle, confirm ride.", color: "from-orange-500 to-red-600" },
              { step: "3", title: "Track & Ride", desc: "Track driver in real-time and enjoy the journey.", color: "from-green-500 to-green-600" },
            ].map(({ step, title, desc, color }) => (
              <div key={step} className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
                <div className={`w-14 h-14 bg-gradient-to-br ${color} rounded-2xl flex items-center justify-center text-white text-2xl font-bold mb-4 mx-auto shadow-lg`}>{step}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VEHICLES */}
      <section className="py-16 bg-gradient-to-br from-orange-50 to-red-50">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">Choose Your Ride</h2>
          <p className="text-gray-600 mb-12">Budget-friendly to premium comfort</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: "Bike", icon: "🏍️", price: "₹30", features: ["Solo rides", "Quick", "Affordable"], color: "from-blue-500 to-blue-600" },
              { name: "Auto", icon: "🛺", price: "₹50", features: ["2-3 people", "Local", "Economy"], color: "from-yellow-500 to-orange-500" },
              { name: "Car (4-Seater)", icon: "🚗", price: "₹120", features: ["AC comfort", "Family", "Popular"], color: "from-orange-500 to-red-600", popular: true },
              { name: "SUV (7-Seater)", icon: "🚙", price: "₹180", features: ["Spacious", "Group", "Premium"], color: "from-purple-500 to-pink-600" },
            ].map(({ name, icon, price, features, color, popular }) => (
              <div key={name} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl border border-gray-100 relative overflow-hidden">
                {popular && <div className="absolute top-0 right-0 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl">POPULAR</div>}
                <div className={`w-16 h-16 bg-gradient-to-br ${color} rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-lg`}>{icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-1">{name}</h3>
                <p className="text-2xl font-bold text-orange-600 mb-3">{price} <span className="text-sm text-gray-500">starting</span></p>
                <ul className="space-y-1 text-left">
                  {features.map((f) => <li key={f} className="text-sm text-gray-600">✓ {f}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-900 text-gray-400 py-8 text-center text-sm">
        <p>© 2026 Senior Ride. All rights reserved. Made with ❤️ for seniors.</p>
      </footer>
    </div>
  );
}

export default HomePage;