import React, { useState, useCallback, useMemo, memo } from 'react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { centers, getQueueStatus } from '../utils/mockData';
import { Clock, Navigation, Users, ArrowRight, X, MapPin, Search, Star, ShieldCheck } from 'lucide-react';

const mapContainerStyle = {
  width: '100%',
  height: 'calc(100vh - 64px)',
};

const defaultCenter = {
  lat: 12.9716,
  lng: 77.5946,
};

const mapGoldStyles = [
  { elementType: "geometry", stylers: [{ color: "#f5f5f5" }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
];

const FindCenters = () => {
  const { user, bookToken } = useAuth();
  const navigate = useNavigate();
  const [selectedCenter, setSelectedCenter] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [isBooking, setIsBooking] = useState(false);

  const handleJoinQueue = async () => {
    if (!user) {
      alert("Please sign in to join the queue");
      return;
    }
    if (!selectedCenter) return;

    setIsBooking(true);
    try {
      await bookToken({
        centerId: selectedCenter.id,
        centerName: selectedCenter.name,
        centerAddress: selectedCenter.address,
        serviceType: "General Checkup",
        symptoms: symptoms
      });
      navigate('/live-status');
    } catch (error) {
      console.error("Booking failed:", error);
      alert("Booking failed. Please try again.");
    } finally {
      setIsBooking(false);
    }
  };
  
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";
  const isMockKey = apiKey.includes('MOCK') || apiKey === "";

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: apiKey, 
  });

  const filteredCenters = useMemo(() => {
    if (!searchQuery) return centers;
    const q = searchQuery.toLowerCase();
    return centers.filter(c => 
      c.name.toLowerCase().includes(q) || 
      c.address.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Map only if loaded, no script error, and NOT a mock key
  const showMap = isLoaded && !loadError && !isMockKey;

  return (
    <div className="relative w-full h-screen bg-white overflow-hidden font-outfit">
      {/* Search Header */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 w-full max-w-xl px-6">
        <div className="glass-white rounded-3xl px-6 py-4 border border-primary/20 flex items-center gap-4 shadow-xl">
          <Search size={22} className="text-primary" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Bangalore centers..." 
            className="bg-transparent border-none outline-none text-slate-800 w-full font-bold text-lg"
          />
        </div>
      </div>

      {showMap ? (
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={defaultCenter}
          zoom={12}
          options={{ styles: mapGoldStyles, disableDefaultUI: true }}
        >
          {filteredCenters.map(item => (
            <Marker
              key={item.id}
              position={{ lat: item.lat, lng: item.lng }}
              onClick={() => setSelectedCenter(item)}
            />
          ))}
        </GoogleMap>
      ) : (
        <div className="w-full h-full bg-slate-50 flex flex-col items-center justify-start gap-8 p-10 pt-32 overflow-y-auto">
          <div className="text-center space-y-2 mb-4">
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter">Service Centers</h2>
            <p className="text-slate-500 font-medium italic">Map is currently unavailable. Viewing list mode.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl pb-20">
             {filteredCenters.length > 0 ? (
               filteredCenters.map(c => (
                 <CenterCard key={c.id} center={c} onSelect={setSelectedCenter} />
               ))
             ) : (
               <div className="col-span-full py-20 text-center text-slate-400 font-medium">
                 No centers found matching "{searchQuery}"
               </div>
             )}
          </div>
        </div>
      )}

      {/* Bottom Drawer */}
      <AnimatePresence>
        {selectedCenter && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCenter(null)}
              className="absolute inset-0 bg-slate-900/40 z-20 backdrop-blur-[4px]"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="absolute bottom-0 left-0 w-full glass-white rounded-t-[50px] z-30 p-10 md:p-16 border-t border-primary/20 shadow-2xl"
            >
              <div className="w-16 h-1.5 bg-slate-200 rounded-full mx-auto mb-10" />
              <div className="max-w-5xl mx-auto space-y-10">
                  <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                    <div className="space-y-4">
                      <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tighter">{selectedCenter.name}</h2>
                      <p className="text-slate-500 flex items-center gap-3 text-lg font-medium">{selectedCenter.address}</p>
                      <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border ${getQueueStatus(selectedCenter.queueSize).bg} ${getQueueStatus(selectedCenter.queueSize).border} ${getQueueStatus(selectedCenter.queueSize).color} text-[10px] font-black uppercase tracking-widest`}>
                        <div className={`w-2 h-2 rounded-full ${getQueueStatus(selectedCenter.queueSize).dot} animate-pulse`} />
                        {getQueueStatus(selectedCenter.queueSize).label}
                      </div>
                    </div>
                    <div className="text-right p-6 bg-primary/5 rounded-[40px] border border-primary/10">
                       <div className="text-6xl font-black text-primary">{selectedCenter.queueSize}</div>
                       <p className="text-xs uppercase tracking-widest text-primary/60 font-black">Waiting</p>
                    </div>
                  </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                  <InfoCard icon={<Clock className="text-primary" />} label="Wait" value={`${selectedCenter.queueSize * 4}m`} />
                  <InfoCard icon={<Users className="text-secondary" />} label="Staff" value="4 Active" />
                  <InfoCard icon={<Clock className="text-green-500" />} label="Open" value={selectedCenter.hours} />
                  <InfoCard icon={<Navigation className="text-blue-500" />} label="Dist" value="1.2km" />
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] uppercase font-black text-slate-400 tracking-widest ml-1">Describe Symptoms (Optional)</label>
                  <textarea 
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    placeholder="e.g. Fever for 2 days, slight headache..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-3xl p-6 outline-none focus:border-primary font-bold text-slate-700 transition-colors shadow-sm min-h-[120px] resize-none"
                  />
                </div>

                <button 
                  onClick={handleJoinQueue}
                  disabled={isBooking}
                  className="w-full m3-button m3-button-gold py-6 justify-center text-2xl shadow-gold font-black disabled:opacity-50 disabled:scale-100"
                >
                  {isBooking ? (
                    <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>Join Queue <ArrowRight size={32} /></>
                  )}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

const CenterCard = memo(({ center, onSelect }) => {
  const status = getQueueStatus(center.queueSize);
  return (
    <button 
      onClick={() => onSelect(center)}
      className="glass-white px-6 py-6 rounded-[32px] border border-slate-100 shadow-xl transition-all text-left group hover:scale-[1.02] relative overflow-hidden"
    >
      <div className={`absolute top-0 left-0 w-1 h-full ${status.dot.replace('bg-', 'bg-')}`} />
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-primary/10 rounded-2xl text-primary"><MapPin size={20} /></div>
        <div className="text-right">
          <div className="text-2xl font-black text-primary">{center.queueSize}</div>
          <div className={`text-[8px] font-black uppercase tracking-widest ${status.color}`}>{status.label}</div>
        </div>
      </div>
      <h3 className="text-lg font-black text-slate-900 mb-1">{center.name}</h3>
      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest truncate">{center.address}</p>
    </button>
  );
});

const InfoCard = memo(({ icon, label, value }) => (
  <div className="bg-slate-50 rounded-[32px] p-6 border border-slate-100 shadow-sm">
    <div className="flex items-center gap-3 mb-2 opacity-60">
      {icon}
      <span className="text-[8px] uppercase font-black tracking-widest">{label}</span>
    </div>
    <div className="text-xl font-black text-slate-800">{value}</div>
  </div>
));

export default FindCenters;
