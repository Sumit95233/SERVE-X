import nodemailer from 'nodemailer';
import { MonetaryDonation } from '../models/MonetaryDonation.js';
import { User } from '../models/User.js';
import { Campaign } from '../models/Campaign.js';
import { NGO } from '../models/NGO.js';
import {
  generateReceiptPdfBuffer,
  saveReceiptPdfToDisk,
  getQuoteForDonation,
  numberToWordsINR,
  computeReceiptHash,
  formatReceiptDateIST,
  INSPIRATIONAL_QUOTES,
} from './pdfReceipt.service.js';

// Safe HTML escaping helper to prevent HTML injection in email bodies
export const escapeHtml = (unsafeText) => {
  if (unsafeText === null || unsafeText === undefined) return '';
  return String(unsafeText)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

// Canonical live production website URLs for user email actions
export const PRODUCTION_CLIENT_URL = 'https://serve-x-sigma.vercel.app';
export const PRODUCTION_API_URL = 'https://serve-x-e2pl.onrender.com/api';

/**
 * Resolves the destination URL for interactive email buttons and links.
 * Real emails sent to donor inboxes always open the live platform, never localhost.
 */
export const resolveEmailClientUrl = (customUrl) => {
  if (customUrl && typeof customUrl === 'string' && customUrl.startsWith('https://') && !customUrl.includes('localhost')) {
    return customUrl.replace(/\/+$/, '');
  }
  const envUrl = process.env.CLIENT_PUBLIC_URL || process.env.CLIENT_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.startsWith('https://') && !envUrl.includes('localhost')) {
    return envUrl.replace(/\/+$/, '');
  }
  return PRODUCTION_CLIENT_URL;
};

/**
 * Resolves the public API URL for direct 1-click PDF receipt download button in emails.
 */
export const resolveEmailApiUrl = () => {
  const envUrl = process.env.API_PUBLIC_URL || process.env.BACKEND_PUBLIC_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.startsWith('https://') && !envUrl.includes('localhost')) {
    return envUrl.replace(/\/+$/, '');
  }
  return PRODUCTION_API_URL;
};

// Cached pooled SMTP transporter to avoid fresh TLS handshakes on every donation
let cachedTransporter = null;
let cachedTransportSignature = null;

const getPooledSmtpTransporter = ({ host, port, secure, user, pass }) => {
  const sig = `${host}:${port}:${secure}:${user}:${pass.slice(0, 4)}:${pass.length}`;
  if (cachedTransporter && cachedTransportSignature === sig) {
    return cachedTransporter;
  }

  if (cachedTransporter) {
    try {
      cachedTransporter.close();
    } catch {
      // ignore close errors
    }
  }

  cachedTransporter = nodemailer.createTransport({
    host,
    port,
    secure,
    pool: true,
    maxConnections: 3,
    maxMessages: 50,
    rateDelta: 1000,
    rateLimit: 5,
    auth: { user, pass },
    tls: {
      rejectUnauthorized: false,
    },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 25000,
  });

  cachedTransportSignature = sig;
  return cachedTransporter;
};

const isRetryableSmtpError = (err) => {
  if (!err) return false;
  const code = String(err.code || '').toUpperCase();
  const msg = String(err.message || '').toLowerCase();
  if (code === 'EAUTH' || msg.includes('invalid login') || msg.includes('username and password not accepted')) {
    return false;
  }
  if (['ETIMEDOUT', 'ECONNECTION', 'ECONNRESET', 'ESOCKET', 'EPIPE', 'EDNS'].includes(code)) {
    return true;
  }
  const responseCode = Number(err.responseCode || 0);
  if (responseCode >= 400 && responseCode < 500) {
    return true;
  }
  return false;
};

const sendMailWithRetry = async (transporter, mailOptions, maxAttempts = 3) => {
  let lastError = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await transporter.sendMail(mailOptions);
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts && isRetryableSmtpError(err)) {
        const delayMs = 800 * attempt;
        console.warn(`[EmailService] Transient SMTP error (${err.code || err.message}). Retrying attempt ${attempt + 1}/${maxAttempts} in ${delayMs}ms...`);
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
};

/**
 * Builds the executive responsive HTML and clean plain-text email content for verified donations.
 */
