import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Award, Heart, Sparkles, TrendingUp, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { ImpactScoreCard } from '../../components/donor/ImpactScoreCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const DonorImpactPage = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalMoney: 0, totalItems: 0, count: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [moneyRes, itemRes] = await Promise.all([
          api.get('/payments/history'),
          api.get('/items?mine=true'),
        ]);

        const money = (moneyRes.data?.data || [])
          .filter((d) => d.paymentStatus === 'successful')
          .reduce((acc, c) => acc + c.amount, 0);

        const items = (itemRes.data?.data || []).reduce((acc, c) => acc + (c.quantity || 1), 0);
        setStats({ totalMoney: money, totalItems: items, count: (moneyRes.data?.data || []).length });
      } catch (err) {
        console.error('Impact stats error', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <LoadingSpinner message="Calculating your humanitarian footprint..." />
      </div>
    );
  }

  const milestones = [
    { title: 'First Step to Change', desc: 'Made your initial verified contribution on ServeX', achieved: true },
    { title: 'Community Pillar', desc: 'Supported 3 or more verified charitable campaigns', achieved: stats.count >= 3 },
    { title: 'Sustained Humanitarian', desc: 'Contributed more than ₹20,000 in life-saving funds', achieved: stats.totalMoney >= 20000 },
    { title: 'Zero Waste Champion', desc: 'Rehomed 50+ useful physical goods with shelters', achieved: stats.totalItems >= 50 },
  ];

  return (
    <div className="min-h-screen bg-[#F4F7FB] py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#071524] via-[#0B1F33] to-[#07549A] text-white p-7 sm:p-8 border border-white/10 shadow-xl sx-fade-up">
          <div className="absolute inset-0 sx-hero-grid opacity-45 pointer-events-none" />
          <div className="absolute -top-20 right-0 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none sx-float-slow" />
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-300 uppercase tracking-widest bg-emerald-500/15 border border-emerald-400/35 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              Impact Verification
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mt-3 mb-2">
              Your Personal Impact <span className="sx-gradient-text-dark">Roadmap</span>
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              Transparent accountability for every rupee donated and physical item rehomed with verified NGOs.
            </p>
          </div>
        </div>

        <ImpactScoreCard
          totalMoney={stats.totalMoney}
          totalItems={stats.totalItems}
          completedClaims={stats.count}
        />

        {/* Milestones Roadmap */}
        <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/90 shadow-sm sx-fade-up sx-delay-2">
          <h3 className="text-lg font-black text-[#0B1F33] mb-6 flex items-center gap-2">
            <Award className="w-5 h-5 text-[#059669]" />
            Philanthropic Milestones
          </h3>

          <div className="space-y-3.5">
            {milestones.map((m, idx) => (
              <div
                key={idx}
                className={`p-5 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                  m.achieved
                    ? 'bg-emerald-50/60 border-emerald-200 hover:shadow-sm'
                    : 'bg-slate-50 border-slate-200/70 opacity-75'
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center font-extrabold text-sm ${
                      m.achieved
                        ? 'bg-gradient-to-br from-[#059669] to-[#0D9488] text-white shadow-sm'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {m.achieved ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-sm text-[#0B1F33]">{m.title}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{m.desc}</p>
                  </div>
                </div>

                <span
                  className={`shrink-0 text-[11px] font-extrabold px-3 py-1 rounded-full ${
                    m.achieved
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-slate-200/80 text-slate-600'
                  }`}
                >
                  {m.achieved ? 'Achieved' : 'In Progress'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
