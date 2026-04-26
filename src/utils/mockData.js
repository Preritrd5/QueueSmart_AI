// -----------------------------
// 🔧 SERVICE DEFINITIONS
// -----------------------------

export const SERVICES = {
  hospital: [
    "OPD Consultation",
    "Emergency",
    "Cardiology",
    "General Checkup",
    "Fever Treatment",
    "Respiratory Issues",
    "Blood Test",
    "X-Ray / Scan",
    "Vaccination"
  ],

  bank: [
    "Account Opening",
    "Cash Deposit",
    "Cash Withdrawal",
    "Loan Inquiry",
    "KYC Update",
    "Passbook Update",
    "ATM Card Issue",
    "Net Banking Issue"
  ],

  government: [
    "Aadhaar Update",
    "Passport Service",
    "Voter ID",
    "Property Tax",
    "Trade License",
    "Birth Certificate",
    "Income Certificate",
    "Land Records"
  ],

  transport: [
    "Ticket Booking",
    "Reservation Issue",
    "Refund Request",
    "Platform Inquiry",
    "Seat Availability",
    "Tatkal Booking"
  ],

  utility: [
    "Electricity Bill",
    "Water Bill",
    "Gas Connection",
    "Broadband Issue",
    "Mobile Recharge",
    "Complaint Registration"
  ]
};

// -----------------------------
// 👥 SAMPLE USERS
// -----------------------------

const USERS = [
  "Ravi", "Suresh", "Anita", "Kiran", "Meena",
  "Arjun", "Sneha", "Rohit", "Divya", "Lakshmi",
  "Manoj", "Pooja", "Vikram", "Nisha", "Ajay"
];

// -----------------------------
// 🧠 SERVICE TIME BASE (AI-LIKE MOCK)
// -----------------------------

const SERVICE_TIME_MAP = {
  // Hospital
  "Emergency": { time: 50, priority: "high" },
  "Cardiology": { time: 45, priority: "high" },
  "Fever Treatment": { time: 25, priority: "medium" },
  "General Checkup": { time: 15, priority: "low" },

  // Bank
  "Account Opening": { time: 35, priority: "medium" },
  "Cash Deposit": { time: 10, priority: "low" },
  "Loan Inquiry": { time: 40, priority: "high" },

  // Govt
  "Passport Service": { time: 30, priority: "high" },
  "Aadhaar Update": { time: 20, priority: "medium" },

  // Transport
  "Reservation Issue": { time: 20, priority: "medium" },
  "Ticket Booking": { time: 10, priority: "low" },

  // Utility
  "Gas Connection": { time: 25, priority: "medium" },
  "Electricity Bill": { time: 10, priority: "low" }
};

// -----------------------------
// 🎲 HELPERS
// -----------------------------

const random = (arr) => arr[Math.floor(Math.random() * arr.length)];

const getServiceMeta = (service) => {
  return SERVICE_TIME_MAP[service] || { time: 15, priority: "low" };
};

// -----------------------------
// 👥 GENERATE QUEUE
// -----------------------------

export const generateQueue = (sector, count = 20) => {
  const services = SERVICES[sector];

  return Array.from({ length: count }, (_, i) => {
    const service = random(services);
    const meta = getServiceMeta(service);

    return {
      tokenId: `${sector.toUpperCase().slice(0,3)}-${Math.floor(Math.random() * 9000) + 1000}`,
      userName: random(USERS),
      serviceType: service,
      estimatedServiceTime: meta.time,
      aiPriorityLevel: meta.priority,
      status: "waiting",
      createdAt: new Date(Date.now() - (count - i) * 300000).toISOString() // Spaced out creation times
    };
  });
};

// -----------------------------
// 🏢 CENTERS DATA
// -----------------------------

export const centers = [
  {
    id: "blr-hosp-1",
    sector: "hospital",
    name: "Victoria Hospital",
    address: "Kalasipalayam, Bengaluru",
    lat: 12.9641,
    lng: 77.5750,
    hours: "09:00 AM - 05:00 PM",
    serviceTypes: SERVICES.hospital,
    queue: generateQueue("hospital", 40),
    get queueSize() { return this.queue.length; }
  },

  {
    id: "blr-bank-1",
    sector: "bank",
    name: "SBI MG Road",
    address: "MG Road, Bengaluru",
    lat: 12.9750,
    lng: 77.6050,
    hours: "10:00 AM - 04:00 PM",
    serviceTypes: SERVICES.bank,
    queue: generateQueue("bank", 30),
    get queueSize() { return this.queue.length; }
  },

  {
    id: "blr-gov-1",
    sector: "government",
    name: "Cauvery Bhavan",
    address: "KG Road, Bengaluru",
    lat: 12.9745,
    lng: 77.5830,
    hours: "08:00 AM - 08:00 PM",
    serviceTypes: SERVICES.government,
    queue: generateQueue("government", 45),
    get queueSize() { return this.queue.length; }
  },

  {
    id: "blr-trans-1",
    sector: "transport",
    name: "Majestic Railway Station",
    address: "Majestic, Bengaluru",
    lat: 12.9767,
    lng: 77.5713,
    hours: "24 Hours",
    serviceTypes: SERVICES.transport,
    queue: generateQueue("transport", 35),
    get queueSize() { return this.queue.length; }
  },

  {
    id: "blr-util-1",
    sector: "utility",
    name: "BESCOM Office",
    address: "Indiranagar, Bengaluru",
    lat: 12.9716,
    lng: 77.6412,
    hours: "09:00 AM - 06:00 PM",
    serviceTypes: SERVICES.utility,
    queue: generateQueue("utility", 25),
    get queueSize() { return this.queue.length; }
  }
];

// -----------------------------
// ⏱️ WAIT TIME CALCULATION
// -----------------------------

export const calculateWaitTime = (queue, index) => {
  return queue
    .slice(0, index)
    .reduce((sum, user) => sum + user.estimatedServiceTime, 0);
};

// -----------------------------
// 🚦 QUEUE STATUS
// -----------------------------

export const getQueueStatus = (input) => {
  const size = Array.isArray(input) ? input.length : input;

  if (size > 30) return { label: 'Full Queue', color: 'text-slate-900', bg: 'bg-slate-100', dot: 'bg-slate-900', icon: '⚫', border: 'border-slate-200' };
  if (size > 20) return { label: 'High Crowd', color: 'text-rose-600', bg: 'bg-rose-50', dot: 'bg-rose-500', icon: '🔴', border: 'border-rose-200' };
  if (size > 10) return { label: 'Medium Crowd', color: 'text-amber-600', bg: 'bg-amber-50', dot: 'bg-amber-500', icon: '🟡', border: 'border-amber-200' };
  return { label: 'Low Crowd', color: 'text-green-600', bg: 'bg-green-50', dot: 'bg-green-500', icon: '🟢', border: 'border-green-200' };
};