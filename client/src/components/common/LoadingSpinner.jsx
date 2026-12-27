import React from 'react';
import { Heart } from 'lucide-react';

export const LoadingSpinner = ({ size = 'md', message = 'Loading...' }) => {
  const sizes = {
    sm: { box: 'w-8 h-8 rounded-xl', icon: 'w-4 h-4', ring: 'w-10 h-10' },
    md: { box: 'w-11 h-11 rounded-2xl', icon: 'w-5 h-5', ring: 'w-14 h-14' },
    lg: { box: 'w-14 h-14 rounded-2xl', icon: 'w-6 h-6', ring: 'w-18 h-18' },
  };
  const cfg = sizes[size] || sizes.md;

  return (
    <div className="flex flex-col items-center justify-center p-6 space-y-3.5 sx-fade-up">
      <div className="relative flex items-center justify-center">
        <div className={`${cfg.ring} rounded-full border-2 border-[#07549A]/15 border-t-[#059669] border-r-[#07549A] animate-spin`} />
        <div className={`absolute ${cfg.box} bg-gradient-to-br from-[#0B1F33] to-[#07549A] flex items-center justify-center shadow-md`}>
          <Heart className={`${cfg.icon} text-emerald-400 fill-emerald-400 animate-pulse`} />
        </div>
      </div>
      {message && (
        <p className="text-xs font-bold text-[#475569] tracking-wide">{message}</p>
      )}
    </div>
  );
};
