import React from 'react';

export const LoadingSpinner = ({ size = 'md', message = 'Loading...' }) => {
  const sizes = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-11 h-11 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 space-y-3">
      <div
        className={`${sizes[size] || sizes.md} border-[#07549A]/20 border-t-[#059669] rounded-full animate-spin`}
        role="status"
        aria-label={message}
      />
      {message && <p className="text-xs font-semibold text-slate-500">{message}</p>}
    </div>
  );
};
