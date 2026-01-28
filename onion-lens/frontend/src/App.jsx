import React, { useState } from 'react';
import { Globe, Shield, Terminal, Zap } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';

// This helper component centers the map when coordinates change
function ChangeView({ center }) {
  const map = useMap();
  map.setView(center, 4);
  return null;
}

export default function App() {
  const [url, setUrl] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleScan = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://127.0.0.1:8000/scan?url=${url}`);
      setData(res.data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-black text-emerald-500 p-8 font-mono">
      <header className="mb-10 flex justify-between items-center border-b border-emerald-900 pb-4">
        <h1 className="text-3xl font-black italic tracking-tighter">ONION LENS <span className="text-white">v1.0</span></h1>
        <div className="flex items-center gap-2 text-xs uppercase bg-emerald-950 px-3 py-1 rounded-full">
            <div className={`w-2 h-2 rounded-full ${loading ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`}></div>
            {loading ? 'System Busy' : 'System Ready'}
        </div>
      </header>
      
      <div className="flex gap-2 mb-8">
        <input 
          className="bg-neutral-900 border border-emerald-800 p-4 w-full text-white rounded-sm focus:ring-1 focus:ring-emerald-400 outline-none"
          placeholder="v2px...onion"
          onChange={(e) => setUrl(e.target.value)}
        />
        <button onClick={handleScan} className="bg-emerald-500 text-black px-10 font-black hover:bg-emerald-400 transition-all uppercase">
          {loading ? 'Analyzing...' : 'Peel'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Intelligence Cards */}
        <div className="space-y-4">
          <InfoCard title="Detected IP" value={data?.ip || "---"} icon={<Terminal size={18}/>} />
          <InfoCard title="Location" value={data?.location || "---"} icon={<Globe size={18}/>} />
          <InfoCard title="Organization" value={data?.org || "---"} icon={<Shield size={18}/>} />
        </div>

        {/* Right Column: Tactical Map */}
        <div className="lg:col-span-2 h-[450px] border border-emerald-900 bg-neutral-900 relative rounded-sm overflow-hidden">
          <div className="absolute top-2 left-10 z-[1000] bg-black/80 px-2 py-1 text-[10px] border border-emerald-800">TACTICAL GEOLOCATION OVERLAY</div>
          <MapContainer center={[20, 0]} zoom={2} style={{ height: '100%', width: '100%', filter: 'invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%)' }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {data?.lat && (
              <>
                <ChangeView center={[data.lat, data.lon]} />
                <Marker position={[data.lat, data.lon]}>
                    <Popup>{data.ip}</Popup>
                </Marker>
              </>
            )}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}

function InfoCard({ title, value, icon }) {
  return (
    <div className="bg-neutral-900 border border-emerald-900 p-5 rounded-sm group hover:border-emerald-500 transition-colors">
      <div className="flex items-center gap-2 mb-2 text-emerald-700">
        {icon} <span className="text-[10px] font-bold uppercase tracking-widest">{title}</span>
      </div>
      <div className="text-xl text-white font-bold truncate">{value}</div>
    </div>
  );
}