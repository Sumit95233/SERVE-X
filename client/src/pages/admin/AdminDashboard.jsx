import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import {
  ShieldCheck,
  Building2,
  Users,
  IndianRupee,
  Clock,
  Flame,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [pendingNgos, setPendingNgos] = useState([]);
  const [pendingCampaigns, setPendingCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminOverview();
  }, []);

  const fetchAdminOverview = async () => {
    setLoading(true);
    try {
      const [statsRes, ngosRes, campsRes] = await Promise.all([
        api.get('/admin/statistics'),
        api.get('/admin/ngos/pending'),
        api.get('/admin/campaigns/pending'),
      ]);

      if (statsRes.data?.success) setStats(statsRes.data.data);
      if (ngosRes.data?.success) setPendingNgos(ngosRes.data.data);
      if (campsRes.data?.success) setPendingCampaigns(campsRes.data.data);
    } catch (err) {
      console.error('Admin overview error', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <LoadingSpinner message="Loading administrative command console..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7FB] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Executive Midnight Command Hero */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#071524] via-[#0B1F33] to-[#102A43] text-white p-6 sm:p-8 border border-white/10 shadow-xl sx-fade-up">
          <div className="absolute inset-0 sx-hero-grid opacity-45 pointer-events-none" />
          <div className="absolute -top-20 right-0 w-80 h-80 bg-sky-500/15 rounded-full blur-3xl pointer-events-none sx-float-slow" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-extrabold text-emerald-300 uppercase tracking-widest mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Administrative Command Console</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Platform Oversight &amp; Moderation
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Audit DARPAN credentials, approve fundraisers, and monitor verified disbursements.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                to="/admin/ngos"
                className="sx-shimmer-btn px-4 py-2.5 bg-[#07549A] hover:bg-[#0A68BD] text-white text-xs font-extrabold rounded-xl shadow-md transition inline-flex items-center gap-1.5"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Review NGOs ({pendingNgos.length})</span>
              </Link>
              <Link
                to="/admin/campaigns"
                className="sx-shimmer-btn px-4 py-2.5 bg-[#059669] hover:bg-[#047857] text-white text-xs font-extrabold rounded-xl shadow-md transition inline-flex items-center gap-1.5"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Campaigns ({pendingCampaigns.length})</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sx-fade-up sx-delay-1">
          <div className="sx-card sx-card-emerald rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Verified NGOs</span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#059669] border border-emerald-200/70 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-[#0B1F33] mt-3 tabular-nums">{stats?.verifiedNgos || 0}</div>
            <p className="text-[11px] text-amber-700 font-semibold mt-1">{stats?.pendingNgos || 0} awaiting review</p>
          </div>

          <div className="sx-card rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Total Raised</span>
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#07549A] border border-sky-200/70 flex items-center justify-center">
                <IndianRupee className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-[#0B1F33] mt-3 tabular-nums">
              ₹{(stats?.totalFundsRaised || 0).toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-[#059669] font-semibold mt-1">{stats?.totalDonationCount || 0} verified txns</p>
          </div>

          <div className="sx-card rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Active Campaigns</span>
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 border border-orange-200/70 flex items-center justify-center">
                <Flame className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-[#0B1F33] mt-3 tabular-nums">{stats?.activeCampaigns || 0}</div>
            <p className="text-[11px] text-slate-500 font-medium mt-1">Running fundraisers</p>
          </div>

          <div className="sx-card rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Total Users</span>
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200/70 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-[#0B1F33] mt-3 tabular-nums">{stats?.totalUsers || 0}</div>
            <p className="text-[11px] text-slate-500 font-medium mt-1">{stats?.totalDonors || 0} active donors</p>
          </div>
        </div>

        {/* Review Queues Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sx-fade-up sx-delay-2">
          {/* Pending NGO Queue */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-sm text-[#0B1F33] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-amber-600" /> Pending NGO Applications
              </h3>
              <Link to="/admin/ngos" className="text-xs font-bold text-[#07549A] hover:underline inline-flex items-center gap-1">
                Review Queue <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {pendingNgos.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                <span className="font-semibold">All NGO applications have been reviewed!</span>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingNgos.map((ngo) => (
                  <div
                    key={ngo._id}
                    className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/70 flex items-center justify-between gap-3 text-xs hover:bg-amber-50 transition"
                  >
                    <div className="min-w-0">
                      <h4 className="font-bold text-[#0B1F33] truncate">{ngo.organizationName}</h4>
                      <p className="text-slate-500 mt-0.5 truncate">
                        Reg: {ngo.registrationNumber} • {ngo.city}, {ngo.state}
                      </p>
                    </div>
                    <Link
                      to="/admin/ngos"
                      className="shrink-0 px-3.5 py-2 bg-[#07549A] text-white font-bold rounded-xl hover:bg-[#0B1F33] transition text-xs"
                    >
                      Audit &amp; Verify
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending Campaigns Queue */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-sm text-[#0B1F33] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#07549A]" /> Campaigns Awaiting Approval
              </h3>
              <Link to="/admin/campaigns" className="text-xs font-bold text-[#07549A] hover:underline inline-flex items-center gap-1">
                Review All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {pendingCampaigns.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                <span className="font-semibold">No campaigns waiting for moderation.</span>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingCampaigns.map((camp) => (
                  <div
                    key={camp._id}
                    className="p-4 rounded-2xl bg-sky-50/50 border border-sky-200/70 flex items-center justify-between gap-3 text-xs hover:bg-sky-50 transition"
                  >
                    <div className="min-w-0">
                      <h4 className="font-bold text-[#0B1F33] truncate">{camp.title}</h4>
                      <p className="text-slate-500 mt-0.5 truncate">
                        By: {camp.ngoId?.organizationName} • Goal: ₹{camp.goalAmount?.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <Link
                      to="/admin/campaigns"
                      className="shrink-0 px-3.5 py-2 bg-[#059669] text-white font-bold rounded-xl hover:bg-[#047857] transition text-xs"
                    >
                      Approve
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
