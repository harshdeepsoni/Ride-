import React, { useState, useEffect } from "react";
import { User, Phone, Mail, Calendar, MapPin, Edit3, Save, X, Shield, Bell } from "lucide-react";
import { userAPI } from "../api";

function ProfilePage({ user, setUser, setCurrentPage }) {
  const [editing, setEditing]   = useState(false);
  const [saved, setSaved]       = useState(false);
  const [stats, setStats]       = useState({ totalRides: 0, totalSpent: 0, avgRating: '0.0' });
  const [form, setForm]         = useState({
    name:    user?.name    || "",
    email:   user?.email   || "",
    phone:   user?.phone   || "",
    age:     user?.age     || "",
    address: user?.address || "",
    ec_name:  user?.ec_name  || "",
    ec_phone: user?.ec_phone || "",
  });

  // Real stats load karo
  useEffect(() => {
    userAPI.getStats()
      .then(data => setStats(data))
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    try {
      await userAPI.updateProfile({
        name: form.name, phone: form.phone,
        age: form.age,   address: form.address,
      });
      if (form.ec_name || form.ec_phone) {
        await userAPI.updateEmergency({
          ec_name: form.ec_name, ec_phone: form.ec_phone,
        });
      }
      setUser({ ...user, ...form });
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      alert(err.message);
    }
  };

  const Field = ({ icon: Icon, label, field, type = "text" }) => (
    <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-2xl">
      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
        <Icon className="text-orange-500" size={20} />
      </div>
      <div className="flex-1">
        <p className="text-xs text-gray-500 mb-1">{label}</p>
        {editing ? (
          <input type={type} value={form[field]}
            onChange={e => setForm({ ...form, [field]: e.target.value })}
            className="w-full border-2 border-orange-200 rounded-xl px-3 py-2 text-sm font-semibold text-gray-900 focus:border-orange-500 focus:outline-none bg-white"/>
        ) : (
          <p className="font-semibold text-gray-900">{form[field] || "—"}</p>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">

        {/* Header Card */}
        <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-3xl p-8 mb-6 text-white shadow-2xl">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-4xl font-bold border-4 border-white/40 shadow-lg">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-3xl font-bold">{user?.name}</h1>
              <p className="text-orange-100">{user?.email}</p>
              <span className="mt-2 inline-block bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">
                ✅ Verified Senior Member
              </span>
            </div>
          </div>

          {/* ── REAL Stats ── */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            {[
              [stats.totalRides, "Total Rides"],
              [stats.avgRating > 0 ? `${stats.avgRating}★` : "—", "Rating"],
              [stats.totalSpent > 0 ? `₹${Number(stats.totalSpent).toLocaleString('en-IN')}` : "₹0", "Spent"],
            ].map(([val, label]) => (
              <div key={label} className="bg-white/10 rounded-2xl p-3 text-center">
                <p className="text-xl font-bold">{val}</p>
                <p className="text-xs text-orange-100">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {saved && (
          <div className="bg-green-100 border border-green-300 text-green-800 px-4 py-3 rounded-2xl mb-4 text-sm font-semibold text-center">
            ✅ Profile update ho gaya!
          </div>
        )}

        {/* Personal Info */}
        <div className="bg-white rounded-3xl shadow-xl p-6 mb-6 border border-orange-100">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-gray-900">Personal Information</h2>
            {!editing ? (
              <button onClick={() => setEditing(true)}
                className="flex items-center gap-2 bg-orange-50 text-orange-600 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-orange-100">
                <Edit3 size={16}/> Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button onClick={handleSave}
                  className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-green-600">
                  <Save size={16}/> Save
                </button>
                <button onClick={() => setEditing(false)}
                  className="flex items-center gap-2 bg-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gray-300">
                  <X size={16}/> Cancel
                </button>
              </div>
            )}
          </div>
          <div className="space-y-3">
            <Field icon={User}     label="Full Name"     field="name" />
            <Field icon={Mail}     label="Email Address" field="email" type="email" />
            <Field icon={Phone}    label="Phone Number"  field="phone" type="tel" />
            <Field icon={Calendar} label="Age"           field="age"   type="number" />
            <Field icon={MapPin}   label="Address"       field="address" />
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="bg-white rounded-3xl shadow-xl p-6 mb-6 border border-red-100">
          <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
            <Shield className="text-red-500" size={22}/> Emergency Contact
          </h2>
          <p className="text-sm text-gray-500 mb-4">Emergency mein is person ko notify kiya jaayega</p>
          <div className="space-y-3">
            <Field icon={User}  label="Emergency Contact Name"  field="ec_name" />
            <Field icon={Phone} label="Emergency Contact Phone" field="ec_phone" type="tel" />
          </div>
        </div>

        {/* Notification Settings */}
        <div className="bg-white rounded-3xl shadow-xl p-6 mb-6 border border-orange-100">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Bell className="text-orange-500" size={22}/> Notifications
          </h2>
          {[
            ["Ride Updates",       "Ride status ke baare mein notify karo"],
            ["Driver Nearby",      "Driver aane wala ho tab alert do"],
            ["Offers & Discounts", "Latest deals ke baare mein batao"],
          ].map(([title, desc]) => (
            <div key={title} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
              <div>
                <p className="font-semibold text-gray-900 text-sm">{title}</p>
                <p className="text-xs text-gray-500">{desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer"/>
                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
              </label>
            </div>
          ))}
        </div>

        <button onClick={() => setCurrentPage("dashboard")}
          className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all">
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}

export default ProfilePage;
