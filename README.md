# 🚀 QueueSmart AI

**QueueSmart AI** is a state-of-the-art, real-time queue management system designed to eliminate long waiting times and optimize service flow across multiple sectors including Hospitals, Banks, and Government Offices. Leveraging the power of **Gemini AI** and **Firebase**, it provides accurate predictions and a seamless user experience.

---

## ✨ Key Features

- ⏱️ **AI-Powered Predictions**: Uses Google Gemini API to estimate wait times based on historical data and real-time traffic.
- 📡 **Real-Time Live Tracker**: Live updates of queue positions using Firebase Firestore's real-time listeners.
- 🏥 **Multi-Sector Support**: Tailored configurations for different environments like Healthcare, Finance, and Public Services.
- 🗺️ **Find Centers**: Integrated Google Maps to locate the nearest service centers with active queues.
- 📞 **Smart Communication**: Integrated Twilio support for automated call forwarding and SMS notifications.
- 🔐 **Secure Authentication**: Robust user and admin authentication powered by Firebase Auth.
- 📊 **Admin Dashboard**: Comprehensive management panel for service providers to monitor and manage queues.

---

## 🛠️ Tech Stack

- **Frontend**: React.js, Vite, Tailwind CSS / Vanilla CSS
- **Backend**: Node.js, Express.js
- **Database & Real-time**: Firebase Firestore
- **AI/ML**: Google Gemini API
- **Maps**: Google Maps Platform API
- **Communication**: Twilio API

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Firebase Project Setup
- Google Cloud API Key (for Gemini and Maps)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Preritrd5/QueueSmart_AI.git
   cd QueueSmart_AI
   ```

2. **Install Dependencies:**
   ```bash
   # Install frontend dependencies
   npm install

   # Install server dependencies
   cd server
   npm install
   cd ..
   ```

3. **Environment Variables:**
   Create a `.env` file in the root directory and add your credentials:
   ```env
   VITE_FIREBASE_API_KEY=your_key
   VITE_GEMINI_API_KEY=your_key
   VITE_GOOGLE_MAPS_API_KEY=your_key
   ```

4. **Run the Application:**
   ```bash
   # Start the frontend
   npm run dev

   # Start the backend server (in a separate terminal)
   cd server
   node index.js
   ```

---

## 📱 Screenshots & Demos

*(Add screenshots here after generation)*

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📄 License

This project is licensed under the MIT License.
