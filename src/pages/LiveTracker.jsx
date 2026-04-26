import React, { useState, useEffect, memo } from 'react';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { Clock, Bell, BellOff, MessageSquare, Mic, Sparkles, ChevronLeft, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import { db } from '../firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';

const LiveTracker = () => {
  const { user, tokens: userTokens, allTokens, cancelToken } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(true);

  // Find active token (could be waiting or serving)
  const activeToken = userTokens?.find(t => t.status === 'waiting' || t.status === 'serving');
  
  const [position, setPosition] = useState(1);
  const [tokenStatus, setTokenStatus] = useState('waiting');
  const [estimatedWaitTime, setEstimatedWaitTime] = useState(0);
  const [servingToken, setServingToken] = useState(null);
  const total = 45; // arbitrary max scale for the progress circle

  const calculateQueue = (allTokensList) => {
      const serving = allTokensList.find(t => t.status === 'serving');
      setServingToken(serving);

      const waitingTokens = allTokensList.filter(t => t.status === 'waiting');
      const myTokenInDb = allTokensList.find(t => t.tokenId === activeToken.tokenId);

      if (myTokenInDb) {
        setTokenStatus(myTokenInDb.status);
        if (myTokenInDb.status === 'serving') {
          setPosition(0);
          setEstimatedWaitTime(0);
        } else if (myTokenInDb.status === 'waiting') {
          // Sort waitingTokens by createdAt to be safe
          const sortedWaiting = [...waitingTokens].sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt));
          const myIndex = sortedWaiting.findIndex(t => t.tokenId === activeToken.tokenId);
          
          if (myIndex !== -1) {
            setPosition(myIndex + 1);
            
            // Sum estimated time of all tokens ahead
            let waitTimeSum = 0;
            for (let i = 0; i < myIndex; i++) {
              waitTimeSum += sortedWaiting[i].estimatedServiceTime || 15;
            }
            
            // Add currently serving token's time
            if (serving) {
                waitTimeSum += serving.estimatedServiceTime || 15;
            }

            setEstimatedWaitTime(waitTimeSum);
          } else {
            setPosition(0);
            setEstimatedWaitTime(0);
          }
        } else {
          setPosition(0);
          setEstimatedWaitTime(0);
        }
      } else {
        // Not found in list
        setTokenStatus('waiting');
        setPosition(1);
        setEstimatedWaitTime(activeToken.estimatedServiceTime || 15);
      }
  };

  useEffect(() => {
    if (!activeToken) return;

    let useFallback = true;
    
    try {
      const q = query(
        collection(db, 'tokens'),
        orderBy('createdAt', 'asc')
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        useFallback = false;
        const dbTokens = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        if (dbTokens.length === 0) {
           // Firestore works but is empty (maybe rules blocked read?), fallback to cross-tab local storage
           calculateQueue(allTokens || []);
        } else {
           calculateQueue(dbTokens);
        }
      }, (err) => {
        console.warn("Firestore error, using local fallback", err);
        if (useFallback) calculateQueue(allTokens || []);
      });

      return () => unsubscribe();
    } catch (err) {
      if (useFallback) calculateQueue(allTokens || []);
    }
  }, [activeToken, allTokens]);

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center">
        <div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Please Sign In</h2>
          <p className="text-slate-500 mb-6">You need to be logged in to view your live tokens.</p>
          <button onClick={() => navigate('/')} className="m3-button m3-button-gold px-8 py-3">Go to Home</button>
        </div>
      </div>
    );
  }

  if (!activeToken) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-outfit">
        <div className="max-w-2xl mx-auto text-center space-y-6 pt-20">
           <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
             <MapPin size={40} />
           </div>
           <h2 className="text-3xl font-black text-slate-900">No Active Tokens</h2>
           <p className="text-slate-500">You don't have any waiting tokens right now.</p>
           <button onClick={() => navigate('/dashboard')} className="m3-button m3-button-gold px-8 py-4 shadow-gold">
             Book a New Token
           </button>

           {tokens?.length > 0 && (
             <div className="mt-16 text-left">
               <h3 className="font-black text-lg text-slate-900 mb-4">Past Tokens</h3>
               <div className="space-y-4">
                 {tokens.filter(t => t.status !== 'waiting').map(t => (
                   <div key={t.tokenId} className="glass-white p-6 rounded-[24px] border border-slate-200 shadow-sm flex justify-between items-center">
                     <div>
                       <h4 className="font-black text-slate-800">{t.serviceType}</h4>
                       <p className="text-xs text-slate-500">{new Date(t.createdAt).toLocaleDateString()}</p>
                     </div>
                     <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-slate-100 text-slate-500">
                       {t.status}
                     </span>
                   </div>
                 ))}
               </div>
             </div>
           )}
        </div>
      </div>
    );
  }

  const progress = ((total - position) / total) * 100;
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="min-h-screen bg-white text-slate-800 p-6 md:p-12 font-outfit overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 max-w-2xl mx-auto">
        <Link to="/dashboard" className="p-3 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors border border-slate-100 shadow-sm">
          <ChevronLeft size={24} className="text-slate-600" />
        </Link>
        <div className="text-center">
          <h1 className="text-2xl font-black text-slate-900 tracking-tighter">Live Status</h1>
          <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Token: {activeToken.tokenId}</p>
        </div>
        <button 
          onClick={() => setNotifications(!notifications)}
          className={`p-3 rounded-full transition-all border shadow-sm ${notifications ? 'bg-primary/10 text-primary border-primary/20' : 'bg-slate-50 text-slate-400 border-slate-100'}`}
        >
          {notifications ? <Bell size={20} /> : <BellOff size={20} />}
        </button>
      </div>

      <div className="max-w-2xl mx-auto space-y-10">
        {activeToken.priorityType === 'emergency' && (
          <div className="bg-rose-100 border border-rose-200 text-rose-800 p-4 rounded-2xl flex items-center justify-center gap-3 font-black shadow-sm animate-pulse">
            <Sparkles size={20} /> Emergency Priority Active
          </div>
        )}

        {/* Progress Ring Section */}
        <div className="relative flex flex-col items-center glass-white p-10 rounded-[40px] border border-slate-100 shadow-xl">
          <div className="relative w-64 h-64">
            {/* Background Circle */}
            <svg className="w-full h-full -rotate-90">
              <circle
                cx="128"
                cy="128"
                r={radius}
                className="stroke-slate-100"
                strokeWidth="16"
                fill="transparent"
              />
              {/* Progress Circle */}
              <motion.circle
                cx="128"
                cy="128"
                r={radius}
                stroke="currentColor"
                strokeWidth="16"
                fill="transparent"
                className={activeToken.priorityType === 'emergency' ? 'text-rose-500' : 'text-primary'}
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1, ease: "easeOut" }}
                strokeLinecap="round"
              />
            </svg>

            {/* Inner Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
               <span className="text-[10px] uppercase tracking-widest text-slate-400 font-black">
                 {tokenStatus !== 'waiting' ? "Status" : "Your Position"}
               </span>
               <span className="text-7xl font-black text-slate-900">
                 {tokenStatus === 'serving' ? "IN" : (tokenStatus === 'done' ? "DONE" : position)}
               </span>
               <div className="flex items-center gap-1 mt-2 bg-green-50 px-3 py-1 rounded-full border border-green-100">
                 <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                 <span className="text-[10px] font-black text-green-600 uppercase tracking-widest">Live</span>
               </div>
            </div>
          </div>

          <div className="mt-8 text-center space-y-2">
            <h2 className="text-4xl font-black text-slate-900">~{estimatedWaitTime} Minutes</h2>
            <p className="text-slate-500 flex items-center justify-center gap-2 font-medium">
              <Clock size={18} className="text-secondary" /> Estimated Wait Time
            </p>
            <div className="pt-2">
               <span className="text-[9px] bg-primary/5 px-4 py-1.5 rounded-full text-primary font-black uppercase tracking-widest border border-primary/20">
                 Based on current queue & case severity
               </span>
            </div>
          </div>
        </div>

        {/* AI Breakdown UI */}
        <div className="glass-white p-6 rounded-[32px] border border-slate-100 shadow-md">
           <div className="flex items-center gap-2 mb-4">
              <Sparkles className="text-secondary" size={20} />
              <h3 className="font-black text-slate-800 text-lg">AI Wait Time Breakdown</h3>
           </div>
           <div className="grid grid-cols-3 gap-4 text-center">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                 <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-1">Base AI Estimate</p>
                 <p className="text-2xl font-black text-slate-700">{activeToken.aiBaseEstimate || activeToken.estimatedWait || 30}m</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                 <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-1">Historical Data</p>
                 <p className="text-2xl font-black text-slate-700">{activeToken.historicalAverage || activeToken.estimatedWait || 30}m</p>
              </div>
              <div className="bg-primary/5 p-4 rounded-2xl border border-primary/20">
                 <p className="text-[10px] uppercase font-black text-primary tracking-widest mb-1">Final Per Patient</p>
                 <p className="text-2xl font-black text-primary">{activeToken.estimatedServiceTime || activeToken.estimatedWait || 30}m</p>
              </div>
           </div>
           <p className="text-xs text-slate-500 font-medium mt-4 text-center">
             Your total wait time is calculated by adding the individual AI-predicted times of everyone currently ahead of you in the queue.
           </p>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-6">
          <div className="glass-white p-8 rounded-[32px] border border-slate-100 text-center shadow-lg hover:border-primary/20 transition-colors">
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-2">Serving Now</p>
            <p className="text-5xl font-black text-slate-900">#{servingToken ? (position > 0 ? position - 1 : position) : Math.max(1, 45 - position)}</p>
            <div className="mt-4 inline-block px-3 py-1 bg-secondary/10 rounded-lg text-[10px] text-secondary font-black uppercase tracking-widest">
              Counter 03
            </div>
          </div>
          <div className="glass-white p-8 rounded-[32px] border border-slate-100 flex flex-col items-center justify-center shadow-lg hover:border-primary/20 transition-colors">
            <div className="p-2 bg-white rounded-2xl shadow-sm border border-slate-100">
              <QRCodeSVG 
                value={activeToken.tokenId} 
                size={80} 
                fgColor="#0f172a" 
                bgColor="#ffffff" 
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-4 uppercase tracking-widest font-black">Scan at Counter</p>
          </div>
        </div>
        <div className="mt-8 text-center">
           <button onClick={() => cancelToken(activeToken.tokenId)} className="text-sm font-bold text-rose-500 hover:text-rose-600 transition-colors uppercase tracking-widest">
             Cancel My Token
           </button>
        </div>
      </div>
    </div>
  );
};

export default memo(LiveTracker);
