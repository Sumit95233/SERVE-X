import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  X,
  Printer,
  ShieldCheck,
  Heart,
  Download,
  MailCheck,
  Mail,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Copy,
  Check,
  Quote,
  Sparkles,
  CheckCircle2,
  Lock,
  Building2,
  Calendar,
} from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const DEFAULT_QUOTE = {
  quote: 'No one has ever become poor by giving.',
  author: 'Anne Frank',
};

export const ReceiptModal = ({ receipt, isOpen, onClose }) => {
  const [downloading, setDownloading] = useState(false);
  const [resending, setResending] = useState(false);
  const [copiedField, setCopiedField] = useState(null);
  const [liveReceipt, setLiveReceipt] = useState(receipt);
  const pollCountRef = useRef(0);

  // Sync local state whenever a new receipt opens
  useEffect(() => {
    setLiveReceipt(receipt);
    pollCountRef.current = 0;
  }, [receipt, isOpen]);

  // Escape key closes modal smoothly
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Auto-poll live email delivery status while pending (max 8 attempts / ~16s)
  const refreshReceiptStatus = useCallback(async (receiptNumber) => {
    if (!receiptNumber) return;
    try {
      const res = await api.get(`/payments/${encodeURIComponent(receiptNumber)}/receipt`);
      if (res.data?.success && res.data.data) {
        setLiveReceipt((prev) => ({ ...(prev || {}), ...res.data.data }));
      }
    } catch {
      // Silent poll failure; don't disturb donor experience
    }
  }, []);

  useEffect(() => {
    if (!isOpen || !liveReceipt?.receiptNumber) return;
    const status = liveReceipt.emailDeliveryStatus;
    if (status && status !== 'pending') return;
    if (pollCountRef.current >= 8) return;

    const timer = setTimeout(() => {
      pollCountRef.current += 1;
      refreshReceiptStatus(liveReceipt.receiptNumber);
    }, 2000);

    return () => clearTimeout(timer);
  }, [isOpen, liveReceipt?.receiptNumber, liveReceipt?.emailDeliveryStatus, refreshReceiptStatus]);

  if (!isOpen || !liveReceipt) return null;

  const active = liveReceipt;
  const amountVal = Number(active.amount || 0);
  const taxSavingsVal = active.taxDeductionAmount ?? Math.round(amountVal * 0.5);
  const quoteObj = active.quote?.quote ? active.quote : DEFAULT_QUOTE;
  const emailStatus = active.emailDeliveryStatus || 'pending';
  const ngoName =
    active.ngo?.organizationName ||
    active.ngoId?.organizationName ||
    'Verified Partner NGO';
  const ngoRegNo = active.ngo?.registrationNumber || active.ngoId?.registrationNumber;
  const campaignTitle =
    active.campaign?.title || active.campaignId?.title || 'Community Welfare';
  const formattedDate = new Date(
    active.donationDate || active.createdAt || Date.now()
  ).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const handleCopy = (label, value) => {
    if (!value) return;
    navigator.clipboard?.writeText(String(value));
    setCopiedField(label);
    toast.success(`${label} copied`);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    if (!active.receiptNumber) return;
    setDownloading(true);
    try {
      const res = await api.get(
        `/payments/${encodeURIComponent(active.receiptNumber)}/pdf`,
        { responseType: 'blob' }
      );
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ServeX_Receipt_${active.receiptNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Official Section 80G PDF Receipt downloaded!');
    } catch (err) {
      console.error('PDF download error:', err);
      toast.error('Unable to download PDF right now — opening print dialog.');
      window.print();
    } finally {
      setDownloading(false);
    }
  };

  const handleResendEmail = async () => {
    if (!active.receiptNumber || resending) return;
    setResending(true);
    try {
      const res = await api.post(
        `/payments/${encodeURIComponent(active.receiptNumber)}/resend-email`
      );
      if (res.data?.success) {
        toast.success(res.data.message || 'Receipt email re-sent!');
        setLiveReceipt((prev) => ({
          ...prev,
          emailDeliveryStatus: res.data.data?.emailDeliveryStatus || 'sent',
          emailSentAt: res.data.data?.emailSentAt || new Date().toISOString(),
          emailError: null,
        }));
      } else {
        toast.error(res.data?.message || 'Could not resend email');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to resend receipt email';
      toast.error(msg);
      if (err.response?.data?.data?.emailDeliveryStatus) {
        setLiveReceipt((prev) => ({
          ...prev,
          emailDeliveryStatus: err.response.data.data.emailDeliveryStatus,
          emailError: err.response.data.data.emailError || msg,
        }));
      }
    } finally {
      setResending(false);
    }
  };

  const renderEmailStatusBanner = () => {
    if (!active.donorEmail) return null;

    if (emailStatus === 'sent') {
      return (
        <div className="p-3 bg-emerald-50 border border-emerald-200/90 rounded-2xl flex items-center justify-between gap-3 transition-all duration-300">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <MailCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-emerald-950 leading-tight">
                Receipt &amp; Thank-You Email Delivered
              </p>
              <p className="text-[11px] text-emerald-800 truncate">
                Sent to <strong className="font-bold">{active.donorEmail}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResendEmail}
            disabled={resending}
            className="no-print shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-emerald-800 bg-white border border-emerald-200 hover:bg-emerald-100 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${resending ? 'animate-spin' : ''}`} />
            <span>{resending ? 'Sending' : 'Resend'}</span>
          </button>
        </div>
      );
    }

    if (emailStatus === 'simulated') {
      return (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 transition-all duration-300">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-slate-800 leading-tight">
                Email Ready (Preview / Simulation Mode)
              </p>
              <p className="text-[11px] text-slate-600 truncate">
                Target: <strong className="font-semibold">{active.donorEmail}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResendEmail}
            disabled={resending}
            className="no-print shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${resending ? 'animate-spin' : ''}`} />
            <span>Retry</span>
          </button>
        </div>
      );
    }

    if (emailStatus === 'failed') {
      return (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between gap-3 transition-all duration-300">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-amber-950 leading-tight">
                Email delivery delayed
              </p>
              <p className="text-[11px] text-amber-800 truncate">
                Your payment is safe! Click Retry to email {active.donorEmail}.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResendEmail}
            disabled={resending}
            className="no-print shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-white bg-amber-600 hover:bg-amber-700 transition cursor-pointer disabled:opacity-50 shadow-2xs"
          >
            <RefreshCw className={`w-3 h-3 ${resending ? 'animate-spin' : ''}`} />
            <span>{resending ? 'Sending...' : 'Retry'}</span>
          </button>
        </div>
      );
    }

    // Pending / dispatching state
    return (
      <div className="p-3 bg-sky-50 border border-sky-200/90 rounded-2xl flex items-center justify-between gap-3 transition-all duration-300">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-xl bg-[#07549A] text-white flex items-center justify-center shrink-0">
            <Loader2 className="w-4 h-4 animate-spin" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#0B1F33] leading-tight">
              Sending official 80G PDF receipt...
            </p>
            <p className="text-[11px] text-sky-800 truncate">
              Dispatching to <strong className="font-bold">{active.donorEmail}</strong>
            </p>
          </div>
        </div>
        <span className="no-print shrink-0 text-[10px] font-bold text-[#07549A] animate-pulse">
          Live
        </span>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[3000] bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-hidden receipt-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Official Donation Receipt"
    >
      <div className="printable-receipt bg-white rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200/80 overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
        {/* 1. STICKY EXECUTIVE HEADER */}
        <div className="no-print flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-white/95 backdrop-blur-md shrink-0 sticky top-0 z-20">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-xs shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-extrabold text-sm text-[#0B1F33] truncate">
                Official 80G Donation Receipt
              </h3>
              <p className="text-[10px] text-slate-500 truncate flex items-center gap-1">
                <Lock className="w-2.5 h-2.5 text-emerald-600" />
                <span>Verified &amp; Digitally Signed • ServeX</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="px-3 py-1.5 bg-[#07549A] hover:bg-[#06457E] text-white rounded-xl transition text-[11px] font-bold flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-60"
            >
              {downloading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">{downloading ? 'Generating...' : 'PDF'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              title="Print Receipt"
              aria-label="Print Receipt"
            >
              <Printer className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition cursor-pointer flex items-center justify-center"
              aria-label="Close"
              title="Close (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. SCROLLABLE RECEIPT BODY */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1 overscroll-contain">
          {/* Live Email Status Banner */}
          {renderEmailStatusBanner()}

          {/* Midnight Hero Certificate Header */}
          <div className="rounded-2xl bg-gradient-to-br from-[#0B1F33] via-[#102A43] to-[#07549A] text-white p-5 relative overflow-hidden border-b-4 border-emerald-500">
            <div className="absolute -top-10 -right-10 w-36 h-36 bg-emerald-400/15 rounded-full blur-2xl pointer-events-none" />
            <div className="relative flex justify-between items-start gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center shadow-xs">
                    <Heart className="w-3.5 h-3.5 text-white fill-white" />
                  </div>
                  <span className="text-xl font-black tracking-tight">
                    Serve<span className="text-emerald-400">X</span>
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 mt-1">
                  Bridging Compassion with Verified Action
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>{formattedDate}</span>
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-extrabold rounded-full uppercase tracking-wider">
                  <Sparkles className="w-2.5 h-2.5" />
                  Verified 80G
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('Receipt No', active.receiptNumber)}
                  className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 font-mono text-[11px] font-bold text-white transition cursor-pointer"
                  title="Copy Receipt Number"
                >
                  <span>{active.receiptNumber || 'SRVX-RECEIPT'}</span>
                  {copiedField === 'Receipt No' ? (
                    <Check className="w-3 h-3 text-emerald-300" />
                  ) : (
                    <Copy className="w-3 h-3 text-slate-300" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Split Contribution Amount & 80G Savings Hero Card */}
          <div className="grid grid-cols-1 sm:grid-cols-5 rounded-2xl overflow-hidden border border-emerald-200/90 shadow-2xs">
            <div className="sm:col-span-3 p-4 bg-gradient-to-br from-emerald-50 to-teal-50/60">
              <span className="text-[10px] font-extrabold text-emerald-700 uppercase tracking-wider block">
                Total Verified Contribution
              </span>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-3xl font-black text-emerald-950 tabular-nums tracking-tight">
                  ₹{amountVal.toLocaleString('en-IN')}
                </span>
                <span className="text-xs font-bold text-emerald-700">INR</span>
              </div>
              {active.amountInWords && (
                <p className="text-[10px] italic text-emerald-800 mt-1 line-clamp-1">
                  {active.amountInWords}
                </p>
              )}
            </div>

            <div className="sm:col-span-2 p-4 bg-[#0B1F33] text-white flex flex-col justify-center sm:items-end">
              <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wider">
                Est. 80G Savings
              </span>
              <span className="text-xl font-black text-white tabular-nums mt-0.5">
                ₹{Number(taxSavingsVal).toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5">50% Tax Deduction</span>
            </div>
          </div>

          {/* Clean Structured Receipt Details */}
          <div className="bg-slate-50/80 rounded-2xl border border-slate-200/80 divide-y divide-slate-200/70 text-xs overflow-hidden">
            <div className="flex justify-between items-center px-4 py-2.5 gap-3">
              <span className="text-slate-500 font-medium">Donor Name</span>
              <span className="font-bold text-slate-900 text-right truncate">
                {active.donorName || 'Generous Supporter'}
              </span>
            </div>
            <div className="flex justify-between items-center px-4 py-2.5 gap-3">
              <span className="text-slate-500 font-medium">Donor Email</span>
              <span className="font-semibold text-[#07549A] text-right truncate">
                {active.donorEmail || 'N/A'}
              </span>
            </div>
            {active.donorPhone && (
              <div className="flex justify-between items-center px-4 py-2.5 gap-3">
                <span className="text-slate-500 font-medium">Phone</span>
                <span className="font-semibold text-slate-800 text-right">
                  {active.donorPhone}
                </span>
              </div>
            )}
            <div className="flex justify-between items-center px-4 py-2.5 gap-3">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Beneficiary NGO</span>
              </span>
              <span className="font-bold text-[#0B1F33] text-right truncate max-w-[60%]">
                {ngoName}
              </span>
            </div>
            {ngoRegNo && (
              <div className="flex justify-between items-center px-4 py-2.5 gap-3">
                <span className="text-slate-500 font-medium">DARPAN / Reg No</span>
                <span className="font-mono font-bold text-slate-700 text-[11px] text-right">
                  {ngoRegNo}
                </span>
              </div>
            )}
            <div className="flex justify-between items-center px-4 py-2.5 gap-3">
              <span className="text-slate-500 font-medium shrink-0">Supported Cause</span>
              <span className="font-semibold text-slate-800 text-right line-clamp-1 max-w-[62%]">
                {campaignTitle}
              </span>
            </div>
            <div className="flex justify-between items-center px-4 py-2.5 gap-3">
              <span className="text-slate-500 font-medium">Payment ID</span>
              <button
                type="button"
                onClick={() => handleCopy('Payment ID', active.razorpayPaymentId)}
                className="inline-flex items-center gap-1 font-mono font-semibold text-slate-700 hover:text-[#07549A] text-[11px] cursor-pointer transition"
                title="Copy Payment ID"
              >
                <span>{active.razorpayPaymentId || 'pay_verified'}</span>
                {copiedField === 'Payment ID' ? (
                  <Check className="w-3 h-3 text-emerald-600" />
                ) : (
                  <Copy className="w-3 h-3 text-slate-400" />
                )}
              </button>
            </div>
            {active.verificationHash && (
              <div className="flex justify-between items-center px-4 py-2.5 gap-3 bg-white/70">
                <span className="text-slate-500 font-medium">SHA-256 Digest</span>
                <span className="font-mono font-bold text-emerald-700 text-[10px]">
                  {active.verificationHash}
                </span>
              </div>
            )}
          </div>

          {/* Optional Donor Message */}
          {active.donorMessage && (
            <div className="px-4 py-3 bg-amber-50/80 border border-amber-200/80 rounded-2xl text-xs text-amber-950">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 block mb-0.5">
                Your Note to the NGO
              </span>
              <p className="italic text-[11px] leading-relaxed">
                &ldquo;{active.donorMessage}&rdquo;
              </p>
            </div>
          )}

          {/* Matching Heartwarming Quote */}
          <div className="p-3.5 bg-gradient-to-r from-sky-50 via-cyan-50/50 to-emerald-50/60 border border-sky-200/70 rounded-2xl flex items-start gap-2.5">
            <Quote className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="italic text-sky-950 font-medium text-[11px] leading-relaxed">
                &ldquo;{quoteObj.quote}&rdquo;
              </p>
              <p className="text-[10px] text-sky-700 font-extrabold mt-0.5">
                &mdash; {quoteObj.author}
              </p>
            </div>
          </div>

          {/* Statutory Legal Note */}
          <div className="text-[10px] text-slate-500 leading-relaxed border-t border-slate-100 pt-3 flex gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
            <p>
              Valid computer-generated receipt under Section 4 of the IT Act, 2000. Contributions to eligible verified NGOs qualify for 50% deduction under Section 80G of the Income Tax Act, 1961.
            </p>
          </div>
        </div>

        {/* 3. STICKY FOOTER ACTIONS */}
        <div className="no-print p-3.5 px-5 bg-slate-50/90 border-t border-slate-200/80 shrink-0 sticky bottom-0 z-20 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#07549A] to-[#0A68BD] hover:from-[#06457E] hover:to-[#07549A] rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
            >
              {downloading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>{downloading ? 'Preparing PDF...' : 'Download 80G PDF'}</span>
            </button>

            {active.donorEmail && (
              <button
                type="button"
                onClick={handleResendEmail}
                disabled={resending}
                className="px-3 py-2 text-xs font-bold text-[#07549A] bg-white border border-slate-200 hover:border-[#07549A]/40 hover:bg-sky-50 rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {resending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Mail className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline">{resending ? 'Sending...' : 'Email Again'}</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-xl hover:bg-slate-100 transition cursor-pointer shadow-2xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
