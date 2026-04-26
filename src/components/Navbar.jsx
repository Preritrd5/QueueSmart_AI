import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ticket, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="relative w-full z-50 px-6 py-6 flex justify-between items-center lg:px-20 bg-white border-b border-slate-100">
      <Link to="/" className="flex items-center gap-2">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-gold">
          <Ticket className="text-white" size={20} />
        </div>
        <span className="text-2xl font-black text-slate-800 tracking-tighter">
          Queue<span className="text-primary">Smart</span>
        </span>
      </Link>
      <div className="hidden md:flex gap-8 text-xs font-black text-slate-500 uppercase tracking-widest items-center">
        {user && <Link to="/dashboard" className="hover:text-primary transition-colors">Dashboard</Link>}
        {user && <Link to="/profile-setup" className="hover:text-primary transition-colors">Profile & KYC</Link>}
        <Link to="/find-centers" className="hover:text-primary transition-colors">Find Centers</Link>
        <Link to="/smart-planner" className="hover:text-primary transition-colors">Smart Planner</Link>
        <Link to="/staff" className="m3-button m3-button-gold py-2 px-6">Admin</Link>
        {user && (
          <button onClick={logout} className="hover:text-rose-500 transition-colors flex items-center gap-1">
            <LogOut size={14} /> Sign Out
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
