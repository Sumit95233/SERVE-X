import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShieldCheck, Mail, Phone, MapPin, Lock, ArrowUpRight, Award } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="relative bg-[#0B1F33] text-white pt-16 pb-10 border-t border-white/10 w-full max-w-full overflow-hidden">
      {/* Subtle architectural grid & ambient glow */}
      <div className="absolute inset-0 sx-hero-grid opacity-35 pointer-events-none" />
      <div className="absolute -top-32 -left-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 right-0 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Top Trust Certification Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-12 pb-10 border-b border-white/10">
          <div className="sx-glass-dark rounded-2xl px-4 py-3 flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-[11px] sm:text-xs font-bold text-slate-100">DARPAN Verified NGOs</span>
          </div>
          <div className="sx-glass-dark rounded-2xl px-4 py-3 flex items-center gap-2.5">
            <Award className="w-4 h-4 text-teal-300 shrink-0" />
            <span className="text-[11px] sm:text-xs font-bold text-slate-100">Section 80G Receipts</span>
          </div>
          <div className="sx-glass-dark rounded-2xl px-4 py-3 flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-sky-300 shrink-0" />
            <span className="text-[11px] sm:text-xs font-bold text-slate-100">256-Bit TLS Encrypted</span>
          </div>
          <div className="sx-glass-dark rounded-2xl px-4 py-3 flex items-center gap-2.5">
            <Heart className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-[11px] sm:text-xs font-bold text-slate-100">Zero Data Selling Pledge</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 pb-12 border-b border-white/10">
          {/* 1. Brand Info */}
          <div className="md:col-span-6 lg:col-span-4 space-y-4">
            <Link to="/" className="flex items-center gap-2.5 group w-fit">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#059669] to-[#047857] flex items-center justify-center shadow-lg shadow-emerald-950/50 ring-1 ring-emerald-400/30 group-hover:scale-105 transition-transform">
                <Heart className="w-5 h-5 text-white fill-white" />
              </div>
              <span className="text-2xl font-black tracking-tight text-white">
                Serve<span className="text-emerald-400">X</span>
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-sm">
              India&apos;s trusted humanitarian platform directly connecting verified NGOs with passionate volunteers and generous donors — zero friction, full transparency.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-[11px] font-bold text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Pan-India Humanitarian Network Active</span>
            </div>
          </div>

          {/* 2. Explore Links */}
          <div className="col-span-6 sm:col-span-3 md:col-span-3 lg:col-span-2">
            <h4 className="text-[11px] font-extrabold text-slate-200 uppercase tracking-widest mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              {[
                { label: 'Home', to: '/home' },
                { label: 'NGO Directory', to: '/ngos' },
                { label: 'NGO Locator Map', to: '/ngo-locator' },
                { label: 'Active Campaigns', to: '/campaigns' },
                { label: 'Leaderboard', to: '/leaderboard' },
                { label: 'Donate Items', to: '/donor/donate-items' },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-1 hover:text-emerald-300 transition-colors group"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Get Involved Links */}
          <div className="col-span-6 sm:col-span-3 md:col-span-3 lg:col-span-2">
            <h4 className="text-[11px] font-extrabold text-slate-200 uppercase tracking-widest mb-4">
              Get Involved
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              {[
                { label: 'Register as Donor', to: '/register' },
                { label: 'Apply as NGO Partner', to: '/register' },
                { label: 'Organization Sign In', to: '/login' },
                { label: 'Impact Roadmap', to: '/donor/impact' },
                { label: 'About ServeX', to: '/about' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-1 hover:text-emerald-300 transition-colors group"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 4. Contact & Support Box */}
          <div className="md:col-span-6 lg:col-span-4 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <h4 className="text-[11px] font-extrabold text-slate-200 uppercase tracking-widest">
                Contact &amp; Support
              </h4>
            </div>

            <div className="space-y-2.5">
              <a
                href="mailto:sumitrajslm2018@gmail.com"
                className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-emerald-400/50 hover:bg-white/[0.08] transition-all group cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Support Email</div>
                  <div className="text-xs font-bold text-white truncate group-hover:text-emerald-300 transition-colors">
                    sumitrajslm2018@gmail.com
                  </div>
                </div>
              </a>

              <a
                href="tel:+919523334322"
                className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-emerald-400/50 hover:bg-white/[0.08] transition-all group cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Direct Helpline</div>
                  <div className="text-xs font-bold text-white truncate group-hover:text-sky-300 transition-colors">
                    +91 95233 34322
                  </div>
                </div>
              </a>

              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.04] border border-white/10">
                <div className="w-9 h-9 rounded-xl bg-teal-500/15 border border-teal-400/30 text-teal-300 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Headquarters</div>
                  <div className="text-xs font-bold text-white truncate">
                    Chandigarh University Gate No. 4, Mohali
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} ServeX Foundation India. All rights reserved.</p>
          <div className="flex items-center gap-6 font-semibold">
            <Link to="/privacy-policy" className="hover:text-emerald-300 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-emerald-300 transition-colors">Terms of Service</Link>
            <Link to="/contact" className="hover:text-emerald-300 transition-colors">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
