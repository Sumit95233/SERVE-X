import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowRight,
  Heart,
  MapPin,
  ShieldCheck,
  Package,
  IndianRupee,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  Clock,
  Building2,
  HeartHandshake,
  LayoutDashboard,
  Utensils,
  Shirt,
  BookOpen,
  HeartPulse,
  Gamepad2,
  Laptop,
  Lock,
  Award,
  Users,
  ArrowUpRight,
  Zap,
} from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';

// Smooth GPU-friendly animated counter for live stats
const AnimatedNumber = ({ value, suffix = '+' }) => {
  const [display, setDisplay] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const target = Math.max(0, Number(value) || 0);
    const start = performance.now();
    const duration = 900;

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value]);

  return (
    <span className="tabular-nums">
      {display.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
};

export const LandingPage = () => {
  const { user, isAuthenticated } = useAuth();
  const [featuredNgos, setFeaturedNgos] = useState([]);
  const [urgentRequirements, setUrgentRequirements] = useState([]);
  const [activeCampaigns, setActiveCampaigns] = useState([]);
  const [platformStats, setPlatformStats] = useState({
    verifiedNgos: 5,
    successfulDonations: 24,
    peopleSupported: 148,
  });
  const [loading, setLoading] = useState(true);
  const [faqOpen, setFaqOpen] = useState(0);

  useEffect(() => {
    const fetchLandingData = async () => {
      try {
        const [ngosRes, reqsRes, campaignsRes, statsRes] = await Promise.all([
          api.get('/ngos?limit=4'),
          api.get('/requirements?limit=4&urgency=urgent'),
          api.get('/campaigns?limit=3'),
          api.get('/stats').catch(() => null),
        ]);

        if (ngosRes.data?.success) {
          setFeaturedNgos(ngosRes.data.data);
          if (ngosRes.data.summary?.totalVerifiedNgos) {
            setPlatformStats((prev) => ({
              ...prev,
              verifiedNgos: ngosRes.data.summary.totalVerifiedNgos,
            }));
          }
        }
        if (reqsRes.data?.success) {
          if (reqsRes.data.data.length < 4) {
            const allReqs = await api.get('/requirements?limit=4');
            setUrgentRequirements(allReqs.data.data || []);
          } else {
            setUrgentRequirements(reqsRes.data.data);
          }
        }
        if (campaignsRes.data?.success) setActiveCampaigns(campaignsRes.data.data);
        if (statsRes?.data?.success && statsRes.data.data) {
          setPlatformStats(statsRes.data.data);
        }
      } catch (err) {
        console.error('Failed to load landing data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLandingData();
  }, []);

  const dashboardPath =
    user?.role === 'ngo'
      ? '/ngo/dashboard'
      : user?.role === 'admin'
      ? '/admin/dashboard'
      : '/donor/dashboard';

  const categories = [
    { name: 'Food', count: '140+ Needs', icon: Utensils, color: 'from-amber-50 to-orange-50 text-amber-600 ring-amber-200/80' },
    { name: 'Clothes', count: '95+ Needs', icon: Shirt, color: 'from-sky-50 to-blue-50 text-[#07549A] ring-sky-200/80' },
    { name: 'Books', count: '60+ Needs', icon: BookOpen, color: 'from-indigo-50 to-violet-50 text-indigo-600 ring-indigo-200/80' },
    { name: 'Medicine', count: '45+ Needs', icon: HeartPulse, color: 'from-rose-50 to-pink-50 text-rose-600 ring-rose-200/80' },
    { name: 'Toys', count: '30+ Needs', icon: Gamepad2, color: 'from-purple-50 to-fuchsia-50 text-purple-600 ring-purple-200/80' },
    { name: 'Electronics', count: '25+ Needs', icon: Laptop, color: 'from-emerald-50 to-teal-50 text-[#059669] ring-emerald-200/80' },
  ];

  const faqs = [
    {
      q: 'How does ServeX verify partner NGOs?',
      a: 'Every organization registered on ServeX undergoes rigorous administrative verification. We validate their official government registration certificate, 12A/80G status, NITI Aayog DARPAN ID, and operational history before awarding the verified badge.',
    },
    {
      q: 'Is my monetary donation eligible for tax deductions?',
      a: 'Yes. All monetary donations made to eligible verified partner NGOs generate an official Section 80G tax exemption receipt PDF with a SHA-256 verification digest that is emailed and available instantly for download.',
    },
    {
      q: 'How does physical item donation pickup work?',
      a: 'When you list physical goods (such as clothes, books, or devices), nearby verified NGOs submit a claim request. Your exact address remains concealed until you approve their request, after which their volunteer team coordinates doorstep pickup.',
    },
    {
      q: 'Can I choose to remain anonymous when donating?',
      a: 'Yes. When contributing to any fundraising campaign, you can toggle the "Donate Anonymously" option. Your identity stays hidden from public leaderboards and supporter lists while still issuing a valid tax receipt to you.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      {/* 1. FLAGSHIP MIDNIGHT-NAVY HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071524] via-[#0B1F33] to-[#07549A] text-white pt-16 pb-20 lg:pt-24 lg:pb-28 border-b border-white/10">
        {/* Architectural Grid + Floating Ambient Glow Orbs */}
        <div className="absolute inset-0 sx-hero-grid opacity-55 pointer-events-none" />
        <div className="absolute -top-28 left-1/4 w-[520px] h-[520px] bg-emerald-500/15 rounded-full blur-3xl pointer-events-none sx-float-slow" />
        <div className="absolute -bottom-32 right-1/6 w-[480px] h-[480px] bg-sky-400/20 rounded-full blur-3xl pointer-events-none sx-float-alt" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Top Live Status Pill */}
          <div className="sx-fade-up inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-extrabold tracking-wide uppercase mb-6 backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span>India&apos;s Verified Humanitarian Network</span>
          </div>

          {/* Authenticated Greeting Pill */}
          {isAuthenticated && user && (
            <div className="sx-fade-up sx-delay-1 flex justify-center mb-4">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                Welcome back, <strong className="text-white">{user.fullName || 'Champion'}</strong>
              </span>
            </div>
          )}

          {/* Hero Headline */}
          <h1 className="sx-fade-up sx-delay-1 text-4xl sm:text-6xl lg:text-[68px] font-black tracking-tight text-white leading-[1.08] mb-6 max-w-4xl mx-auto">
            Bridging the Gap for{' '}
            <span className="sx-gradient-text-dark">Global Good.</span>
          </h1>

          {/* Subtitle */}
          <p className="sx-fade-up sx-delay-2 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed mb-10 font-medium">
            Connect directly with DARPAN-verified NGOs across India. Donate physical essentials or fund urgent causes with instant Section 80G tax receipts and end-to-end transparency.
          </p>

          {/* Primary CTAs */}
          <div className="sx-fade-up sx-delay-2 flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-14">
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  className="sx-shimmer-btn w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-gradient-to-r from-[#059669] to-[#0D9488] hover:from-[#047857] hover:to-[#0F766E] text-white font-extrabold text-sm sm:text-base rounded-2xl shadow-xl shadow-emerald-950/40 hover:-translate-y-0.5 transition-all"
                >
                  <LayoutDashboard className="w-5 h-5" />
                  <span>
                    {user?.role === 'ngo'
                      ? 'Open NGO Portal'
                      : user?.role === 'admin'
                      ? 'Admin Console'
                      : 'Open Donor Dashboard'}
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </Link>

                <Link
                  to={user?.role === 'ngo' ? '/ngo/requirements' : '/campaigns'}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/15 text-white font-bold text-sm sm:text-base rounded-2xl border border-white/20 backdrop-blur-md hover:-translate-y-0.5 transition-all"
                >
                  <HeartHandshake className="w-5 h-5 text-emerald-300" />
                  <span>{user?.role === 'ngo' ? 'Post Requirements' : 'Explore Campaigns'}</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="sx-shimmer-btn w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-gradient-to-r from-[#059669] to-[#0D9488] hover:from-[#047857] hover:to-[#0F766E] text-white font-extrabold text-sm sm:text-base rounded-2xl shadow-xl shadow-emerald-950/40 hover:-translate-y-0.5 transition-all"
                >
                  <span>Start Making Impact</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/ngos"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/15 text-white font-bold text-sm sm:text-base rounded-2xl border border-white/20 backdrop-blur-md hover:-translate-y-0.5 transition-all"
                >
                  <Building2 className="w-5 h-5 text-sky-300" />
                  <span>Explore Verified NGOs</span>
                </Link>
              </>
            )}
          </div>

          {/* Live Database Metrics Glass Deck */}
          <div className="sx-fade-up sx-delay-3 sx-glass-dark rounded-3xl p-6 sm:p-8 max-w-4xl mx-auto shadow-2xl shadow-black/30">
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
              <div className="py-4 sm:py-0 sm:px-6 text-center">
                <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-400/30 text-sky-300 flex items-center justify-center mx-auto mb-3">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="text-3xl sm:text-4xl font-black text-white mb-1">
                  <AnimatedNumber value={platformStats.verifiedNgos} />
                </div>
                <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Verified NGO Partners
                </div>
              </div>

              <div className="py-4 sm:py-0 sm:px-6 text-center">
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 flex items-center justify-center mx-auto mb-3">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div className="text-3xl sm:text-4xl font-black text-emerald-300 mb-1">
                  <AnimatedNumber value={platformStats.successfulDonations} />
                </div>
                <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Verified Donations
                </div>
              </div>

              <div className="py-4 sm:py-0 sm:px-6 text-center">
                <div className="w-11 h-11 rounded-2xl bg-teal-500/15 border border-teal-400/30 text-teal-300 flex items-center justify-center mx-auto mb-3">
                  <Users className="w-5 h-5" />
                </div>
                <div className="text-3xl sm:text-4xl font-black text-white mb-1">
                  <AnimatedNumber value={platformStats.peopleSupported} />
                </div>
                <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Lives Supported
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] text-slate-300 font-semibold mt-6 pt-4 border-t border-white/10">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live Database Metrics
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                NITI Aayog DARPAN Checked
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-sky-300" />
                Instant 80G Tax PDF
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-teal-300" />
                Razorpay PCI-DSS Vault
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THREE MEANINGFUL WAYS TO SERVE */}
      <section className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#059669] uppercase tracking-widest bg-emerald-50 border border-emerald-200/70 px-3.5 py-1 rounded-full">
              <Zap className="w-3.5 h-3.5" />
              Direct Action Hub
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#0B1F33] tracking-tight mt-3">
              Three Powerful Ways to Create Impact
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3">
              Choose how you want to help — physical goods rehoming, instant verified funds, or grassroots discovery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <Link
              to="/donor/donate-items"
              className="sx-card sx-card-emerald rounded-3xl p-8 flex flex-col justify-between group"
            >
              <div>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#059669] to-[#0D9488] text-white flex items-center justify-center mb-6 shadow-lg shadow-emerald-900/15 group-hover:scale-105 group-hover:rotate-3 transition-transform">
                  <Package className="w-7 h-7" />
                </div>
                <span className="text-[10px] font-extrabold text-[#059669] uppercase tracking-widest">Zero-Waste Rehoming</span>
                <h3 className="text-xl font-black text-[#0B1F33] mt-1 mb-2.5">Donate Physical Items</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  List gently used clothes, blankets, books, or gadgets. Address stays private until you approve a verified NGO pickup.
                </p>
              </div>
              <span className="inline-flex items-center text-sm font-extrabold text-[#059669] gap-1.5 group-hover:gap-2.5 transition-all">
                List Items Now <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              to="/campaigns"
              className="sx-card rounded-3xl p-8 flex flex-col justify-between group relative overflow-hidden"
            >
              <div>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#07549A] to-[#0B1F33] text-white flex items-center justify-center mb-6 shadow-lg shadow-blue-950/15 group-hover:scale-105 group-hover:rotate-3 transition-transform">
                  <IndianRupee className="w-7 h-7" />
                </div>
                <span className="text-[10px] font-extrabold text-[#07549A] uppercase tracking-widest">Section 80G Certified</span>
                <h3 className="text-xl font-black text-[#0B1F33] mt-1 mb-2.5">Fund Active Campaigns</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  Contribute securely via Razorpay with instant SHA-256 verified 80G PDF receipts emailed straight to your inbox.
                </p>
              </div>
              <span className="inline-flex items-center text-sm font-extrabold text-[#07549A] gap-1.5 group-hover:gap-2.5 transition-all">
                Explore Campaigns <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              to="/ngo-locator"
              className="sx-card sx-card-emerald rounded-3xl p-8 flex flex-col justify-between group"
            >
              <div>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0F766E] to-[#07549A] text-white flex items-center justify-center mb-6 shadow-lg shadow-teal-950/15 group-hover:scale-105 group-hover:rotate-3 transition-transform">
                  <MapPin className="w-7 h-7" />
                </div>
                <span className="text-[10px] font-extrabold text-teal-700 uppercase tracking-widest">Pan-India Radar</span>
                <h3 className="text-xl font-black text-[#0B1F33] mt-1 mb-2.5">Discover Nearby NGOs</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  Explore grassroots shelters and verified non-profits across metros and tier-2 cities on our live interactive map.
                </p>
              </div>
              <span className="inline-flex items-center text-sm font-extrabold text-teal-700 gap-1.5 group-hover:gap-2.5 transition-all">
                Open Locator Map <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. URGENT DONATION REQUIREMENTS */}
      <section className="py-20 bg-[#F4F7FB] sx-dot-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-rose-700 uppercase tracking-widest bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                Time Sensitive
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-[#0B1F33] tracking-tight mt-2.5">
                Urgent Needs from Verified Shelters
              </h2>
            </div>
            <Link
              to="/ngos"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#07549A] hover:border-[#07549A]/40 hover:shadow-xs transition"
            >
              <span>View all requirements</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading && urgentRequirements.length === 0 &&
              [1, 2, 3, 4].map((n) => (
                <div key={n} className="bg-white rounded-3xl p-6 border border-slate-200 h-56 animate-pulse" />
              ))}
            {urgentRequirements.map((req) => {
              const pct = req.quantityRequired
                ? Math.min(100, Math.round((req.quantityFulfilled / req.quantityRequired) * 100))
                : 0;
              return (
                <div
                  key={req._id}
                  className="sx-card rounded-3xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-3">
                      <span className="text-[11px] font-bold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full">
                        {req.category}
                      </span>
                      <StatusBadge status={req.urgency} />
                    </div>
                    <h4 className="font-extrabold text-base text-[#0B1F33] line-clamp-2 mb-2">
                      {req.title}
                    </h4>
                    <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed">
                      {req.description}
                    </p>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-slate-500 mb-1.5 flex justify-between">
                      <span>Fulfilled</span>
                      <span className="font-extrabold text-[#0B1F33] tabular-nums">
                        {req.quantityFulfilled} / {req.quantityRequired} {req.unit || 'units'}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-4">
                      <div
                        className="h-full sx-progress-fill rounded-full transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-100">
                      <span className="text-slate-500 font-medium flex items-center gap-1 truncate max-w-[130px]">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {req.city}
                      </span>
                      <Link
                        to="/donor/donate-items"
                        className="font-extrabold text-[#07549A] hover:text-[#059669] transition-colors"
                      >
                        Fulfill Need →
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. FEATURED IMPACT CAMPAIGNS */}
      <section className="py-20 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#07549A] uppercase tracking-widest bg-sky-50 border border-sky-200 px-3 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Fundraisers
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-[#0B1F33] tracking-tight mt-2.5">
                Featured Impact Campaigns
              </h2>
            </div>
            <Link
              to="/campaigns"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#07549A] hover:bg-sky-50 hover:border-sky-200 transition"
            >
              <span>Browse all campaigns</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {activeCampaigns.map((camp) => (
              <div
                key={camp._id}
                className="sx-card rounded-3xl overflow-hidden flex flex-col group"
              >
                <div className="h-52 overflow-hidden relative bg-slate-100">
                  <img
                    src={
                      camp.images?.[0] ||
                      'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=600&fit=crop'
                    }
                    alt={camp.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F33]/65 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span className="bg-[#0B1F33]/75 backdrop-blur-md border border-white/15 text-white text-[11px] font-bold px-3 py-1 rounded-full">
                      {camp.causeCategory}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-[11px] font-bold">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="truncate max-w-[180px]">{camp.ngoId?.organizationName || 'Verified NGO'}</span>
                    </span>
                    <span className="bg-emerald-500/90 text-white px-2 py-0.5 rounded-full text-[10px]">
                      80G Eligible
                    </span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-black text-lg text-[#0B1F33] mb-2 line-clamp-2 group-hover:text-[#07549A] transition-colors">
                      {camp.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 mb-5 leading-relaxed">
                      {camp.description}
                    </p>
                  </div>

                  <div>
                    <div className="flex justify-between items-baseline mb-2">
                      <div>
                        <span className="text-xl font-black text-[#0B1F33] tabular-nums">
                          ₹{(camp.amountRaised || 0).toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-slate-500 ml-1 tabular-nums">
                          of ₹{(camp.goalAmount || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-[#059669] tabular-nums">
                        {camp.progressPercentage || 0}%
                      </span>
                    </div>

                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-5">
                      <div
                        className="h-full sx-progress-fill rounded-full transition-all duration-700"
                        style={{ width: `${Math.min(100, camp.progressPercentage || 0)}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <span className="text-xs text-slate-500 font-semibold flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {camp.daysLeft || 30} days left
                      </span>
                      <Link
                        to={`/campaigns/${camp._id}`}
                        className="sx-shimmer-btn px-4 py-2 bg-[#07549A] hover:bg-[#0B1F33] text-white text-xs font-extrabold rounded-xl shadow-sm transition-colors"
                      >
                        Donate Now
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FEATURED VERIFIED ORGANIZATIONS */}
      <section className="py-20 bg-[#F4F7FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#059669] uppercase tracking-widest bg-emerald-50 border border-emerald-200 px-3.5 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              Trust &amp; Transparency
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-[#0B1F33] tracking-tight mt-3">
              Featured Verified Organizations
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Every partner NGO passes background checks, registration audits, and financial compliance validation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredNgos.map((ngo) => (
              <div
                key={ngo._id}
                className="sx-card sx-card-emerald rounded-3xl p-6 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="relative shrink-0">
                      <img
                        src={
                          ngo.logo ||
                          'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=100&fit=crop'
                        }
                        alt={ngo.organizationName}
                        className="w-12 h-12 rounded-2xl object-cover border border-slate-200"
                      />
                      <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#059669] ring-2 ring-white flex items-center justify-center">
                        <CheckCircle2 className="w-2.5 h-2.5 text-white" />
                      </span>
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-extrabold text-sm text-[#0B1F33] line-clamp-1 group-hover:text-[#07549A] transition-colors">
                        {ngo.organizationName}
                      </h4>
                      <div className="flex items-center gap-1 text-[11px] text-[#059669] font-bold">
                        Verified Partner
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
                    {ngo.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {(ngo.causeCategories || []).slice(0, 2).map((cat, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium flex items-center gap-1 truncate max-w-[120px]">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {ngo.city}
                  </span>
                  <Link
                    to={`/ngos/${ngo._id}`}
                    className="font-extrabold text-[#07549A] hover:text-[#059669] transition-colors"
                  >
                    Profile →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. BROWSE BY CATEGORY */}
      <section className="py-20 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-4xl font-black text-[#0B1F33] tracking-tight">
              Browse Donations by Need Category
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Jump directly to causes aligned with what you want to share.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat, idx) => {
              const IconComponent = cat.icon;
              return (
                <Link
                  key={idx}
                  to={`/ngos?cause=${encodeURIComponent(cat.name)}`}
                  className="sx-card rounded-2xl p-5 text-center group flex flex-col items-center justify-between"
                >
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${cat.color} ring-1 flex items-center justify-center mb-3 shadow-xs group-hover:scale-110 transition-transform`}>
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-[#0B1F33] group-hover:text-[#07549A] transition-colors mb-1">
                      {cat.name}
                    </h4>
                    <span className="inline-block text-[10px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                      {cat.count}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. HOW SERVEX WORKS (Midnight Navy Architecture Section) */}
      <section className="relative overflow-hidden py-24 bg-gradient-to-br from-[#071524] via-[#0B1F33] to-[#102A43] text-white">
        <div className="absolute inset-0 sx-hero-grid opacity-40 pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-300 uppercase tracking-widest bg-emerald-500/15 border border-emerald-400/30 px-3.5 py-1 rounded-full mb-4">
            End-to-End Traceability
          </span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-4">
            Transparent, Direct, and{' '}
            <span className="sx-gradient-text-dark">Verified.</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto mb-14">
            Every rupee and physical item is digitally tracked from listing through doorstep pickup to your SHA-256 signed 80G tax receipt.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 text-left">
            {[
              {
                step: '01',
                title: 'Discover & Verify',
                desc: 'Filter DARPAN-verified NGOs by city or explore active fundraisers with transparent goals, budgets, and live progress.',
                accent: 'from-emerald-500 to-teal-500 text-white',
              },
              {
                step: '02',
                title: 'Donate or List Items',
                desc: 'Contribute securely via Razorpay UPI/Cards, or list surplus goods — your address stays masked until you approve pickup.',
                accent: 'from-[#07549A] to-sky-500 text-white',
              },
              {
                step: '03',
                title: 'Instant 80G & Impact',
                desc: 'Receive an automated Section 80G PDF receipt by email with digital verification seal, and track your Impact Score.',
                accent: 'from-white to-slate-200 text-[#0B1F33]',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="sx-glass-dark rounded-3xl p-8 hover:border-emerald-400/40 hover:-translate-y-1 transition-all"
              >
                <span className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${item.accent} font-black text-sm flex items-center justify-center mb-6 shadow-md font-mono`}>
                  {item.step}
                </span>
                <h3 className="text-xl font-black text-white mb-2.5">{item.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION */}
      <section className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-[11px] font-extrabold text-[#07549A] uppercase tracking-widest bg-sky-50 border border-sky-200 px-3.5 py-1 rounded-full">
              Common Questions
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-[#0B1F33] tracking-tight mt-3">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3.5">
            {faqs.map((faq, index) => {
              const isOpen = faqOpen === index;
              return (
                <div
                  key={index}
                  className={`border rounded-2xl overflow-hidden transition-all ${
                    isOpen ? 'border-[#07549A]/35 shadow-sm bg-slate-50/60' : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setFaqOpen(isOpen ? null : index)}
                    className="w-full px-6 py-4.5 text-left flex justify-between items-center gap-4 font-extrabold text-sm text-[#0B1F33] cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#07549A]' : 'text-slate-400'
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-200/60 animate-in fade-in duration-200">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. FINAL EXECUTIVE CTA BANNER */}
      <section className="py-20 bg-[#F4F7FB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden bg-gradient-to-br from-[#0B1F33] via-[#07549A] to-[#059669] rounded-[2rem] p-10 sm:p-16 text-white text-center shadow-2xl shadow-slate-900/20">
            <div className="absolute inset-0 sx-hero-grid opacity-40 pointer-events-none" />
            <div className="absolute -top-20 -right-20 w-72 h-72 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold uppercase tracking-wider mb-4">
                <Heart className="w-3.5 h-3.5 text-emerald-300 fill-emerald-300" />
                Join the Movement
              </span>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-4">
                Ready to Be the Unsung Hero?
              </h2>
              <p className="text-sm sm:text-base text-slate-100/90 max-w-xl mx-auto mb-9 leading-relaxed">
                Join generous donors and verified NGOs across India driving measurable, transparent impact every single day.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
                {isAuthenticated ? (
                  <>
                    <Link
                      to={dashboardPath}
                      className="sx-shimmer-btn w-full sm:w-auto px-8 py-4 bg-white text-[#0B1F33] hover:bg-slate-50 font-extrabold text-sm rounded-2xl shadow-lg transition inline-flex items-center justify-center gap-2"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#07549A]" />
                      <span>Open My Workspace</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to="/campaigns"
                      className="w-full sm:w-auto px-8 py-4 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-sm rounded-2xl backdrop-blur-md transition inline-flex items-center justify-center gap-2"
                    >
                      <span>Explore Campaigns</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="sx-shimmer-btn w-full sm:w-auto px-8 py-4 bg-white text-[#0B1F33] hover:bg-slate-50 font-extrabold text-sm rounded-2xl shadow-lg transition inline-flex items-center justify-center gap-2"
                    >
                      <span>Create Free Donor Account</span>
                      <ArrowRight className="w-4 h-4 text-[#059669]" />
                    </Link>
                    <Link
                      to="/register"
                      className="w-full sm:w-auto px-8 py-4 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-sm rounded-2xl backdrop-blur-md transition"
                    >
                      Register Your NGO
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