export const buildThankYouEmailContent = ({
  donorName,
  formattedAmount,
  amountInWords,
  taxDeductionFormatted,
  campaignName,
  ngoName,
  ngoRegNo,
  donationReference,
  paymentId,
  formattedDonationDate,
  donorMessage,
  verificationHash,
  pdfSizeKb,
  clientUrl,
  apiUrl,
  supportEmail,
  quoteObj,
}) => {
  const chosenQuote = quoteObj || INSPIRATIONAL_QUOTES[0];
  const rawDonorName = donorName || 'Generous Supporter';
  const firstName = rawDonorName.trim().split(/\s+/)[0] || 'Friend';
  const rawCampaignName = campaignName || 'Verified Community Cause';
  const rawNgoName = ngoName || 'Serve-X Verified Partner NGO';
  const rawNgoRegNo = ngoRegNo || '';
  const rawReference = donationReference || 'N/A';
  const rawPaymentId = paymentId || 'Verified';
  const rawSupportEmail = supportEmail || 'sumitrajslm2018@gmail.com';
  const rawMessage = (donorMessage || '').trim();

  // Escaped versions exclusively for HTML markup (prevents HTML injection & keeps plain-text clean!)
  const safeDonorName = escapeHtml(rawDonorName);
  const safeCampaignName = escapeHtml(rawCampaignName);
  const safeNgoName = escapeHtml(rawNgoName);
  const safeNgoRegNo = escapeHtml(rawNgoRegNo);
  const safeReference = escapeHtml(rawReference);
  const safePaymentId = escapeHtml(rawPaymentId);
  const safeDate = escapeHtml(formattedDonationDate);
  const safeAmount = escapeHtml(formattedAmount);
  const safeWords = escapeHtml(amountInWords || '');
  const safeTaxDeduction = escapeHtml(taxDeductionFormatted || '');
  const safeSupportEmail = escapeHtml(rawSupportEmail);
  const safeQuoteText = escapeHtml(chosenQuote.quote);
  const safeQuoteAuthor = escapeHtml(chosenQuote.author);
  const safeMessage = escapeHtml(rawMessage);
  const safeHash = escapeHtml(verificationHash || '');

  const resolvedClientUrl = resolveEmailClientUrl(clientUrl);
  const resolvedApiUrl = apiUrl || resolveEmailApiUrl();
  const donationDetailsUrl = `${resolvedClientUrl}/donor/history`;
  const exploreCausesUrl = `${resolvedClientUrl}/campaigns`;
  const directPdfUrl = rawReference && rawReference !== 'N/A'
    ? `${resolvedApiUrl}/payments/${encodeURIComponent(rawReference)}/pdf`
    : donationDetailsUrl;

  const subject = `Thank You, ${firstName}! Your ${formattedAmount} Donation Receipt (#${rawReference}) — ServeX`;
  const preheader = `Payment verified for ${rawNgoName}. Your official Section 80G PDF receipt (#${rawReference}) is attached.`;

  // Clean plain-text version (no HTML entities!)
  const textBody = `Dear ${rawDonorName},

Thank you from all of us at Serve-X! Your generous contribution of ${formattedAmount} has been verified and confirmed.
Your kindness brings hope, dignity, and direct support to families and communities in need.

"${chosenQuote.quote}"
— ${chosenQuote.author}

OFFICIAL DONATION SUMMARY
-----------------------------------------
Verified Amount      : ${formattedAmount}${amountInWords ? ` (${amountInWords})` : ''}
Est. 80G Deduction   : ${taxDeductionFormatted || '50% Eligible under Section 80G'}
Beneficiary NGO      : ${rawNgoName}${rawNgoRegNo ? ` (Reg: ${rawNgoRegNo})` : ''}
Supported Cause      : ${rawCampaignName}
Receipt Reference    : ${rawReference}
Payment ID           : ${rawPaymentId}
Date & Time          : ${formattedDonationDate}
Payment Status       : Verified & Completed via Razorpay Gateway
${verificationHash ? `Verification Digest  : ${verificationHash}\n` : ''}${rawMessage ? `Your Note            : "${rawMessage}"\n` : ''}
OFFICIAL 80G PDF RECEIPT ATTACHED
We have attached your stamped Section 80G Tax Exemption Receipt (ServeX_Receipt_${rawReference}.pdf) for your ITR filing records.

Download Receipt PDF : ${directPdfUrl}
View Donation History: ${donationDetailsUrl}
Explore More Causes  : ${exploreCausesUrl}

With sincere gratitude,
The Serve-X Foundation Team
Bridging Compassion with Verified Action
Chandigarh University Gate No. 4, Mohali
Contact: +91 95233 34322 | Email: ${rawSupportEmail}
`;

  const htmlBody = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>${escapeHtml(subject)}</title>
  <style>
    body { margin: 0; padding: 0; background-color: #EEF3F9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; }
    table { border-collapse: collapse; }
    a { color: inherit; }
    @media only screen and (max-width: 600px) {
      .email-container { width: 100% !important; border-radius: 12px !important; }
      .px-mobile { padding-left: 20px !important; padding-right: 20px !important; }
      .stack-col { display: block !important; width: 100% !important; text-align: left !important; padding: 8px 0 !important; }
      .hero-amount { font-size: 28px !important; }
      .btn-full { display: block !important; width: 100% !important; box-sizing: border-box !important; margin-right: 0 !important; margin-bottom: 10px !important; text-align: center !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 24px 10px; background-color: #EEF3F9;">
  <!-- Hidden Preview Preheader -->
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; font-size: 1px; line-height: 1px; color: #EEF3F9;">
    ${escapeHtml(preheader)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;
  </div>

  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#EEF3F9" style="background-color: #EEF3F9;">
    <tr>
      <td align="center">
        <table role="presentation" class="email-container" width="620" border="0" cellspacing="0" cellpadding="0" bgcolor="#FFFFFF" style="max-width: 620px; width: 100%; background-color: #FFFFFF; border-radius: 20px; border: 1px solid #DCE5F0; overflow: hidden; box-shadow: 0 12px 32px rgba(11,31,51,0.08);">

          <!-- 1. EXECUTIVE MIDNIGHT-NAVY HEADER -->
          <tr>
            <td class="px-mobile" bgcolor="#0B1F33" style="padding: 28px 36px; background-color: #0B1F33; background-image: linear-gradient(135deg, #0B1F33 0%, #07549A 100%); border-bottom: 4px solid #059669;">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td valign="middle">
                    <a href="${resolvedClientUrl}" style="text-decoration: none; display: inline-block;">
                      <span style="font-size: 27px; font-weight: 900; color: #FFFFFF; letter-spacing: -0.6px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;">Serve<span style="color: #34D399;">X</span></span>
                    </a>
                    <div style="font-size: 12px; color: #CBD5E1; margin-top: 3px; font-weight: 500;">
                      Verified Humanitarian Giving Platform
                    </div>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display: inline-block; background-color: #064E3B; border: 1px solid #10B981; color: #6EE7B7; font-size: 10px; font-weight: 800; padding: 6px 12px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.7px;">
                      &#10003; Verified 80G
                    </span>
                    <div style="font-size: 11px; color: #94A3B8; margin-top: 6px; font-family: 'Courier New', Courier, monospace; font-weight: 700;">
                      ${safeReference}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 2. CELEBRATORY GREETING -->
          <tr>
            <td class="px-mobile" style="padding: 34px 36px 20px 36px; color: #0F172A;">
              <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 16px;">
                <tr>
                  <td bgcolor="#ECFDF5" style="width: 44px; height: 44px; border-radius: 50%; background-color: #ECFDF5; border: 2px solid #A7F3D0; text-align: center; vertical-align: middle; font-size: 22px; color: #059669; font-weight: bold;">
                    &#10003;
                  </td>
                  <td style="padding-left: 14px; vertical-align: middle;">
                    <div style="font-size: 11px; font-weight: 800; color: #059669; text-transform: uppercase; letter-spacing: 0.8px;">
                      Payment Confirmed &amp; Receipt Issued
                    </div>
                    <h1 style="margin: 2px 0 0 0; font-size: 23px; font-weight: 900; color: #0B1F33; line-height: 1.25;">
                      Thank you, ${safeDonorName}!
                    </h1>
                  </td>
                </tr>
              </table>

              <p style="margin: 0; font-size: 15px; color: #475569; line-height: 1.65;">
                Your generous contribution has been successfully verified and allocated toward <strong style="color: #0B1F33;">${safeNgoName}</strong>. Every rupee helps deliver dignity, essential resources, and lasting impact on the ground.
              </p>
            </td>
          </tr>

          <!-- 3. SPLIT AMOUNT & 80G SAVINGS HIGHLIGHT CARD -->
          <tr>
            <td class="px-mobile" style="padding: 0 36px 24px 36px;">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#F0FDF4" style="background-color: #F0FDF4; border: 1px solid #86EFAC; border-radius: 16px; overflow: hidden;">
                <tr>
                  <td class="stack-col" width="63%" valign="middle" style="padding: 20px 22px;">
                    <div style="font-size: 10px; font-weight: 800; color: #047857; text-transform: uppercase; letter-spacing: 0.8px;">
                      Verified Contribution
                    </div>
                    <div class="hero-amount" style="font-size: 32px; font-weight: 900; color: #064E3B; letter-spacing: -0.5px; margin-top: 4px; font-variant-numeric: tabular-nums;">
                      ${safeAmount}
                    </div>
                    ${safeWords ? `<div style="font-size: 11px; color: #065F46; font-style: italic; margin-top: 4px;">${safeWords}</div>` : ''}
                  </td>
                  <td class="stack-col" width="37%" valign="middle" bgcolor="#0F2942" style="padding: 20px 20px; background-color: #0F2942; text-align: right;">
                    <div style="font-size: 10px; font-weight: 800; color: #34D399; text-transform: uppercase; letter-spacing: 0.6px;">
                      Est. 80G Savings
                    </div>
                    <div style="font-size: 20px; font-weight: 900; color: #FFFFFF; margin-top: 4px; font-variant-numeric: tabular-nums;">
                      ${safeTaxDeduction || '50% Eligible'}
                    </div>
                    <div style="font-size: 10px; color: #94A3B8; margin-top: 4px;">
                      Income Tax Act, 1961
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 4. COMPLETE RECEIPT LEDGER TABLE -->
          <tr>
            <td class="px-mobile" style="padding: 0 36px 24px 36px;">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#F8FAFC" style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 14px; overflow: hidden;">
                <tr>
                  <td colspan="2" bgcolor="#F1F5F9" style="padding: 10px 20px; background-color: #F1F5F9; border-bottom: 1px solid #E2E8F0; font-size: 11px; font-weight: 800; color: #334155; text-transform: uppercase; letter-spacing: 0.7px;">
                    Official Receipt Ledger
                  </td>
                </tr>
                <tr>
                  <td style="padding: 11px 20px; font-size: 13px; color: #64748B; border-bottom: 1px solid #E2E8F0;" width="38%">Beneficiary NGO</td>
                  <td align="right" style="padding: 11px 20px; font-size: 13px; color: #0B1F33; font-weight: 700; border-bottom: 1px solid #E2E8F0;">${safeNgoName}</td>
                </tr>
                ${safeNgoRegNo ? `
                <tr>
                  <td style="padding: 11px 20px; font-size: 13px; color: #64748B; border-bottom: 1px solid #E2E8F0;">NGO Reg. / DARPAN</td>
                  <td align="right" style="padding: 11px 20px; font-size: 12px; color: #334155; font-weight: 700; font-family: 'Courier New', Courier, monospace; border-bottom: 1px solid #E2E8F0;">${safeNgoRegNo}</td>
                </tr>` : ''}
                <tr>
                  <td style="padding: 11px 20px; font-size: 13px; color: #64748B; border-bottom: 1px solid #E2E8F0;">Supported Cause</td>
                  <td align="right" style="padding: 11px 20px; font-size: 13px; color: #0F172A; font-weight: 600; border-bottom: 1px solid #E2E8F0;">${safeCampaignName}</td>
                </tr>
                <tr>
                  <td style="padding: 11px 20px; font-size: 13px; color: #64748B; border-bottom: 1px solid #E2E8F0;">Receipt Number</td>
                  <td align="right" style="padding: 11px 20px; border-bottom: 1px solid #E2E8F0;">
                    <span style="background-color: #E2E8F0; color: #0B1F33; padding: 3px 8px; border-radius: 6px; font-size: 12px; font-weight: 800; font-family: 'Courier New', Courier, monospace;">${safeReference}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 11px 20px; font-size: 13px; color: #64748B; border-bottom: 1px solid #E2E8F0;">Razorpay Payment ID</td>
                  <td align="right" style="padding: 11px 20px; font-size: 12px; color: #07549A; font-weight: 700; font-family: 'Courier New', Courier, monospace; border-bottom: 1px solid #E2E8F0;">${safePaymentId}</td>
                </tr>
                <tr>
                  <td style="padding: 11px 20px; font-size: 13px; color: #64748B;${safeHash ? ' border-bottom: 1px solid #E2E8F0;' : ''}">Date &amp; Time</td>
                  <td align="right" style="padding: 11px 20px; font-size: 13px; color: #0F172A; font-weight: 500;${safeHash ? ' border-bottom: 1px solid #E2E8F0;' : ''}">${safeDate}</td>
                </tr>
                ${safeHash ? `
                <tr>
                  <td style="padding: 11px 20px; font-size: 12px; color: #64748B;">SHA-256 Digest</td>
                  <td align="right" style="padding: 11px 20px; font-size: 11px; color: #059669; font-weight: 800; font-family: 'Courier New', Courier, monospace;">${safeHash}</td>
                </tr>` : ''}
              </table>
            </td>
          </tr>

          ${safeMessage ? `
          <!-- OPTIONAL DONOR NOTE -->
          <tr>
            <td class="px-mobile" style="padding: 0 36px 22px 36px;">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#FFFBEB" style="background-color: #FFFBEB; border: 1px solid #FDE68A; border-radius: 12px;">
                <tr>
                  <td style="padding: 14px 18px; font-size: 13px; color: #78350F; line-height: 1.5;">
                    <strong style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px; color: #92400E;">Your Message to the NGO:</strong><br>
                    &ldquo;${safeMessage}&rdquo;
                  </td>
                </tr>
              </table>
            </td>
          </tr>` : ''}

          <!-- 5. MATCHING INSPIRATIONAL QUOTE -->
          <tr>
            <td class="px-mobile" style="padding: 0 36px 24px 36px;">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#F0F9FF" style="background-color: #F0F9FF; background-image: linear-gradient(135deg, #ECFDF5 0%, #E0F2FE 100%); border-left: 4px solid #0284C7; border-radius: 12px;">
                <tr>
                  <td style="padding: 18px 22px;">
                    <div style="font-size: 15px; font-style: italic; color: #0C4A6E; line-height: 1.6; font-weight: 500;">
                      &ldquo;${safeQuoteText}&rdquo;
                    </div>
                    <div style="font-size: 12px; font-weight: 800; color: #0284C7; margin-top: 6px;">
                      &mdash; ${safeQuoteAuthor}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 6. OFFICIAL PDF ATTACHMENT CALLOUT -->
          <tr>
            <td class="px-mobile" style="padding: 0 36px 26px 36px;">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#F0FDF4" style="background-color: #F0FDF4; border: 1.5px dashed #059669; border-radius: 14px;">
                <tr>
                  <td width="52" align="center" valign="middle" style="padding: 16px 0 16px 16px;">
                    <div style="width: 38px; height: 38px; border-radius: 10px; background-color: #059669; color: #FFFFFF; font-size: 11px; font-weight: 900; text-align: center; line-height: 38px; letter-spacing: 0.4px;">
                      PDF
                    </div>
                  </td>
                  <td style="padding: 16px 18px 16px 12px;">
                    <div style="font-size: 14px; font-weight: 800; color: #064E3B;">
                      Official Section 80G Receipt Attached
                    </div>
                    <div style="font-size: 12px; color: #047857; margin-top: 3px; line-height: 1.45;">
                      <strong>ServeX_Receipt_${safeReference}.pdf</strong>${pdfSizeKb ? ` (${escapeHtml(pdfSizeKb)} KB)` : ''} is attached to this email with our digital verification seal for your ITR tax filing.
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 7. DUAL ACTION BUTTONS -->
          <tr>
            <td class="px-mobile" style="padding: 0 36px 28px 36px;">
              <table role="presentation" border="0" cellspacing="0" cellpadding="0" width="100%">
                <tr>
                  <td>
                    <a href="${directPdfUrl}" class="btn-full" style="background-color: #07549A; color: #FFFFFF; font-size: 14px; font-weight: 700; padding: 13px 22px; border-radius: 10px; text-decoration: none; display: inline-block; margin-right: 10px; margin-bottom: 8px;">
                      &#11015; Download 80G PDF
                    </a>
                    <a href="${donationDetailsUrl}" class="btn-full" style="background-color: #059669; color: #FFFFFF; font-size: 14px; font-weight: 700; padding: 13px 22px; border-radius: 10px; text-decoration: none; display: inline-block; margin-right: 10px; margin-bottom: 8px;">
                      Donation History
                    </a>
                    <a href="${exploreCausesUrl}" class="btn-full" style="background-color: #FFFFFF; color: #0B1F33; border: 1px solid #CBD5E1; font-size: 13px; font-weight: 700; padding: 12px 18px; border-radius: 10px; text-decoration: none; display: inline-block; margin-bottom: 8px;">
                      Explore Causes &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 8. WHAT HAPPENS NEXT TIMELINE -->
          <tr>
            <td class="px-mobile" style="padding: 0 36px 28px 36px;">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="border-top: 1px solid #E2E8F0; padding-top: 18px;">
                <tr>
                  <td colspan="3" style="padding-top: 18px; padding-bottom: 12px; font-size: 11px; font-weight: 800; color: #64748B; text-transform: uppercase; letter-spacing: 0.7px;">
                    What Happens Next
                  </td>
                </tr>
                <tr>
                  <td class="stack-col" width="33%" valign="top" style="padding-right: 10px;">
                    <div style="font-size: 12px; font-weight: 800; color: #059669;">1. Payment Verified</div>
                    <div style="font-size: 11px; color: #64748B; margin-top: 3px; line-height: 1.45;">Logged securely via Razorpay with 256-bit audit trail.</div>
                  </td>
                  <td class="stack-col" width="33%" valign="top" style="padding: 0 8px;">
                    <div style="font-size: 12px; font-weight: 800; color: #07549A;">2. Direct Allocation</div>
                    <div style="font-size: 11px; color: #64748B; margin-top: 3px; line-height: 1.45;">Directed straight to ${safeNgoName} relief programs.</div>
                  </td>
                  <td class="stack-col" width="33%" valign="top" style="padding-left: 10px;">
                    <div style="font-size: 12px; font-weight: 800; color: #0B1F33;">3. Tax Filing Ready</div>
                    <div style="font-size: 11px; color: #64748B; margin-top: 3px; line-height: 1.45;">Keep the attached PDF for your 80G tax exemption claim.</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 9. FOOTER -->
          <tr>
            <td class="px-mobile" bgcolor="#F8FAFC" style="padding: 24px 36px; background-color: #F8FAFC; border-top: 1px solid #E2E8F0; text-align: center; font-size: 12px; color: #64748B; line-height: 1.65;">
              <p style="margin: 0 0 6px 0; font-weight: 700; color: #0B1F33;">
                ServeX Foundation India &bull; Bridging Compassion with Verified Action
              </p>
              <p style="margin: 0 0 8px 0;">
                Chandigarh University Gate No. 4, Mohali, Punjab &bull; +91 95233 34322
              </p>
              <p style="margin: 0;">
                Need help? Reply to <a href="mailto:${safeSupportEmail}" style="color: #07549A; text-decoration: none; font-weight: 700;">${safeSupportEmail}</a> &bull;
                <a href="${resolvedClientUrl}/privacy-policy" style="color: #64748B; text-decoration: underline;">Privacy</a> &bull;
                <a href="${resolvedClientUrl}/terms" style="color: #64748B; text-decoration: underline;">Terms</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, preheader, textBody, htmlBody };
};

/**
 * Sends a verified donation thank-you email with the matching executive 80G PDF receipt attached.
 * Uses pooled SMTP + automatic retry with backoff. Idempotent unless forceResend=true.
 */
export const sendDonationThankYouEmail = async (donationId, { forceResend = false } = {}) => {
  try {
    if (!donationId) return { success: false, reason: 'MISSING_DONATION_ID' };

    const donation = await MonetaryDonation.findById(donationId)
      .populate('campaignId', 'title')
      .populate('ngoId', 'organizationName registrationNumber city state')
      .populate('donorId', 'fullName email isPublicDonor emailPreferences');

    if (!donation) {
      return { success: false, reason: 'DONATION_NOT_FOUND' };
    }

    if (donation.paymentStatus !== 'successful') {
      return { success: false, reason: 'PAYMENT_NOT_VERIFIED' };
    }

    const idempotencyKey = `email_receipt_${donation.receiptNumber || donation._id}`;

    // Strict idempotency guard for automatic sends (bypassed only on explicit user resend)
    if (!forceResend && donation.emailDeliveryStatus === 'sent') {
      return {
        success: true,
        status: donation.emailDeliveryStatus,
        deliveryId: donation.emailDeliveryId,
        alreadyProcessed: true,
      };
    }

    // Respect donor notification opt-out on automatic sends
    if (!forceResend && donation.donorId && donation.donorId.emailPreferences) {
      if (donation.donorId.emailPreferences.donationReceipts === false) {
        donation.emailDeliveryStatus = 'skipped';
        donation.idempotencyKey = idempotencyKey;
        await donation.save();
        return { success: true, status: 'skipped', reason: 'USER_OPTED_OUT' };
      }
    }

    const recipientEmail = (donation.donorEmail || donation.donorId?.email || '').trim();
    if (!recipientEmail || !recipientEmail.includes('@')) {
      donation.emailDeliveryStatus = 'failed';
      donation.emailError = 'Invalid recipient email address';
      donation.idempotencyKey = idempotencyKey;
      await donation.save();
      return { success: false, reason: 'INVALID_RECIPIENT_EMAIL' };
    }

    const donorName = donation.donorName || donation.donorId?.fullName || 'Generous Supporter';
    const campaignName = donation.campaignId?.title || 'Verified Community Cause';
    const ngoName = donation.ngoId?.organizationName || 'Serve-X Verified Partner NGO';
    const ngoRegNo = donation.ngoId?.registrationNumber || '';
    const amountVal = Number(donation.amount || 0);
    const formattedAmount = `₹${amountVal.toLocaleString('en-IN')}`;
    const taxDeductionFormatted = `₹${Math.round(amountVal * 0.5).toLocaleString('en-IN')}`;
    const amountInWords = numberToWordsINR(amountVal);
    const formattedDate = formatReceiptDateIST(donation.createdAt);
    const verificationHash = computeReceiptHash(donation);
    const clientUrl = resolveEmailClientUrl(process.env.CLIENT_PUBLIC_URL || process.env.CLIENT_URL);
    const apiUrl = resolveEmailApiUrl();

    // Read SMTP credentials strictly from environment variables (never hardcoded!)
    const smtpHost = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
    const smtpPort = parseInt(process.env.SMTP_PORT || '465', 10);
    const isSecure = smtpPort === 465 || process.env.SMTP_SECURE === 'true';
    const smtpUser = (process.env.SMTP_USER || '').trim();
    const cleanPass = (process.env.SMTP_PASS || '').replace(/\s+/g, '').replace(/^"|"$/g, '');
    const emailFrom =
      (process.env.EMAIL_FROM || '').replace(/^"|"$/g, '').trim() ||
      (smtpUser ? `Serve-X <${smtpUser}>` : 'Serve-X <noreply@servex.org>');
    const supportEmail =
      (process.env.EMAIL_REPLY_TO || '').replace(/^"|"$/g, '').trim() || 'sumitrajslm2018@gmail.com';

    // Select deterministic quote so email, modal, and PDF match identically
    const chosenQuote = getQuoteForDonation(donation);

    // 1. GENERATE EXECUTIVE SECTION 80G RECEIPT PDF BUFFER
    let pdfBuffer = null;
    let filename = `ServeX_Receipt_${donation.receiptNumber || donation._id}.pdf`;
    let filePath = null;

    try {
      const saved = await saveReceiptPdfToDisk(donation, { quoteObj: chosenQuote });
      filePath = saved.filePath;
      filename = saved.filename;
      pdfBuffer = saved.buffer;
      donation.receiptPdfPath = filePath;
    } catch (pdfDiskErr) {
      console.warn('[EmailService] Disk write skipped, using in-memory PDF buffer:', pdfDiskErr.message);
      pdfBuffer = await generateReceiptPdfBuffer(donation, { quoteObj: chosenQuote });
    }

    const pdfSizeKb = Math.max(1, Math.round(pdfBuffer.length / 1024));

    const { subject, textBody, htmlBody } = buildThankYouEmailContent({
      donorName,
      formattedAmount,
      amountInWords,
      taxDeductionFormatted,
      campaignName,
      ngoName,
      ngoRegNo,
      donationReference: donation.receiptNumber || `DON_${donation._id}`,
      paymentId: donation.razorpayPaymentId || 'Verified',
      formattedDonationDate: formattedDate,
      donorMessage: donation.donorMessage,
      verificationHash,
      pdfSizeKb,
      clientUrl,
      apiUrl,
      supportEmail,
      quoteObj: chosenQuote,
    });

    let deliveryId = null;
    let deliveryStatus = 'pending';

    // Provider 1: Resend HTTP API
    if (
      process.env.EMAIL_PROVIDER === 'resend' &&
      process.env.EMAIL_API_KEY &&
      !process.env.EMAIL_API_KEY.includes('YOUR_')
    ) {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.EMAIL_API_KEY}`,
        },
        body: JSON.stringify({
          from: emailFrom,
          to: [recipientEmail],
          reply_to: supportEmail,
          subject,
          text: textBody,
          html: htmlBody,
          attachments: [
            {
              filename,
              content: pdfBuffer.toString('base64'),
            },
          ],
          headers: {
            'X-Entity-Ref-ID': forceResend ? `${idempotencyKey}_${Date.now()}` : idempotencyKey,
          },
        }),
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData?.message || 'Resend API rejected message');
      }

      deliveryId = resData.id || `resend_${Date.now()}`;
      deliveryStatus = 'sent';
    }
    // Provider 2: Pooled SMTP Transport via Nodemailer (with retry backoff)
    else if (process.env.NODE_ENV !== 'test' && cleanPass && smtpUser && !smtpHost.includes('YOUR_')) {
      const transporter = getPooledSmtpTransporter({
        host: smtpHost,
        port: smtpPort,
        secure: isSecure,
        user: smtpUser,
        pass: cleanPass,
      });

      console.log(`[EmailService] Dispatching receipt email to ${recipientEmail} via pooled SMTP (${smtpHost}:${smtpPort})...`);

      const uniqueMsgId = forceResend
        ? `<${idempotencyKey}_${Date.now()}@servex.org>`
        : `<${idempotencyKey}@servex.org>`;

      const info = await sendMailWithRetry(transporter, {
        from: emailFrom,
        to: recipientEmail,
        replyTo: supportEmail,
        subject,
        text: textBody,
        html: htmlBody,
        messageId: uniqueMsgId,
        attachments: [
          {
            filename,
            content: pdfBuffer,
            contentType: 'application/pdf',
          },
        ],
      });

      deliveryId = info.messageId || `smtp_${Date.now()}`;
      deliveryStatus = 'sent';
      console.log(`[EmailService] Email delivered to ${recipientEmail} (${pdfSizeKb} KB PDF attached). ID: ${deliveryId}`);
    }
    // Provider 3: Safe simulation fallback (test/unconfigured local environment)
    else {
      if (process.env.NODE_ENV === 'production') {
        console.warn('[EmailService] WARNING: SMTP_USER/SMTP_PASS or Resend API key missing in production environment! Falling back to simulation.');
      }
      deliveryId = `sim_msg_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      deliveryStatus = 'simulated';

      if (process.env.NODE_ENV !== 'test') {
        console.log(`[EmailService] Simulated thank-you email for ${recipientEmail} (Ref: ${donation.receiptNumber}, Amount: ${formattedAmount}, ID: ${deliveryId})`);
      }
    }

    donation.emailDeliveryStatus = deliveryStatus;
    donation.emailDeliveryId = deliveryId;
    donation.emailSentAt = new Date();
    donation.idempotencyKey = idempotencyKey;
    donation.emailError = null;
    await donation.save();

    return {
      success: true,
      status: deliveryStatus,
      deliveryId,
      recipient: recipientEmail,
      receiptPdfPath: filePath,
      pdfSizeKb,
    };
  } catch (err) {
    console.error('[EmailService Error]', err.message);

    try {
      await MonetaryDonation.findByIdAndUpdate(donationId, {
        emailDeliveryStatus: 'failed',
        emailError: err.message,
      });
    } catch (saveErr) {
      console.error('[EmailService Save Error]', saveErr);
    }

    return {
      success: false,
      reason: err.message,
    };
  }
};
