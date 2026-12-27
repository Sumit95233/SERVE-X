import React, { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  ShieldCheck,
  Clock,
  CheckCircle2,
  MessageSquare,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const ContactPage = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success('Message received! Our team will respond within 24 hours.');
    setSubmitted(true);
    setForm({ name: '', email: '', subject: '', message: '' });
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      {/* Executive Midnight Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071524] via-[#0B1F33] to-[#07549A] text-white py-16 sm:py-20">
        <div className="absolute inset-0 sx-hero-grid opacity-50 pointer-events-none" />
        <div className="absolute -bottom-24 left-1/3 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none sx-float-alt" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 sx-fade-up">
          <span className="inline-flex items-center gap-2 text-[11px] font-extrabold text-emerald-300 uppercase tracking-widest bg-emerald-500/15 border border-emerald-400/35 px-4 py-1.5 rounded-full">
            <MessageSquare className="w-3.5 h-3.5" />
            Dedicated Support Desk
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mt-4 mb-3">
            Contact ServeX <span className="sx-gradient-text-dark">Support</span>
          </h1>
          <p className="text-xs sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
            Questions about NGO verification, 80G tax receipts, corporate giving, or partnerships? Our team typically replies within 24 hours.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20 pb-20 space-y-8">
        {/* 3 Contact Channel Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <a
            href="mailto:sumitrajslm2018@gmail.com"
            className="sx-card rounded-3xl p-6 flex items-center gap-4 group"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#07549A] to-[#0B1F33] text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-sm">
              <Mail className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-400">Email Support</h4>
              <p className="text-xs sm:text-sm font-bold text-[#0B1F33] group-hover:text-[#07549A] transition-colors truncate mt-0.5">
                sumitrajslm2018@gmail.com
              </p>
            </div>
          </a>

          <a
            href="tel:+919523334322"
            className="sx-card sx-card-emerald rounded-3xl p-6 flex items-center gap-4 group"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#059669] to-[#0D9488] text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-sm">
              <Phone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-400">Direct Helpline</h4>
              <p className="text-xs sm:text-sm font-bold text-[#0B1F33] group-hover:text-[#059669] transition-colors mt-0.5">
                +91 95233 34322
              </p>
            </div>
          </a>

          <div className="sx-card rounded-3xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0F766E] to-[#07549A] text-white flex items-center justify-center shrink-0 shadow-sm">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-400">Headquarters</h4>
              <p className="text-xs sm:text-sm font-bold text-[#0B1F33] truncate mt-0.5">
                Chandigarh Univ. Gate No. 4
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Contact Form Card */}
        <div className="bg-white rounded-3xl p-7 sm:p-10 border border-slate-200/80 shadow-md max-w-3xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-black text-[#0B1F33]">Send Us a Direct Message</h2>
              <p className="text-xs text-slate-500 mt-0.5">All inquiries are routed to the ServeX Foundation compliance desk.</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#059669] bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              <Clock className="w-3.5 h-3.5" />
              24h Response SLA
            </span>
          </div>

          {submitted && (
            <div className="mb-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-emerald-900 text-xs font-bold animate-in fade-in duration-200">
              <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" />
              <span>Thank you! Your message has been logged and our team will reach out shortly.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-extrabold text-[#0B1F33] uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-[#0B1F33] focus:bg-white focus:border-[#07549A] focus:ring-4 focus:ring-[#07549A]/10 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold text-[#0B1F33] uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-[#0B1F33] focus:bg-white focus:border-[#07549A] focus:ring-4 focus:ring-[#07549A]/10 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-[#0B1F33] uppercase tracking-wider mb-1.5">
                Subject
              </label>
              <input
                type="text"
                required
                placeholder="e.g., NGO Partnership, 80G Receipt Query, CSR Collaboration"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-[#0B1F33] focus:bg-white focus:border-[#07549A] focus:ring-4 focus:ring-[#07549A]/10 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold text-[#0B1F33] uppercase tracking-wider mb-1.5">
                Message
              </label>
              <textarea
                rows={5}
                required
                placeholder="Share details so we can help you quickly..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-[#0B1F33] focus:bg-white focus:border-[#07549A] focus:ring-4 focus:ring-[#07549A]/10 outline-none transition resize-none"
              />
            </div>

            <button
              type="submit"
              className="sx-shimmer-btn w-full py-3.5 bg-gradient-to-r from-[#0B1F33] via-[#07549A] to-[#059669] hover:opacity-95 text-white font-extrabold text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Send Message</span>
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
              <span>Your contact details are never sold or shared with third parties.</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
