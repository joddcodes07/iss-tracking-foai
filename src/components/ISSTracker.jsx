import React, { useEffect, useState, useCallback, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';
import { useIssStore } from '../store/useStore';
import { calculateSpeed } from '../utils/haversine';
import toast from 'react-hot-toast';
import { RefreshCw, Users, MapPin, Activity, Navigation } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Custom ISS Icon
const issIcon = new L.Icon({
  iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
  iconSize: [50, 50],
  iconAnchor: [25, 25],
  popupAnchor: [0, -25],
});

// Component to recenter map
function ChangeView({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function ISSTracker() {
  const { 
    issData, setIssData, 
    issHistory, 
    speedHistory, setSpeedData, currentSpeed,
    nearestPlace, setNearestPlace,
    astronauts, setAstronauts, astronautsCount
  } = useIssStore();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const fetchISSData = useCallback(async (isManual = false) => {
    try {
      if (isManual) setLoading(true);
      setError(null);
      
      const res = await axios.get('http://api.open-notify.org/iss-now.json');
      if (res.data.message === 'success') {
        const { latitude, longitude } = res.data.iss_position;
        const lat = parseFloat(latitude);
        const lng = parseFloat(longitude);
        const timestamp = res.data.timestamp * 1000;
        
        // Calculate speed if we have history
        let speed = 0;
        if (useIssStore.getState().issHistory.length > 0) {
          const lastPoint = useIssStore.getState().issHistory[useIssStore.getState().issHistory.length - 1];
          speed = calculateSpeed(lastPoint.lat, lastPoint.lng, lat, lng, timestamp - lastPoint.timestamp);
        }
        
        setIssData({ lat, lng, timestamp });
        
        if (speed > 0) {
          const timeLabel = new Date(timestamp).toLocaleTimeString();
          setSpeedData(speed, timeLabel);
        }

        // Reverse Geocoding
        try {
          const geoRes = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`);
          if (geoRes.data && geoRes.data.display_name) {
            setNearestPlace(geoRes.data.display_name.split(',')[0]);
          } else {
            setNearestPlace('Ocean / Unmapped area');
          }
        } catch (e) {
          setNearestPlace('Ocean / Unmapped area');
        }
        
        if (isManual) {
          toast.success('ISS Location updated manually!');
        }
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch ISS data.');
      if (isManual) toast.error('Failed to fetch ISS data.');
    } finally {
      setLoading(false);
    }
  }, [setIssData, setSpeedData, setNearestPlace]);

  const fetchAstronauts = useCallback(async () => {
    try {
      const res = await axios.get('http://api.open-notify.org/astros.json');
      if (res.data.message === 'success') {
        const spacePeople = res.data.people.filter(p => p.craft === 'ISS');
        setAstronauts(spacePeople);
      }
    } catch (err) {
      console.error('Failed to fetch astronauts', err);
    }
  }, [setAstronauts]);

  useEffect(() => {
    fetchISSData();
    fetchAstronauts();
    
    const interval = setInterval(() => {
      fetchISSData();
    }, 15000);
    
    return () => clearInterval(interval);
  }, [fetchISSData, fetchAstronauts]);

  if (loading && issHistory.length === 0) {
    return <div className="flex justify-center items-center h-64"><RefreshCw className="animate-spin text-blue-500 w-8 h-8" /></div>;
  }

  const positions = issHistory.map(p => [p.lat, p.lng]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Metrics Panel */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Activity className="text-blue-500" /> Live Telemetry
            </h2>
            <button 
              onClick={() => fetchISSData(true)}
              className="p-2 bg-blue-50 hover:bg-blue-100 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-full transition-colors"
              title="Manual Refresh"
            >
              <RefreshCw className={`w-4 h-4 text-blue-600 dark:text-blue-400 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-red-500 mt-1" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Coordinates</p>
                <p className="font-mono text-lg">{issData.lat.toFixed(4)}°, {issData.lng.toFixed(4)}°</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <Navigation className="w-5 h-5 text-green-500 mt-1" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Speed</p>
                <p className="font-mono text-lg">{currentSpeed.toFixed(0)} km/h</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-purple-500 mt-1" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Nearest Place</p>
                <p className="font-medium">{nearestPlace}</p>
              </div>
            </div>
            
            <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
              <p className="text-sm text-gray-500 dark:text-gray-400">Positions Tracked</p>
              <p className="font-mono text-lg">{issHistory.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
            <Users className="text-orange-500" /> Crew aboard ISS ({astronautsCount})
          </h2>
          <ul className="space-y-2">
            {astronauts.map((astro, idx) => (
              <li key={idx} className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                <div className="w-2 h-2 rounded-full bg-orange-400" />
                {astro.name}
              </li>
            ))}
            {astronauts.length === 0 && <p className="text-sm text-gray-500">No data available.</p>}
          </ul>
        </div>
      </div>

      {/* Map Panel */}
      <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 min-h-[400px] flex flex-col">
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded mb-4 flex justify-between items-center">
            {error}
            <button onClick={() => fetchISSData()} className="text-sm underline">Retry</button>
          </div>
        )}
        <div className="flex-1 rounded-lg overflow-hidden relative z-0">
          {issData.lat !== 0 && (
            <MapContainer center={[issData.lat, issData.lng]} zoom={3} style={{ height: '100%', width: '100%', minHeight: '400px' }}>
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              <ChangeView center={[issData.lat, issData.lng]} />
              <Marker position={[issData.lat, issData.lng]} icon={issIcon}>
                <Popup>
                  <div className="text-center">
                    <p className="font-bold">International Space Station</p>
                    <p className="text-sm text-gray-500">{issData.lat.toFixed(4)}, {issData.lng.toFixed(4)}</p>
                  </div>
                </Popup>
              </Marker>
              {positions.length > 1 && <Polyline positions={positions} color="red" weight={3} dashArray="5, 10" />}
            </MapContainer>
          )}
        </div>
      </div>
    </div>
  );
}
