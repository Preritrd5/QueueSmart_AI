import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { Clock, Navigation, CheckCircle2, AlertTriangle, Building, ArrowRight } from 'lucide-react';

const HospitalRecommendation = ({ analysis, hospitals, selectedHospitalId, onSelect, onConfirm }) => {
  const selectedHospital = hospitals.find(h => h.id === selectedHospitalId);
  
  // Logic to determine crowd level and status
  const getCrowdStatus = (queueSize) => {
    if (queueSize > 30) return { label: 'Full', color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-200', dot: 'bg-rose-500' };
    if (queueSize > 20) return { label: 'High', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200', dot: 'bg-amber-500' };
    if (queueSize > 10) return { label: 'Medium', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', dot: 'bg-blue-500' };
    return { label: 'Low', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200', dot: 'bg-green-500' };
  };

  const selectedStatus = getCrowdStatus(selectedHospital?.queueSize || 0);
  const isSelectedHigh = selectedStatus.label === 'High' || selectedStatus.label === 'Full';

  // Find better alternatives
  const alternatives = hospitals
    .filter(h => h.id !== selectedHospitalId && h.queueSize < (selectedHospital?.queueSize || 999))
    .sort((a, b) => a.queueSize - b.queueSize)
    .slice(0, 2);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-8"
    >
      {/* AI Results Triage Badge */}
      <div className={`p-6 rounded-[32px] border-2 shadow-sm ${analysis.priorityLevel === 'high' ? 'bg-rose-50 border-rose-200' : 'bg-primary/5 border-primary/20'}`}>
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 block mb-1">AI Triage Result</span>
            <h4 className="text-2xl font-black text-slate-900">{analysis.recommendedService} Recommended</h4>
          </div>
          <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${analysis.priorityLevel === 'high' ? 'bg-rose-500 text-white border-rose-600' : 'bg-primary text-white border-primary-dark'}`}>
            {analysis.urgency}
          </span>
        </div>
        <p className="text-sm text-slate-600 font-medium leading-relaxed">
          Based on your symptoms, we recommend visiting the {analysis.recommendedService} unit. 
          {analysis.priorityLevel === 'high' ? " Please seek immediate attention." : " This is a non-emergency consultation."}
        </p>
      </div>

      {/* Main Selection Comparison */}
      <div className="space-y-4">
        <h3 className="text-lg font-black text-slate-900 uppercase tracking-widest ml-1">Hospital Comparison</h3>
        
        {/* Selected Hospital Card */}
        <div className={`p-6 rounded-[32px] border-2 transition-all ${selectedStatus.bg} ${selectedStatus.border} relative overflow-hidden`}>
           {isSelectedHigh && (
             <div className="absolute top-0 right-0 bg-rose-500 text-white px-4 py-1 rounded-bl-2xl text-[8px] font-black uppercase tracking-widest flex items-center gap-1">
               <AlertTriangle size={10} /> High Wait Time
             </div>
           )}
           <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-[8px] uppercase font-black tracking-widest text-slate-400 mb-1">Your Selection</p>
                <h5 className="text-xl font-black text-slate-900">{selectedHospital?.name}</h5>
              </div>
              <div className="text-right">
                <p className={`text-sm font-black ${selectedStatus.color} uppercase tracking-widest`}>{selectedStatus.label} Crowd</p>
                <p className="text-2xl font-black text-slate-900">~{selectedHospital?.queueSize * 4}m wait</p>
              </div>
           </div>
           
           <div className="flex gap-3">
             <button 
               onClick={() => onConfirm(selectedHospital)}
               className={`flex-grow py-4 rounded-2xl font-black text-sm shadow-sm transition-transform active:scale-95 ${isSelectedHigh ? 'bg-white text-rose-600 border border-rose-200' : 'bg-primary text-white shadow-gold'}`}
             >
               Continue Anyway
             </button>
           </div>
        </div>

        {/* Recommended Alternatives */}
        {isSelectedHigh && alternatives.length > 0 && (
          <div className="space-y-4 pt-4">
            <p className="text-[10px] uppercase font-black text-secondary tracking-[0.2em] flex items-center gap-2">
               <Building size={12} /> Faster Alternatives Nearby
            </p>
            <div className="grid grid-cols-1 gap-4">
              {alternatives.map(h => {
                const s = getCrowdStatus(h.queueSize);
                return (
                  <button 
                    key={h.id}
                    onClick={() => onSelect(h.id)}
                    className="glass-white p-6 rounded-[28px] border border-slate-200 hover:border-primary transition-all text-left flex justify-between items-center group shadow-md"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${s.dot} animate-pulse`} />
                      <div>
                        <h6 className="font-black text-slate-800">{h.name}</h6>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{s.label} Crowd • 1.2km</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-lg font-black text-primary">~{h.queueSize * 4}m</p>
                        <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest">Wait Time</p>
                      </div>
                      <div className="w-8 h-8 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                        <ArrowRight size={18} />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default memo(HospitalRecommendation);
