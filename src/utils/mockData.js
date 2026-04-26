export const centers = [
  {
    id: 'blr-hosp-1',
    name: 'Victoria Hospital',
    address: 'Kalasipalayam, Bengaluru, Karnataka 560002',
    lat: 12.9641,
    lng: 77.5750,
    queueSize: 42,
    hours: '09:00 AM - 05:00 PM',
    serviceType: 'Health, OPD, Consultation, Emergency'
  },
  {
    id: 'blr-hosp-2',
    name: 'St. Johns Medical College',
    address: 'Sarjapur Road, Bengaluru 560034',
    lat: 12.9340,
    lng: 77.6120,
    queueSize: 15,
    hours: '24 Hours',
    serviceType: 'Health, Speciality, Emergency'
  },
  {
    id: 'blr-hosp-3',
    name: 'Manipal Hospital',
    address: 'Old Airport Road, Bengaluru 560017',
    lat: 12.9592,
    lng: 77.6444,
    queueSize: 8,
    hours: '24 Hours',
    serviceType: 'Health, Multispeciality, Emergency'
  },
  {
    id: 'blr-bbmp-1',
    name: 'BBMP Head Office',
    address: 'Hudson Circle, Bengaluru, Karnataka 560001',
    lat: 12.9678,
    lng: 77.5878,
    queueSize: 12,
    hours: '10:00 AM - 05:30 PM',
    serviceType: 'Property Tax, Trade License'
  },
  {
    id: 'blr-one-1',
    name: 'Cauvery Bhavan (Bangalore One)',
    address: 'KG Road, Bengaluru, Karnataka 560009',
    lat: 12.9745,
    lng: 77.5830,
    queueSize: 85,
    hours: '08:00 AM - 08:00 PM',
    serviceType: 'Utility Bills, Passports, Aadhaar'
  },
  {
    id: 'blr-sunk-1',
    name: 'Sunkadakatte Bangalore One',
    address: 'Magadi Main Rd, Sunkadakatte, Bengaluru, Karnataka 560091',
    lat: 12.9865,
    lng: 77.5090,
    queueSize: 28,
    hours: '08:00 AM - 07:00 PM',
    serviceType: 'Aadhaar, Voter ID, Certificates'
  },
  {
    id: 'blr-hosp-4',
    name: 'Apollo Hospital',
    address: 'Bannerghatta Road, Bengaluru 560076',
    lat: 12.8959,
    lng: 77.5986,
    queueSize: 18,
    hours: '24 Hours',
    serviceType: 'Health, Multispeciality, Cardiology'
  },
  {
    id: 'blr-rjn-1',
    name: 'Rajajinagar Mini Vidhana Soudha',
    address: '2nd Block, Rajajinagar, Bengaluru 560010',
    lat: 12.9900,
    lng: 77.5533,
    queueSize: 56,
    hours: '10:00 AM - 05:00 PM',
    serviceType: 'Caste/Income Certificates, Land Records'
  }
];

export const getQueueStatus = (queueSize) => {
  if (queueSize > 30) return { label: 'Full Queue', color: 'text-slate-900', bg: 'bg-slate-100', dot: 'bg-slate-900', icon: '⚫' };
  if (queueSize > 20) return { label: 'High Crowd', color: 'text-rose-600', bg: 'bg-rose-50', dot: 'bg-rose-500', icon: '🔴' };
  if (queueSize > 10) return { label: 'Medium Crowd', color: 'text-amber-600', bg: 'bg-amber-50', dot: 'bg-amber-500', icon: '🟡' };
  return { label: 'Low Crowd', color: 'text-green-600', bg: 'bg-green-50', dot: 'bg-green-500', icon: '🟢' };
};

export const getQueueColor = (size) => {
  if (size < 20) return '#4CAF50'; // Green
  if (size < 50) return '#FF9800'; // Orange
  return '#F44336'; // Red
};

// Simulation helper for "Real-time" feel
export const simulateLiveTraffic = (currentCenters) => {
  return currentCenters.map(c => ({
    ...c,
    queueSize: Math.max(0, c.queueSize + Math.floor(Math.random() * 5) - 2)
  }));
};
