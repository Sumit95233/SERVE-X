import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Target,
  Award,
  Heart,
  Users,
  Globe2,
  ArrowRight,
  Lock,
  CheckCircle2,
  Building2,
} from 'lucide-react';

export const AboutPage = () => {
  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      {/* Executive Midnight Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071524] via-[#0B1F33] to-[#07549A] text-white py-20 sm:py-24">
        <div className="absolute inset-0 sx-hero-grid opacity-50 pointer-events-none" />
        <div className="absolute -top-24 right-0 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none sx-float-slow" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 sx-fade-up">
          <span className="inline-flex items-center gap-2 text-[11px] font-extrabold text-emerald-300 uppercase tracking-widest bg-emerald-500/15 border border-emerald-400/35 px-4 py-1.5 rounded-full">
            <Heart className="w-3.5 h-3.5 fill-emerald-300" />
            Our Mission &amp; Story
          </span>
          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight mt-5 mb-5">
            Bridging the Gap for{' '}
            <span className="sx-gradient-text-dark">Global Good.</span>
          </h1>
          <p className="text-sm sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            ServeX was built to eliminate friction and mistrust from charitable giving — connecting compassionate donors directly with DARPAN-verified grassroots NGOs across India.
          </p>
        </div>
      </section>

      {/* Core Pillars Bento */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20 pb-20 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="sx-card sx-card-emerald rounded-3xl p-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#059669] to-[#0D9488] text-white flex items-center justify-center mb-5 shadow-lg shadow-emerald-950/15">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="font-black text-lg text-[#0B1F33] mb-2">100% Verified Partners</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Every NGO registered on ServeX passes document audits, NITI Aayog DARPAN validation, and Section 12A/80G verification before accessing donor support.
            </p>
          </div>

          <div className="sx-card rounded-3xl p-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#07549A] to-[#0B1F33] text-white flex items-center justify-center mb-5 shadow-lg shadow-blue-950/15">
              <Target className="w-7 h-7" />
            </div>
            <h3 className="font-black text-lg text-[#0B1F33] mb-2">Zero-Waste Rehoming</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Our physical item pipeline connects surplus urban clothes, books, devices, and essentials straight to nearby verified shelters with address-masking privacy.
            </p>
          </div>

          <div className="sx-card sx-card-emerald rounded-3xl p-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0F766E] to-[#07549A] text-white flex items-center justify-center mb-5 shadow-lg shadow-teal-950/15">
              <Award className="w-7 h-7" />
            </div>
            <h3 className="font-black text-lg text-[#0B1F33] mb-2">Complete Fiscal Traceability</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Bank-grade Razorpay checkout paired with SHA-256 signed Section 80G tax exemption PDF receipts delivered directly to your inbox.
            </p>
          </div>
        </div>

        {/* Trust Architecture Highlight */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <span className="text-[11px] font-extrabold text-[#07549A] uppercase tracking-widest bg-sky-50 border border-sky-200 px-3 py-1 rounded-full">
              Built on Accountability
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B1F33] tracking-tight">
              Why Donors &amp; NGOs Trust ServeX
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We engineered ServeX with enterprise-grade privacy, strict role isolation between donors and NGOs, and automated compliance records so every act of kindness is verifiable.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/campaigns"
                className="sx-shimmer-btn inline-flex items-center gap-2 px-5 py-3 bg-[#07549A] hover:bg-[#0B1F33] text-white font-bold text-xs rounded-xl shadow-sm transition"
              >
                <span>Explore Campaigns</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[#0B1F33] font-bold text-xs rounded-xl transition"
              >
                <span>Partner With Us</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { icon: Lock, title: 'Address Shielding', desc: 'Concealed until donor approves pickup.' },
              { icon: Building2, title: 'DARPAN Audited', desc: 'Registered NGOs vetted manually.' },
              { icon: Users, title: 'Strict Role Access', desc: 'Isolated donor, NGO & admin workspaces.' },
              { icon: Globe2, title: 'Pan-India Reach', desc: 'Connecting cities & rural communities.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/70 space-y-2">
                  <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-[#059669] flex items-center justify-center shadow-2xs">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h4 className="text-sm font-extrabold text-[#0B1F33]">{item.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Legal Strip */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 font-semibold">
          <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#059669]" /> Zero Data Selling Pledge</span>
          <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#059669]" /> Anti-Resale Humanitarian Charter</span>
          <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#059669]" /> IT Act 2000 &amp; DPDP Compliant</span>
        </div>
      </section>
    </div>
  );
};
