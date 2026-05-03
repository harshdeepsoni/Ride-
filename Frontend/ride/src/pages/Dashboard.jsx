import React, { useState, useEffect } from 'react';
import { Car, MapPin, Clock, Star, User, History, Shield, Phone } from 'lucide-react';
import { userAPI } from '../api';

function Dashboard({ user, setCurrentPage }) {
  const [sosTriggered, setSosTriggered] = useState(false);
  const [stats, setStats] = useState({ totalRides: 0, totalSpent: 0, avgRating: '0.0' });

  // Real stats backend se lo
  useEffect(() => {
    userAPI.getStats()
      .then(data => setStats(data))
      .catch(() => {}); // silently fail
  }, []);

  const handleSOS = () => {
    const msg = encodeURIComponent(
      `🚨 SOS ALERT from Senior Ride!\n\n${user?.name} may need help!\nPhone: ${user?.phone || 'N/A'}\n\nPlease contact them immediately.`
    );
    window.open(`https://wa.me/?text=${msg}`, "_blank");
    setSosTriggered(true);
    setTimeout(() => setSosTriggered(false), 5000);
  };

  const quickActions = [
    { icon: <Car className="h-8 w-8" />,     title: 'Book a Ride',  description: 'Find a ride to your destination', onClick: () => setCurrentPage('booking'),  color: 'from-orange-500 to-red-600' },
    { icon: <History className="h-8 w-8" />, title: 'My Rides',     description: 'View your ride history',          onClick: () => setCurrentPage('rides'),    color: 'from-blue-500 to-indigo-600' },
    { icon: <User className="h-8 w-8" />,    title: 'My Profile',   description: 'Edit your profile & settings',   onClick: () => setCurrentPage('profile'),  color: 'from-green-500 to-teal-600' },
    { icon: <Star className="h-8 w-8" />,    title: 'Services',     description: 'Explore our services',           onClick: () => setCurrentPage('services'), color: 'from-purple-500 to-pink-600' },
  ];

  const recentPlaces = [
    { name: 'Home',     address: 'Jaipur, Rajasthan',       icon: '🏠' },
    { name: 'Hospital', address: 'Apollo Hospital, Jaipur', icon: '🏥' },
    { name: 'Temple',   address: 'Birla Mandir, Jaipur',    icon: '🛕' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Welcome + SOS */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-8 border border-orange-100">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome back, {user?.name}! 👋</h1>
              <p className="text-gray-500 text-lg">Ready for your next journey?</p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg cursor-pointer hover:shadow-xl transition-all"
                onClick={() => setCurrentPage('profile')}>
                {user?.name?.charAt(0) || 'U'}
              </div>
              <button onClick={handleSOS}
                className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-bold text-sm shadow-lg transition-all ${sosTriggered ? 'bg-gray-400 text-white' : 'bg-red-600 text-white hover:bg-red-700 animate-pulse'}`}>
                <Shield size={18} />
                {sosTriggered ? 'SOS Sent ✅' : '🚨 SOS Help'}
              </button>
            </div>
          </div>

          {/* ── REAL Stats ── */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
            {[
              { val: stats.totalRides,            label: 'Total Rides',  bg: 'bg-orange-50', color: 'text-orange-600' },
              { val: stats.avgRating > 0 ? `${stats.avgRating}★` : '—', label: 'Avg Rating',   bg: 'bg-blue-50',   color: 'text-blue-600' },
              { val: stats.totalSpent > 0 ? `₹${stats.totalSpent.toLocaleString('en-IN')}` : '₹0', label: 'Total Spent',  bg: 'bg-green-50',  color: 'text-green-600' },
            ].map(({ val, label, bg, color }) => (
              <div key={label} className={`${bg} rounded-xl p-4 text-center`}>
                <p className={`text-2xl font-bold ${color}`}>{val}</p>
                <p className="text-sm text-gray-500">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency Contact Banner */}
        {!user?.ec_name && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Phone className="text-red-500" size={20} />
              <div>
                <p className="font-semibold text-red-800 text-sm">Emergency Contact Set Nahi Hai</p>
                <p className="text-xs text-red-600">Safety ke liye abhi add karo</p>
              </div>
            </div>
            <button onClick={() => setCurrentPage('profile')}
              className="bg-red-500 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-red-600">
              Add Now
            </button>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {/* Quick Actions */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-4">
              {quickActions.map((action, i) => (
                <div key={i} onClick={action.onClick}
                  className="bg-white rounded-2xl shadow-lg p-6 cursor-pointer hover:shadow-xl transition-all border border-gray-100 flex items-center gap-4">
                  <div className={`w-16 h-16 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                    {action.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900">{action.title}</h3>
                    <p className="text-sm text-gray-500">{action.description}</p>
                  </div>
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Places + Profile */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Places</h2>
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-6">
              <div className="space-y-3">
                {recentPlaces.map((place, i) => (
                  <div key={i} onClick={() => setCurrentPage('booking')}
                    className="flex items-center gap-4 p-4 rounded-xl hover:bg-orange-50 cursor-pointer transition-colors border border-gray-100">
                    <div className="text-3xl">{place.icon}</div>
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900">{place.name}</h4>
                      <p className="text-sm text-gray-500">{place.address}</p>
                    </div>
                    <MapPin className="h-5 w-5 text-orange-500" />
                  </div>
                ))}
              </div>
              <button onClick={() => setCurrentPage('booking')}
                className="w-full mt-5 bg-gradient-to-r from-orange-500 to-red-600 text-white py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all">
                Book New Ride
              </button>
            </div>

            {/* Profile Card */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">My Profile</h3>
                <button onClick={() => setCurrentPage('profile')} className="text-orange-500 text-sm font-semibold hover:underline">Edit →</button>
              </div>
              <div className="space-y-3">
                {[
                  { icon: User,   label: 'Name',  value: user?.name },
                  { icon: MapPin, label: 'Email', value: user?.email },
                  { icon: Clock,  label: 'Phone', value: user?.phone },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3">
                    <Icon className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-400">{label}</p>
                      <p className="font-semibold text-gray-900 text-sm">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
