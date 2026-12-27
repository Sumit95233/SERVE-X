import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert, LogOut, Building2, User, ArrowRight, Lock } from 'lucide-react';

export const UnauthorizedPage = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'ngo') return '/ngo/dashboard';
    if (user.role === 'admin') return '/admin/dashboard';
    return '/donor/dashboard';
  };

  const getDashboardName = () => {
    if (!user) return 'Sign In';
    if (user.role === 'ngo') return 'NGO Dashboard';
    if (user.role === 'admin') return 'Admin Console';
    return 'Donor Dashboard';
  };

  const attemptedPath = location.state?.attempted || 'this restricted section';
  const roleLabel = user?.role === 'ngo' ? 'an NGO Partner' : user?.role === 'donor' ? 'a Donor' : 'an Administrator';

  const handleSwitchAccount = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-[78vh] flex items-center justify-center px-4 py-16 bg-[#F4F7FB] sx-dot-grid">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl shadow-slate-900/10 border border-slate-200/80 overflow-hidden sx-fade-up">
        {/* Midnight Navy Top Accent Header */}
        <div className="bg-gradient-to-br from-[#0B1F33] to-[#102A43] p-6 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 sx-hero-grid opacity-40 pointer-events-none" />
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-16 h-16 bg-rose-500/20 border border-rose-400/40 text-rose-300 rounded-2xl flex items-center justify-center mb-3 shadow-lg">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-500/20 border border-rose-400/30 text-rose-200 text-[10px] font-extrabold rounded-full uppercase tracking-widest">
              <Lock className="w-3 h-3" />
              Access Restricted
            </span>
            <h1 className="text-2xl font-black text-white mt-3 tracking-tight">
              Strict Role Separation
            </h1>
          </div>
        </div>

        <div className="p-7 text-center">
          <p className="text-sm text-slate-600 leading-relaxed mb-5">
            You are signed in as <strong className="text-[#0B1F33] font-bold">{user?.fullName || 'User'}</strong> ({roleLabel}).
            For data safety, Donor, NGO, and Admin workspaces are strictly isolated.
          </p>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 mb-6 text-left">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-extrabold">Attempted Route</div>
            <div className="text-xs font-mono font-bold text-[#0B1F33] truncate mt-1">
              {attemptedPath}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Link
              to={getDashboardPath()}
              className="sx-shimmer-btn w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#07549A] hover:bg-[#0B1F33] text-white rounded-xl font-extrabold text-sm shadow-sm transition"
            >
              {user?.role === 'ngo' ? <Building2 className="w-4 h-4" /> : <User className="w-4 h-4" />}
              <span>Go to {getDashboardName()}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={handleSwitchAccount}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl font-bold text-xs border border-slate-200 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-slate-500" />
              <span>Sign In to Another Account</span>
            </button>

            <Link
              to="/"
              className="text-xs font-bold text-slate-500 hover:text-[#0B1F33] pt-1 transition-colors"
            >
              Return to Homepage
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
