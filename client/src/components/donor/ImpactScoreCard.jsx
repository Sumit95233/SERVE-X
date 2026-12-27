import React from 'react';
import { Sparkles, Award } from 'lucide-react';

export const ImpactScoreCard = ({ totalMoney = 0, totalItems = 0, completedClaims = 0 }) => {
  // Transparent gamified score calculation:
  // 1 point per ₹100 donated + 25 points per item donated + 50 points per completed pickup
  const score = Math.max(0, Math.round(totalMoney / 100) + totalItems * 25 + completedClaims * 50);

  const getTier = (pts) => {
    if (pts >= 2500) return { title: 'Legendary Benefactor', next: 2500, isMax: true, tierBadge: 'bg-purple-500/15 text-purple-700 border-purple-300/70' };
    if (pts >= 1000) return { title: 'Platinum Humanitarian', next: 2500, isMax: false, tierBadge: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
    if (pts >= 400) return { title: 'Gold Philanthropist', next: 1000, isMax: false, tierBadge: 'bg-amber-50 text-amber-700 border-amber-200' };
    if (pts >= 100) return { title: 'Silver Change-Maker', next: 400, isMax: false, tierBadge: 'bg-sky-50 text-[#07549A] border-sky-200' };
    return { title: 'Bronze Guardian', next: 100, isMax: false, tierBadge: 'bg-emerald-50 text-[#059669] border-emerald-200' };
  };

  const tier = getTier(score);
  const progressPercent = tier.isMax
    ? 100
    : Math.min(100, Math.max(0, Math.round((score / tier.next) * 100)));

  return (
    <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all sx-fade-up sx-delay-1 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-72 h-40 bg-gradient-to-bl from-emerald-50 via-sky-50/40 to-transparent pointer-events-none" />
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        {/* Left: Score & Tier */}
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2.5">
            <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-2xs">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <span className="text-[11px] font-extrabold text-slate-500 tracking-widest uppercase">
              Personal Impact Score
            </span>
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${tier.tierBadge}`}>
              <Award className="w-3 h-3" />
              {tier.title}
            </span>
          </div>

          <div className="flex items-baseline gap-2.5">
            <span className="text-3xl sm:text-4xl font-black text-[#0B1F33] tracking-tight tabular-nums">
              {score.toLocaleString('en-IN')}
            </span>
            <span className="text-sm font-extrabold text-[#059669]">impact points</span>
          </div>
          <p className="text-xs text-slate-500 mt-1.5 max-w-lg font-medium">
            {score === 0
              ? 'Start contributing to unlock points and rise through ServeX Humanitarian Ranks.'
              : '₹100 = 1 pt  •  1 Physical Item = 25 pts  •  Verified Cause = 50 pts'}
          </p>
        </div>

        {/* Right: Milestone Progress */}
        <div className="w-full md:w-80 bg-[#0B1F33] text-white rounded-2xl p-4 shadow-lg border border-white/10">
          <div className="flex justify-between items-center text-xs font-bold mb-2">
            <span className="text-slate-300">
              {tier.isMax ? 'Milestone Status' : 'Next Rank Milestone'}
            </span>
            <span className="font-extrabold text-emerald-300 tabular-nums font-mono">
              {tier.isMax ? 'MAX TIER' : `${score} / ${tier.next}`}
            </span>
          </div>

          <div className="w-full h-2.5 bg-white/15 rounded-full overflow-hidden">
            <div
              className="h-full sx-progress-fill rounded-full transition-all duration-700"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex justify-between items-center text-[11px] text-slate-300 mt-2 font-medium">
            <span className="font-bold text-emerald-300">{progressPercent}% complete</span>
            <span>
              {tier.isMax ? 'Top rank reached' : `${tier.next - score} pts remaining`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
