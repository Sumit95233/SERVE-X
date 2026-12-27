import React from 'react';
import { PackageOpen } from 'lucide-react';

export const EmptyState = ({
  icon: Icon = PackageOpen,
  title = 'No items found',
  description = 'There are currently no records matching your criteria.',
  action,
}) => {
  return (
    <div className="relative overflow-hidden text-center py-14 px-6 bg-white rounded-3xl border border-slate-200/80 my-4 shadow-xs sx-dot-grid sx-fade-up">
      <div className="relative z-10 flex flex-col items-center">
        <div className="w-16 h-16 mb-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-sky-50 text-[#059669] flex items-center justify-center ring-8 ring-emerald-500/5 border border-emerald-200/70 shadow-sm">
          <Icon className="w-7 h-7" />
        </div>
        <h3 className="text-base font-extrabold text-[#0B1F33] mb-1.5 tracking-tight">{title}</h3>
        <p className="text-xs sm:text-sm text-[#64748B] max-w-sm mx-auto mb-6 leading-relaxed">{description}</p>
        {action && <div>{action}</div>}
      </div>
    </div>
  );
};
