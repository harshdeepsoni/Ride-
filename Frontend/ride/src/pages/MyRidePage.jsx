import React, { useState, useEffect } from 'react';
import { MapPin, Calendar, Car, IndianRupee, Loader, AlertCircle } from 'lucide-react';
import { rideAPI, getToken } from '../api';

function MyRidesPage({ setCurrentPage }) {
  const [rides, setRides]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    // Token check karo pehle
    const token = getToken();
    if (!token) {
      setError('Login nahi hai — pehle login karo');
      setLoading(false);
      return;
    }

    rideAPI.history()
      .then(data => {
        // Array check karo
        if (Array.isArray(data)) {
          setRides(data);
        } else {
          setRides([]);
        }
      })
      .catch(err => {
        setError(err.message || 'Rides load nahi huyi');
      })
      .finally(() => setLoading(false));
  }, []);

  const cancel = async (id) => {
    if (!confirm('Ride cancel karni hai?')) return;
    try {
      await rideAPI.cancel(id);
      setRides(rides.map(r => r.id === id ? { ...r, status: 'cancelled' } : r));
    } catch (err) {
      alert(err.message);
    }
  };

  const statusColor = (s) => ({
    completed: 'bg-green-100 text-green-700',
    searching: 'bg-yellow-100 text-yellow-700',
    journey:   'bg-blue-100 text-blue-700',
    cancelled: 'bg-red-100 text-red-700',
    found:     'bg-orange-100 text-orange-700',
  }[s] || 'bg-gray-100 text-gray-700');

  // Loading
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <Loader className="animate-spin text-orange-500 mx-auto mb-3" size={40}/>
        <p className="text-gray-500">Rides load ho rahi hain...</p>
      </div>
    </div>
  );

  // Error
  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white rounded-2xl shadow p-8 text-center max-w-sm w-full">
        <AlertCircle className="text-red-500 mx-auto mb-3" size={48}/>
        <h3 className="text-xl font-bold text-gray-800 mb-2">Kuch Error Aaya</h3>
        <p className="text-red-500 mb-6 text-sm">{error}</p>
        <div className="flex gap-3 justify-center">
          <button onClick={() => { setError(''); setLoading(true); rideAPI.history().then(d => setRides(Array.isArray(d) ? d : [])).catch(e => setError(e.message)).finally(() => setLoading(false)); }}
            className="bg-orange-500 text-white px-5 py-2 rounded-xl font-semibold text-sm">
            Dobara Try Karo
          </button>
          <button onClick={() => setCurrentPage('login')}
            className="border-2 border-gray-200 text-gray-600 px-5 py-2 rounded-xl font-semibold text-sm">
            Login Karo
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">My Rides</h2>
          <p className="text-gray-500 mt-1">
            {rides.length > 0 ? `${rides.length} ride${rides.length > 1 ? 's' : ''} mili` : 'Koi ride nahi abhi tak'}
          </p>
        </div>
        <button onClick={() => setCurrentPage('booking')}
          className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-lg">
          + New Ride
        </button>
      </div>

      {rides.length === 0 ? (
        <div className="bg-white rounded-2xl shadow p-12 text-center">
          <Car className="h-16 w-16 text-gray-300 mx-auto mb-4"/>
          <h3 className="text-xl font-semibold text-gray-500 mb-2">Koi ride nahi abhi tak</h3>
          <p className="text-gray-400 text-sm mb-6">Apni pehli ride book karo!</p>
          <button onClick={() => setCurrentPage('booking')}
            className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg">
            Book First Ride
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {rides.map(ride => (
            <div key={ride.id} className="bg-white rounded-2xl shadow-md hover:shadow-lg transition p-6">
              {/* Route */}
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <MapPin className="text-green-500 flex-shrink-0" size={18}/>
                  <span className="font-semibold text-gray-800 text-sm">
                    {ride.pickup_name?.split(',')[0] || 'Pickup'}
                  </span>
                  <span className="text-gray-400 font-bold">→</span>
                  <MapPin className="text-red-500 flex-shrink-0" size={18}/>
                  <span className="font-semibold text-gray-800 text-sm">
                    {ride.dest_name?.split(',')[0] || 'Destination'}
                  </span>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${statusColor(ride.status)}`}>
                  {ride.status}
                </span>
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-3 text-sm text-gray-600 mb-4 bg-gray-50 rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <Car size={15} className="text-gray-400"/>
                  <span>{ride.vehicle_type || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={15} className="text-gray-400"/>
                  <span>{new Date(ride.created_at).toLocaleDateString('en-IN')}</span>
                </div>
                {ride.driver_name && (
                  <div className="text-gray-600 col-span-2">
                    🧑 Driver: <span className="font-semibold text-gray-800">{ride.driver_name}</span>
                  </div>
                )}
                <div className="text-gray-600">
                  📍 Distance: <span className="font-semibold text-gray-800">{ride.distance_km} km</span>
                </div>
              </div>

              {/* Fare + Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center gap-1">
                  <IndianRupee className="text-orange-600" size={18}/>
                  <span className="text-2xl font-bold text-orange-600">{ride.fare}</span>
                </div>
                <div className="flex gap-2">
                  {ride.status === 'searching' && (
                    <button onClick={() => cancel(ride.id)}
                      className="bg-red-50 text-red-600 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-red-100">
                      Cancel
                    </button>
                  )}
                  {ride.status === 'completed' && (
                    <button onClick={() => setCurrentPage('booking')}
                      className="bg-orange-50 text-orange-600 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-orange-100">
                      Book Again
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyRidesPage;
