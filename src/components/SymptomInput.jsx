import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Loader2, MessageSquare } from 'lucide-react';

const SymptomInput = ({ onAnalyze, isLoading }) => {
  const [symptoms, setSymptoms] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (symptoms.trim().length < 5) return;
    onAnalyze(symptoms);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="bg-primary/5 border border-primary/20 p-6 rounded-[24px] flex items-start gap-4">
        <div className="p-3 bg-white rounded-xl shadow-sm text-primary">
          <MessageSquare size={24} />
        </div>
        <div>
          <h3 className="font-black text-slate-900">AI Triage Assistant</h3>
          <p className="text-sm text-slate-500 font-medium">Describe how you're feeling. Our AI will determine the urgency and best service for you.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <textarea
            value={symptoms}
            onChange={(e) => {
              console.log('[SymptomInput] Text changed:', e.target.value.length);
              setSymptoms(e.target.value);
            }}
            placeholder="e.g. I have a high fever for 2 days and a slight cough..."
            className="w-full bg-white border border-slate-200 rounded-[24px] p-6 min-h-[150px] outline-none focus:border-primary font-medium text-slate-700 shadow-sm resize-none transition-colors"
          />
          <div className="absolute bottom-4 right-4 text-[10px] font-black text-slate-300 uppercase tracking-widest">
            Min 5 characters
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading || symptoms.trim().length < 5}
          className="w-full m3-button m3-button-gold py-5 justify-center shadow-gold font-black text-lg disabled:opacity-50 disabled:scale-100"
        >
          {isLoading ? (
            <><Loader2 className="animate-spin mr-2" size={20} /> AI Analyzing...</>
          ) : (
            <><Sparkles className="mr-2" size={20} /> Analyze Symptoms</>
          )}
        </button>
      </form>
    </motion.div>
  );
};

export default SymptomInput;
