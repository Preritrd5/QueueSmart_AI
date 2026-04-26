import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, User, AlertTriangle, Stethoscope, ArrowRight, HeartPulse, ChevronLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, getDocs } from 'firebase/firestore';
import SymptomInput from './SymptomInput';
import HospitalRecommendation from './HospitalRecommendation';
import { centers } from '../utils/mockData';

const HealthcareFlow = ({ onComplete, onCancel }) => {
  const { user } = useAuth();
  
  // Steps: 1: Triage Mode (Emergency vs General), 2: Symptom Input, 3: Analysis & Recommendations
  const [step, setStep] = useState(1);
  console.log('[HealthcareFlow] Current Step:', step);
  const [isEmergency, setIsEmergency] = useState(false);
  const [symptoms, setSymptoms] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedHospitalId, setSelectedHospitalId] = useState('blr-hosp-1');
  const [hospitals, setHospitals] = useState(centers.filter(c => c.id.includes('hosp') || c.serviceType.includes('Health')));

  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const q = query(collection(db, "hospitals"));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setHospitals(data);
        }
      } catch (e) {
        console.warn("Firestore Hospital Fetch Failed:", e);
      }
    };
    fetchHospitals();
  }, []);

  const handleModeSelect = (emergency) => {
    console.log('[HealthcareFlow] Mode Selected:', emergency ? 'Emergency' : 'General');
    if (emergency) {
      onComplete({
        serviceType: 'Emergency Room',
        centerId: selectedHospitalId,
        priority: true,
        priorityType: 'emergency',
        bookingSource: 'app',
        estimatedWait: 0,
        symptoms: 'EMERGENCY'
      });
    } else {
      setStep(2);
    }
  };

  const handleAnalyzeSymptoms = async (text) => {
    setSymptoms(text);
    setIsLoading(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

      const response = await fetch('/api/estimate-service-time', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symptoms: text }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }

      const data = await response.json();
      setAnalysis(data);
      setStep(3);
    } catch (error) {
      console.error('Triage failed:', error);
      // Fallback
      setAnalysis({
        priorityLevel: 'medium',
        recommendedService: 'General Consultation',
        urgency: 'Within 30 mins',
        severity: 'medium',
        estimatedServiceTime: 30
      });
      setStep(3);
    }
    setIsLoading(false);
  };

  const handleConfirmBooking = (hospital) => {
    onComplete({
      serviceType: analysis.recommendedService,
      centerId: hospital.id,
      priority: analysis.priorityLevel === 'high' || user.isSenior, // Priority for high severity or seniors
      priorityType: analysis.priorityLevel === 'high' ? 'high' : (user.isSenior ? 'senior' : 'normal'),
      bookingSource: 'app',
      estimatedServiceTime: analysis.estimatedServiceTime || 30,
      estimatedWait: analysis.estimatedServiceTime || 30,
      aiBaseEstimate: analysis.aiEstimatedTime || 30,
      historicalAverage: analysis.historicalAverage || 30,
      symptoms: symptoms,
      aiPriorityLevel: analysis.priorityLevel,
      severity: analysis.severity || analysis.priorityLevel
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* 1. USER INFO + KYC DISPLAY */}
      <div className="glass-white p-6 rounded-[32px] border border-slate-200 shadow-md flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">
            <User size={24} />
          </div>
          <div>
            <h4 className="font-black text-slate-900">{user?.name}</h4>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{user?.phone}</p>
          </div>
        </div>
        <div className="bg-green-100 text-green-700 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border border-green-200 shadow-sm">
          <ShieldCheck size={14} /> KYC Verified ✅
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="text-center space-y-2">
              <h3 className="text-3xl font-black text-slate-900 tracking-tighter">Emergency or Consultation?</h3>
              <p className="text-slate-500 font-medium italic">Skip the queue for urgent medical needs.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <button 
                id="emergency-button"
                onClick={() => handleModeSelect(true)}
                className="group glass-white border-2 border-rose-100 hover:border-rose-500 p-8 rounded-[40px] transition-all active:scale-95 text-center space-y-4 shadow-xl relative z-10"
              >
                <div className="w-16 h-16 bg-rose-500 text-white rounded-[24px] flex items-center justify-center mx-auto shadow-lg shadow-rose-200 group-hover:scale-110 transition-transform">
                  <HeartPulse size={32} />
                </div>
                <div>
                  <h4 className="text-2xl font-black text-rose-600 uppercase tracking-tighter">Emergency</h4>
                  <p className="text-xs text-rose-400 font-bold uppercase tracking-widest mt-1">Direct Priority Booking</p>
                </div>
              </button>

              <button 
                id="general-button"
                onClick={() => handleModeSelect(false)}
                className="group glass-white border-2 border-primary/20 hover:border-primary p-8 rounded-[40px] transition-all active:scale-95 text-center space-y-4 shadow-xl relative z-10"
              >
                <div className="w-16 h-16 bg-primary text-white rounded-[24px] flex items-center justify-center mx-auto shadow-lg shadow-gold/20 group-hover:scale-110 transition-transform">
                  <Stethoscope size={32} />
                </div>
                <div>
                  <h4 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">General</h4>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">AI Symptom Triage</p>
                </div>
              </button>
            </div>
            
            <button onClick={onCancel} className="w-full text-center text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-primary transition-colors py-4">
              Cancel and Return
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="flex items-center gap-4 mb-8">
              <button onClick={() => setStep(1)} className="p-2 bg-slate-50 rounded-full hover:bg-slate-100 transition-colors">
                <ChevronLeft size={20} />
              </button>
              <h3 className="text-2xl font-black text-slate-900 tracking-tighter">Describe Symptoms</h3>
            </div>
            <SymptomInput onAnalyze={handleAnalyzeSymptoms} isLoading={isLoading} />
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
             <div className="flex items-center gap-4 mb-8">
              <button onClick={() => setStep(2)} className="p-2 bg-slate-50 rounded-full hover:bg-slate-100 transition-colors">
                <ChevronLeft size={20} />
              </button>
              <h3 className="text-2xl font-black text-slate-900 tracking-tighter">AI Recommendations</h3>
            </div>
            <HospitalRecommendation 
              analysis={analysis} 
              hospitals={hospitals} 
              selectedHospitalId={selectedHospitalId}
              onSelect={setSelectedHospitalId}
              onConfirm={handleConfirmBooking}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HealthcareFlow;
