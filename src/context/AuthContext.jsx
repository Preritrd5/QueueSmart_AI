import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, updateDoc, doc, onSnapshot, query, where, getDocs, setDoc } from 'firebase/firestore';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// Changed storage keys to force a fresh slate for all users
const DB_KEY = 'qs_users_db_v2';
const USER_KEY = 'qs_user_v2';
const TOKENS_KEY = 'qs_tokens_v2';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load from local storage on mount and sync across tabs
  useEffect(() => {
    const loadData = () => {
      const savedUser = localStorage.getItem(USER_KEY);
      const savedTokens = localStorage.getItem(TOKENS_KEY);
      if (savedUser) setUser(JSON.parse(savedUser));
      if (savedTokens) setTokens(JSON.parse(savedTokens));
    };
    
    loadData();
    setLoading(false);

    const handleStorage = (e) => {
      if (e.key === TOKENS_KEY && e.newValue) {
        setTokens(JSON.parse(e.newValue));
      }
      if (e.key === USER_KEY && e.newValue) {
        setUser(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Helper to manage users DB
  const getUsersDB = () => JSON.parse(localStorage.getItem(DB_KEY) || '[]');
  
  const saveUserToDB = (userData) => {
    const db = getUsersDB();
    const index = db.findIndex(u => u.email === userData.email);
    if (index >= 0) db[index] = userData;
    else db.push(userData);
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  };

  const login = async (email) => {
    try {
      const q = query(collection(db, "users"), where("email", "==", email));
      const querySnapshot = await getDocs(q);
      
      let userData;
      if (!querySnapshot.empty) {
        userData = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
      } else {
        // Create new user in Firestore
        const userId = `USR-${Math.floor(Math.random() * 10000)}`;
        userData = {
          userId,
          email,
          name: email.split('@')[0], 
          phone: "Not provided",
          age: 0,
          isSenior: false,
          digiLockerLinked: false,
          isNew: true,
          createdAt: new Date().toISOString()
        };
        const docRef = await addDoc(collection(db, "users"), userData);
        userData.id = docRef.id;
      }
      
      setUser(userData);
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
      return userData;
    } catch (error) {
      console.error("Firestore Login Error:", error);
      // Fallback to local storage logic if Firestore fails (e.g. no config)
      const db_local = getUsersDB();
      let existingUser = db_local.find(u => u.email === email);
      if (!existingUser) {
          existingUser = { userId: `USR-LOCAL`, email, name: email.split('@')[0], isNew: true };
      }
      setUser(existingUser);
      localStorage.setItem(USER_KEY, JSON.stringify(existingUser));
      return existingUser;
    }
  };

  const signup = async (email, name) => {
    const db = getUsersDB();
    const existing = db.find(u => u.email === email);
    if (existing) return login(email); 

    const newUser = {
      userId: `USR-${Math.floor(Math.random() * 10000)}`,
      email,
      name,
      phone: '',
      age: 0,
      isSenior: false,
      digiLockerLinked: false,
      isNew: true, 
      createdAt: new Date().toISOString()
    };
    
    saveUserToDB(newUser);
    setUser(newUser);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    return newUser;
  };

  const updateProfile = async (profileData) => {
    const updatedUser = { ...user, ...profileData, isNew: false };
    setUser(updatedUser);
    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));

    try {
      if (user.id) {
        await updateDoc(doc(db, "users", user.id), profileData);
      }
    } catch (e) {
      console.warn("Firestore Update Failed (using local only):", e);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(USER_KEY);
    // Keep tokens in storage so history persists, but it will be filtered for the next logged-in user
  };

  const bookToken = async (tokenData) => {
    const { centerId, symptoms, estimatedServiceTime, priorityLevel } = tokenData;
    
    let aiEstimation = { 
      estimatedServiceTime: estimatedServiceTime || 30, 
      priorityLevel: priorityLevel || 'medium' 
    };
    
    // 1. Fetch AI Estimation only if not provided
    if (!estimatedServiceTime) {
      try {
        const response = await fetch('http://localhost:3001/api/estimate-service-time', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ symptoms: symptoms || "General checkup" })
        });
        if (response.ok) {
          aiEstimation = await response.json();
        }
      } catch (e) {
        console.warn("AI Estimation failed, using defaults:", e);
      }
    }

    // 2. Fetch current queue for this center to calculate position and wait time
    let position = 1;
    let waitTime = 0;
    
    try {
      const q = query(
        collection(db, "tokens"), 
        where("centerId", "==", centerId),
        where("status", "==", "waiting")
      );
      const snapshot = await getDocs(q);
      const activeTokens = snapshot.docs.map(doc => doc.data());
      
      position = activeTokens.length + 1;
      // Wait time is sum of estimatedServiceTime of all users ahead
      waitTime = activeTokens.reduce((sum, t) => sum + (t.estimatedServiceTime || 30), 0);
    } catch (e) {
      console.warn("Could not fetch queue state, using defaults:", e);
    }

    const newToken = {
      tokenId: `TKN-${Math.floor(Math.random() * 10000)}`,
      userId: user?.userId,
      userName: user?.name,
      userAge: user?.age,
      status: 'waiting',
      createdAt: new Date().toISOString(),
      position,
      waitTime,
      estimatedServiceTime: aiEstimation.estimatedServiceTime,
      priorityLevel: aiEstimation.priorityLevel,
      ...tokenData
    };

    // Strip undefined values to prevent Firestore rejection
    const sanitizedToken = Object.fromEntries(
      Object.entries(newToken).filter(([_, v]) => v !== undefined)
    );

    // Update local state for immediate feedback
    const updatedTokens = [sanitizedToken, ...tokens];
    setTokens(updatedTokens);
    localStorage.setItem(TOKENS_KEY, JSON.stringify(updatedTokens));

    try {
      const docRef = await addDoc(collection(db, "tokens"), sanitizedToken);
      sanitizedToken.id = docRef.id;
    } catch (e) {
      console.warn("Firestore Booking Failed (saved locally):", e);
    }
    
    return sanitizedToken;
  };

  const cancelToken = async (tokenId) => {
    // Update locally
    const updatedTokens = tokens.map(t => 
      t.tokenId === tokenId ? { ...t, status: 'cancelled' } : t
    );
    setTokens(updatedTokens);
    localStorage.setItem(TOKENS_KEY, JSON.stringify(updatedTokens));

    // Try update Firestore if id exists
    const targetToken = tokens.find(t => t.tokenId === tokenId);
    if (targetToken && targetToken.id) {
      try {
        await updateDoc(doc(db, "tokens", targetToken.id), { status: 'cancelled' });
      } catch (e) {
        console.warn("Firestore Cancel Failed:", e);
      }
    } else {
      // If no id, find it by query
      try {
        const q = query(collection(db, "tokens"), where("tokenId", "==", tokenId));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          await updateDoc(doc(db, "tokens", snapshot.docs[0].id), { status: 'cancelled' });
        }
      } catch (e) {
        console.warn("Firestore Cancel Query Failed:", e);
      }
    }
  };

  // Filter tokens on render based on the current user
  const userTokens = tokens.filter(t => t.userId === user?.userId);

  return (
    <AuthContext.Provider value={{ 
      user, 
      tokens: userTokens,
      allTokens: tokens,
      loading,
      login, 
      signup, 
      updateProfile, 
      logout, 
      bookToken,
      cancelToken
    }}>
      {children}
    </AuthContext.Provider>
  );
};
