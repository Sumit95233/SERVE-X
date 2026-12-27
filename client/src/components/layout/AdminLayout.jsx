import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldCheck,
  Building2,
  Flame,
  Users,
  IndianRupee,
  FileText,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
} from 'lucide-react';
import { Footer } from '../common/Footer';

export const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const adminLinks = [
    { label: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'NGO Approvals', path: '/admin/ngos', icon: Building2 },
    { label: 'Campaign Moderation', path: '/admin/campaigns', icon: Flame },
    { label: 'Users', path: '/admin/users', icon: Users },
    { label: 'Donations Audit', path: '/admin/donations', icon: IndianRupee },
    { label: 'Audit Logs', path: '/admin/audit-logs', icon: FileText },
  ];

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent w-full max-w-full overflow-x-hidden">
      <header className="sticky top-0 z-50 bg-[#0B1F33]/95 backdrop-blur-md text-white border-b border-white/10 shadow-lg w-full max-w-full overflow-x-clip">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/admin/dashboard" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#059669] to-[#07549A] flex items-center justify-center shadow-sm ring-1 ring-white/20 group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Serve<span className="text-emerald-400">X</span>
              </span>
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 rounded-full text-[10px] font-extrabold uppercase tracking-widest">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Admin Console
            </span>
          </div>

          <nav className="hidden lg:flex items-center gap-1">
            {adminLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-white/15 text-emerald-300 border border-white/15 shadow-xs'
                        : 'text-slate-300 hover:text-white hover:bg-white/10'
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <div className="text-xs font-bold text-white">{user?.fullName || 'Administrator'}</div>
              <div className="text-[10px] text-emerald-400 uppercase tracking-widest font-bold">Root Admin</div>
            </div>
            <button
              onClick={handleSignOut}
              className="p-2 text-slate-300 hover:text-rose-400 hover:bg-white/10 rounded-xl transition cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-gray-400 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#071524] border-t border-white/10 px-4 py-3 space-y-1 animate-in slide-in-from-top-2 duration-150">
            {adminLinks.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-xl text-sm font-bold ${
                    isActive ? 'bg-white/15 text-emerald-300' : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1 w-full max-w-full overflow-x-hidden">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};
