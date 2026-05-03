import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix for default markers in React-Leaflet
const icon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  shadowSize: [41, 41],
});

// Component to fit map bounds
function FitBounds({ pickup, destination }) {
  const map = useMap();

  useEffect(() => {
    if (pickup && destination) {
      const bounds = L.latLngBounds(
        [pickup.lat, pickup.lng],
        [destination.lat, destination.lng]
      );
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map, pickup, destination]);

  return null;
}

function FreeMap({ pickup, destination }) {
  const mapRef = useRef(null);

  // Validate coordinates
  const isValidCoord = (coord) => {
    return coord && typeof coord.lat === 'number' && typeof coord.lng === 'number';
  };

  if (!isValidCoord(pickup)) {
    return (
      <div className="h-[500px] w-full bg-gray-100 rounded-2xl flex items-center justify-center">
        <p className="text-gray-500">Invalid pickup location</p>
      </div>
    );
  }

  const route =
    pickup && destination && isValidCoord(destination)
      ? [
          [pickup.lat, pickup.lng],
          [destination.lat, destination.lng],
        ]
      : [];

  return (
    <div className="rounded-2xl overflow-hidden shadow-lg border-2 border-orange-100">
      <MapContainer
        center={[pickup.lat, pickup.lng]}
        zoom={13}
        style={{ height: '500px', width: '100%' }}
        ref={mapRef}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        {/* Pickup Marker */}
        <Marker position={[pickup.lat, pickup.lng]} icon={icon}>
          <Popup>
            <div className="text-center">
              <p className="font-bold text-green-600">Pickup Location</p>
              <p className="text-sm text-gray-600">{pickup.name || 'Your location'}</p>
            </div>
          </Popup>
        </Marker>

        {/* Destination Marker */}
        {destination && isValidCoord(destination) && (
          <Marker position={[destination.lat, destination.lng]} icon={icon}>
            <Popup>
              <div className="text-center">
                <p className="font-bold text-red-600">Destination</p>
                <p className="text-sm text-gray-600">{destination.name || 'Drop location'}</p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Route Polyline */}
        {route.length > 0 && (
          <Polyline
            positions={route}
            color="#f97316"
            weight={4}
            opacity={0.7}
            dashArray="10, 10"
          />
        )}

        {/* Fit bounds to show both markers */}
        {destination && isValidCoord(destination) && (
          <FitBounds pickup={pickup} destination={destination} />
        )}
      </MapContainer>
    </div>
  );
}

export default FreeMap;