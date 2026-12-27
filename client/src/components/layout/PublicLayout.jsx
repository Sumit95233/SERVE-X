import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PublicNavbar } from './PublicNavbar';
import { Footer } from '../common/Footer';

export const PublicLayout = () => {
  const location = useLocation();
  const isLegalPage = location.pathname === '/terms' || location.pathname === '/privacy-policy';

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FB] w-full max-w-full overflow-x-hidden">
      <PublicNavbar />
      <main className="flex-1 w-full max-w-full overflow-x-hidden">
        <Outlet />
      </main>
      {!isLegalPage && <Footer />}
      {isLegalPage && (
        <footer className="py-6 border-t border-slate-200 bg-white/90 backdrop-blur-md text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="font-semibold text-[#0B1F33]">© {new Date().getFullYear()} ServeX Foundation India. All rights reserved.</span>
            <span className="text-[11px] font-medium text-slate-400">Nonprofit Humanitarian Network • 256-Bit TLS Protected</span>
          </div>
        </footer>
      )}
    </div>
  );
};
