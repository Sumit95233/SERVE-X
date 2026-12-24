import PDFDocument from 'pdfkit';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

// Clean truncation helper to ensure strings never overflow their allocated width
export const truncate = (str, maxChars = 35) => {
  if (!str) return 'N/A';
  const clean = String(str).trim();
  return clean.length > maxChars ? clean.slice(0, maxChars - 2) + '..' : clean;
};

// Number to words converter for Indian Rupee denominations
export const numberToWordsINR = (num) => {
  const a = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const n = Math.floor(Math.abs(Number(num) || 0));
  if (n === 0) return 'Zero Rupees Only';

  const convertLessThanOneThousand = (val) => {
    let str = '';
    if (val >= 100) {
      str += a[Math.floor(val / 100)] + ' Hundred ';
      val %= 100;
    }
    if (val >= 20) {
      str += b[Math.floor(val / 10)] + (val % 10 !== 0 ? ' ' + a[val % 10] : '') + ' ';
    } else if (val > 0) {
      str += a[val] + ' ';
    }
    return str.trim();
  };

  let words = '';
  const crore = Math.floor(n / 10000000);
  const remainderCrore = n % 10000000;
  const lakh = Math.floor(remainderCrore / 100000);
  const remainderLakh = remainderCrore % 100000;
  const thousand = Math.floor(remainderLakh / 1000);
  const remainderThousand = remainderLakh % 1000;

  if (crore > 0) words += convertLessThanOneThousand(crore) + ' Crore ';
  if (lakh > 0) words += convertLessThanOneThousand(lakh) + ' Lakh ';
  if (thousand > 0) words += convertLessThanOneThousand(thousand) + ' Thousand ';
  if (remainderThousand > 0) words += convertLessThanOneThousand(remainderThousand);

  return `${words.trim()} Rupees Only`;
};

export const INSPIRATIONAL_QUOTES = [
  {
    quote: 'No one has ever become poor by giving.',
    author: 'Anne Frank',
  },
  {
    quote: 'We make a living by what we get, but we make a life by what we give.',
    author: 'Winston Churchill',
  },
  {
    quote: 'The simplest acts of kindness are by far more powerful than a thousand heads bowing in prayer.',
    author: 'Mahatma Gandhi',
  },
  {
    quote: 'Giving is not just about making a donation. It is about making a difference.',
    author: 'Kathy Calvin',
  },
  {
    quote: 'It is not how much we give but how much love we put into giving.',
    author: 'Mother Teresa',
  },
];

/**
 * Deterministic quote selector so email, modal, and PDF receipt always display the exact same quote.
 */
export const getQuoteForDonation = (donation) => {
  const seed = String(donation?.receiptNumber || donation?._id || 'servex');
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return INSPIRATIONAL_QUOTES[hash % INSPIRATIONAL_QUOTES.length];
};

/**
 * Deterministic SHA-256 verification digest printed on the digital seal and receipt UI.
 */
export const computeReceiptHash = (donation) => {
  const payload = [
    donation?.receiptNumber || '',
    donation?.razorpayPaymentId || '',
    donation?.razorpayOrderId || '',
    String(donation?.amount || 0),
  ].join('|');
  return crypto.createHash('sha256').update(payload).digest('hex').slice(0, 16).toUpperCase();
};

/**
 * Formats a date nicely in IST for official Indian tax receipts.
 */
export const formatReceiptDateIST = (dateInput) => {
  const date = dateInput ? new Date(dateInput) : new Date();
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  const datePart = safeDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
  const timePart = safeDate.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  });
  return `${datePart}, ${timePart.toUpperCase()} IST`;
};

/**
 * Draws a crisp vector ServeX heart emblem inside a rounded emerald badge.
 */
const drawServeXEmblem = (doc, x, y, size = 34) => {
  doc.save();
  doc.roundedRect(x, y, size, size, 8).fill('#059669');
  // Subtle inner highlight border
  doc.roundedRect(x + 1, y + 1, size - 2, size - 2, 7).lineWidth(0.7).stroke('#34D399');

  // Vector heart centered in the badge
  const cx = x + size / 2;
  const cy = y + size / 2 + 1;
  const s = size * 0.28;
  doc.moveTo(cx, cy + s * 1.05);
  doc.bezierCurveTo(cx - s * 1.45, cy + s * 0.15, cx - s * 1.55, cy - s * 1.05, cx, cy - s * 0.35);
  doc.bezierCurveTo(cx + s * 1.55, cy - s * 1.05, cx + s * 1.45, cy + s * 0.15, cx, cy + s * 1.05);
  doc.fill('#FFFFFF');
  doc.restore();
};

/**
 * Draws subtle certificate corner brackets around the page frame.
 */
const drawCornerTicks = (doc, x, y, w, h, len = 14) => {
  doc.save();
  doc.lineWidth(2).strokeColor('#059669');
  // Top-left
  doc.moveTo(x, y + len).lineTo(x, y).lineTo(x + len, y).stroke();
  // Top-right
  doc.moveTo(x + w - len, y).lineTo(x + w, y).lineTo(x + w, y + len).stroke();
  // Bottom-left
  doc.moveTo(x, y + h - len).lineTo(x, y + h).lineTo(x + len, y + h).stroke();
  // Bottom-right
  doc.moveTo(x + w - len, y + h).lineTo(x + w, y + h).lineTo(x + w, y + h - len).stroke();
  doc.restore();
};

/**
 * Generates an executive single-page A4 Section 80G donation receipt PDF buffer using PDFKit.
 */
export const generateReceiptPdfBuffer = async (donation, options = {}) => {
  return new Promise((resolve, reject) => {
    try {
      const receiptNumber = donation.receiptNumber || 'SRVX-RECEIPT';
      const issueDateStr = formatReceiptDateIST(donation.createdAt || donation.donationDate);
      const quoteObj = options.quoteObj || getQuoteForDonation(donation);
      const verificationHash = computeReceiptHash(donation);
      const amountVal = Number(donation.amount || 0);
      const formattedAmount = amountVal.toLocaleString('en-IN');
      const taxDeductionVal = Math.round(amountVal * 0.5);
      const formattedTaxDeduction = taxDeductionVal.toLocaleString('en-IN');
      const amountInWords = numberToWordsINR(amountVal);

      const doc = new PDFDocument({
        size: 'A4',
        margin: 0,
        info: {
          Title: `ServeX Official 80G Receipt - ${receiptNumber}`,
          Author: 'ServeX Foundation India',
          Subject: 'Section 80G Tax Exemption Donation Receipt',
          Keywords: 'Donation, Receipt, ServeX, 80G, NGO, Tax Exemption',
        },
      });

      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', (err) => reject(err));

      const pageWidth = 595.28; // A4 width pt
      const pageHeight = 841.89; // A4 height pt
      const startX = 32;
      const contentWidth = pageWidth - startX * 2; // 531.28 pt

      // 0. CLEAN CERTIFICATE PAGE BACKGROUND & DOUBLE FRAME
      doc.rect(0, 0, pageWidth, pageHeight).fill('#FFFFFF');
      doc.rect(18, 18, pageWidth - 36, pageHeight - 36).lineWidth(0.75).stroke('#CBD5E1');
      doc.rect(22, 22, pageWidth - 44, pageHeight - 44).lineWidth(0.4).stroke('#E2E8F0');
      drawCornerTicks(doc, 18, 18, pageWidth - 36, pageHeight - 36, 15);

      // Faint diagonal security watermark
      doc.save();
      doc.translate(pageWidth / 2, pageHeight / 2 + 20);
      doc.rotate(-30);
      doc.fillOpacity(0.032).fillColor('#0B1F33').font('Helvetica-Bold').fontSize(54);
      doc.text('SERVEX VERIFIED', -260, -24, { width: 520, align: 'center', lineBreak: false });
      doc.restore();

      let y = 32;

      // 1. EXECUTIVE MIDNIGHT-NAVY HERO HEADER
      const headerHeight = 84;
      doc.roundedRect(startX, y, contentWidth, headerHeight, 10).fill('#0B1F33');
      // Subtle geometric tonal highlight on right
      doc.save();
      doc.roundedRect(startX, y, contentWidth, headerHeight, 10).clip();
      doc.circle(startX + contentWidth - 40, y + 10, 120).fillOpacity(0.08).fill('#38BDF8');
      doc.circle(startX + 40, y + headerHeight + 20, 90).fillOpacity(0.09).fill('#10B981');
      doc.restore();
      // Clipped emerald bottom accent bar inside header rounded rect
      doc.save();
      doc.roundedRect(startX, y, contentWidth, headerHeight, 10).clip();
      doc.rect(startX, y + headerHeight - 4, contentWidth, 4).fill('#059669');
      doc.restore();

      // Vector logo + brand typography
      drawServeXEmblem(doc, startX + 18, y + 19, 34);
      doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(23).text('Serve', startX + 61, y + 17, { continued: true, lineBreak: false });
      doc.fillColor('#34D399').text('X', { lineBreak: false });

      doc.fillColor('#CBD5E1').font('Helvetica').fontSize(8.2).text(
        'Bridging Compassion with Verified Humanitarian Action',
        startX + 61,
        y + 44,
        { lineBreak: false }
      );
      doc.fillColor('#94A3B8').font('Helvetica').fontSize(7).text(
        'Chandigarh University Gate No. 4, Mohali  •  sumitrajslm2018@gmail.com  •  +91 95233 34322',
        startX + 18,
        y + 64,
        { lineBreak: false }
      );

      // Right: Official Receipt Identifier Box
      const badgeW = 166;
      const badgeX = startX + contentWidth - badgeW - 16;
      doc.roundedRect(badgeX, y + 14, badgeW, 52, 7).fillAndStroke('#132F4C', '#24527A');
      doc.fillColor('#34D399').font('Helvetica-Bold').fontSize(6.8).text(
        'OFFICIAL SECTION 80G RECEIPT',
        badgeX + 8,
        y + 22,
        { width: badgeW - 16, align: 'center', lineBreak: false }
      );
      doc.fillColor('#FFFFFF').font('Courier-Bold').fontSize(9.5).text(
        truncate(receiptNumber, 22),
        badgeX + 8,
        y + 35,
        { width: badgeW - 16, align: 'center', lineBreak: false }
      );
      doc.fillColor('#CBD5E1').font('Helvetica').fontSize(6.8).text(
        issueDateStr,
        badgeX + 8,
        y + 50,
        { width: badgeW - 16, align: 'center', lineBreak: false }
      );

      y += headerHeight + 12;

      // 2. SECTION 80G STATUTORY NOTICE STRIP
      doc.roundedRect(startX, y, contentWidth, 26, 6).fillAndStroke('#ECFDF5', '#A7F3D0');
      doc.rect(startX, y + 1, 4, 24).fill('#059669');
      // Vector checkmark inside circle (standard Helvetica lacks ✓ glyph in WinAnsi)
      doc.circle(startX + 18, y + 13, 5.5).fill('#059669');
      doc.save();
      doc.lineWidth(1.4).lineCap('round').lineJoin('round').strokeColor('#FFFFFF');
      doc.moveTo(startX + 15.2, y + 13.1).lineTo(startX + 17.3, y + 15.1).lineTo(startX + 20.9, y + 10.9).stroke();
      doc.restore();
      doc.fillColor('#065F46').font('Helvetica-Bold').fontSize(7.5).text(
        'STATUTORY TAX BENEFIT: ',
        startX + 29,
        y + 9.2,
        { continued: true, lineBreak: false }
      );
      doc.font('Helvetica').fillColor('#064E3B').text(
        'Eligible for 50% deduction under Section 80G of the Income Tax Act, 1961 (subject to receiving NGO approval).',
        { lineBreak: false }
      );

      y += 38;

      // 3. CONTRIBUTION AMOUNT & 80G SAVINGS SPLIT HERO CARD
      const heroCardH = 72;
      const rightStatW = 186;
      const leftAmtW = contentWidth - rightStatW - 12;

      // Left: Total Verified Contribution
      doc.roundedRect(startX, y, leftAmtW, heroCardH, 8).fillAndStroke('#F0FDF4', '#86EFAC');
      doc.fillColor('#047857').font('Helvetica-Bold').fontSize(7.2).text(
        'TOTAL VERIFIED CONTRIBUTION RECEIVED',
        startX + 16,
        y + 11,
        { lineBreak: false }
      );
      doc.fillColor('#064E3B').font('Helvetica-Bold').fontSize(23).text(
        `Rs. ${formattedAmount}`,
        startX + 16,
        y + 23,
        { lineBreak: false }
      );
      const amtWidth = doc.widthOfString(`Rs. ${formattedAmount}`);
      doc.fillColor('#059669').font('Helvetica-Bold').fontSize(9).text(
        'INR',
        startX + 16 + amtWidth + 6,
        y + 34,
        { lineBreak: false }
      );

      doc.fillColor('#065F46').font('Helvetica-Oblique').fontSize(7.6).text(
        `In Words: ${amountInWords}`,
        startX + 16,
        y + 50,
        { width: leftAmtW - 28, height: 18, ellipsis: true }
      );

      // Right: Estimated 80G Tax Savings Box
      const rightStatX = startX + leftAmtW + 12;
      doc.roundedRect(rightStatX, y, rightStatW, heroCardH, 8).fill('#0F2942');
      doc.rect(rightStatX, y, rightStatW, 3).fill('#34D399');
      doc.fillColor('#34D399').font('Helvetica-Bold').fontSize(6.8).text(
        'EST. 80G TAX DEDUCTION (50%)',
        rightStatX + 14,
        y + 12,
        { width: rightStatW - 28, lineBreak: false }
      );
      doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(18).text(
        `Rs. ${formattedTaxDeduction}`,
        rightStatX + 14,
        y + 25,
        { width: rightStatW - 28, lineBreak: false }
      );
      doc.fillColor('#CBD5E1').font('Helvetica').fontSize(6.8).text(
        'Retain this PDF for your ITR filing',
        rightStatX + 14,
        y + 50,
        { width: rightStatW - 28, lineBreak: false }
      );

      y += heroCardH + 14;

      // 4. TWO-COLUMN DETAILS CARDS (DONOR & BENEFICIARY NGO)
      const colGap = 12;
      const colW = (contentWidth - colGap) / 2;
      const infoCardH = 114;

      // Left Card: Donor Details
      doc.roundedRect(startX, y, colW, infoCardH, 8).fillAndStroke('#F8FAFC', '#DCE4EE');
      doc.save();
      doc.roundedRect(startX, y, colW, infoCardH, 8).clip();
      doc.rect(startX, y, colW, 24).fill('#07549A');
      doc.restore();
      doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(8).text('DONOR DETAILS', startX + 12, y + 8, { lineBreak: false });

      const addKeyValueRow = (baseX, rowY, label, val, valueColor = '#0F172A', maxChars = 30) => {
        doc.fillColor('#64748B').font('Helvetica').fontSize(7.4).text(label, baseX + 12, rowY, { width: 78, lineBreak: false });
        doc.fillColor(valueColor).font('Helvetica-Bold').fontSize(7.4).text(
          truncate(val, maxChars),
          baseX + 90,
          rowY,
          { width: colW - 102, lineBreak: false }
        );
      };

      const donorDisplayName = donation.isAnonymous
        ? `${donation.donorName || 'Generous Supporter'} (Anon. Public)`
        : donation.donorName || 'Generous Supporter';

      let ly = y + 32;
      addKeyValueRow(startX, ly, 'Full Name:', donorDisplayName, '#0F172A', 30); ly += 19;
      doc.moveTo(startX + 12, ly - 5).lineTo(startX + colW - 12, ly - 5).lineWidth(0.4).stroke('#E2E8F0');
      addKeyValueRow(startX, ly, 'Email Address:', donation.donorEmail || 'Not Provided', '#07549A', 31); ly += 19;
      doc.moveTo(startX + 12, ly - 5).lineTo(startX + colW - 12, ly - 5).lineWidth(0.4).stroke('#E2E8F0');
      addKeyValueRow(startX, ly, 'Phone Number:', donation.donorPhone?.trim() || 'Not Provided', '#0F172A', 26); ly += 19;
      doc.moveTo(startX + 12, ly - 5).lineTo(startX + colW - 12, ly - 5).lineWidth(0.4).stroke('#E2E8F0');
      addKeyValueRow(startX, ly, 'Contribution:', 'Verified Monetary Donation', '#059669', 28);

      // Right Card: Beneficiary NGO Details
      const rx = startX + colW + colGap;
      doc.roundedRect(rx, y, colW, infoCardH, 8).fillAndStroke('#F8FAFC', '#DCE4EE');
      doc.save();
      doc.roundedRect(rx, y, colW, infoCardH, 8).clip();
      doc.rect(rx, y, colW, 24).fill('#047857');
      doc.restore();
      doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(8).text('BENEFICIARY NGO DETAILS', rx + 12, y + 8, { lineBreak: false });

      const ngoName = donation.ngoId?.organizationName || donation.ngo?.organizationName || 'Serve-X Verified Partner NGO';
      const regNo = donation.ngoId?.registrationNumber || donation.ngo?.registrationNumber || 'Verified Partner Record';
      const city = donation.ngoId?.city || donation.ngo?.city || '';
      const state = donation.ngoId?.state || donation.ngo?.state || '';
      const jurisdiction = [city, state].filter(Boolean).join(', ') || 'India';

      let ry = y + 32;
      addKeyValueRow(rx, ry, 'Organization:', ngoName, '#0F172A', 29); ry += 19;
      doc.moveTo(rx + 12, ry - 5).lineTo(rx + colW - 12, ry - 5).lineWidth(0.4).stroke('#E2E8F0');
      addKeyValueRow(rx, ry, 'Reg. / DARPAN:', regNo, '#0F172A', 28); ry += 19;
      doc.moveTo(rx + 12, ry - 5).lineTo(rx + colW - 12, ry - 5).lineWidth(0.4).stroke('#E2E8F0');
      addKeyValueRow(rx, ry, 'Location:', jurisdiction, '#0F172A', 28); ry += 19;
      doc.moveTo(rx + 12, ry - 5).lineTo(rx + colW - 12, ry - 5).lineWidth(0.4).stroke('#E2E8F0');
      addKeyValueRow(rx, ry, 'Verification:', 'NITI Aayog / ServeX Verified', '#059669', 28);

      y += infoCardH + 12;

      // 5. FULL-WIDTH SUPPORTED CAUSE / CAMPAIGN CARD
      const campaignTitle =
        donation.campaignId?.title ||
        donation.campaign?.title ||
        'Direct Community & Humanitarian Welfare Support';
      const cleanMessage = (donation.donorMessage || '').trim();
      const causeCardH = cleanMessage ? 64 : 46;

      doc.roundedRect(startX, y, contentWidth, causeCardH, 8).fillAndStroke('#F8FAFC', '#DCE4EE');
      doc.save();
      doc.roundedRect(startX, y, contentWidth, causeCardH, 8).clip();
      doc.rect(startX, y, 4.5, causeCardH).fill('#07549A');
      doc.restore();

      doc.fillColor('#64748B').font('Helvetica-Bold').fontSize(6.8).text(
        'SUPPORTED CAUSE / CAMPAIGN INITIATIVE',
        startX + 14,
        y + 8,
        { lineBreak: false }
      );
      doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(9.2).text(
        truncate(campaignTitle, 82),
        startX + 14,
        y + 20,
        { width: contentWidth - 28, lineBreak: false }
      );

      if (cleanMessage) {
        doc.moveTo(startX + 14, y + 38).lineTo(startX + contentWidth - 14, y + 38).lineWidth(0.4).stroke('#E2E8F0');
        doc.fillColor('#475569').font('Helvetica-Oblique').fontSize(7.4).text(
          `Donor Note: "${truncate(cleanMessage, 95)}"`,
          startX + 14,
          y + 44,
          { width: contentWidth - 28, lineBreak: false }
        );
      }

      y += causeCardH + 12;

      // 6. TRANSACTION & AUDIT TRAIL LEDGER TABLE
      const tableH = 82;
      doc.roundedRect(startX, y, contentWidth, tableH, 8).fillAndStroke('#FFFFFF', '#CBD5E1');
      doc.save();
      doc.roundedRect(startX, y, contentWidth, tableH, 8).clip();
      doc.rect(startX, y, contentWidth, 22).fill('#F1F5F9');
      doc.restore();
      doc.fillColor('#334155').font('Helvetica-Bold').fontSize(7.2).text(
        'TRANSACTION & PAYMENT VERIFICATION LEDGER',
        startX + 12,
        y + 7.5,
        { lineBreak: false }
      );

      const thirdW = contentWidth / 3;
      const drawAuditCell = (cx, cy, label, value, color = '#0F172A', mono = false) => {
        doc.fillColor('#64748B').font('Helvetica-Bold').fontSize(6.2).text(label, cx, cy, { width: thirdW - 18, lineBreak: false });
        doc.fillColor(color).font(mono ? 'Courier-Bold' : 'Helvetica-Bold').fontSize(7.6).text(
          truncate(value, mono ? 24 : 26),
          cx,
          cy + 10,
          { width: thirdW - 18, lineBreak: false }
        );
      };

      const row1Y = y + 29;
      drawAuditCell(startX + 12, row1Y, 'RECEIPT NUMBER', receiptNumber, '#0F172A', true);
      drawAuditCell(startX + thirdW + 6, row1Y, 'RAZORPAY ORDER ID', donation.razorpayOrderId || 'N/A', '#0F172A', true);
      drawAuditCell(startX + thirdW * 2 + 4, row1Y, 'RAZORPAY PAYMENT ID', donation.razorpayPaymentId || 'N/A', '#07549A', true);

      doc.moveTo(startX + 10, y + 53).lineTo(startX + contentWidth - 10, y + 53).lineWidth(0.5).stroke('#E2E8F0');

      const row2Y = y + 59;
      drawAuditCell(startX + 12, row2Y, 'PAYMENT GATEWAY', 'Razorpay Secured (INR)', '#0F172A', false);
      drawAuditCell(startX + thirdW + 6, row2Y, 'VERIFICATION STATUS', 'VERIFIED & COMPLETED', '#059669', false);
      drawAuditCell(startX + thirdW * 2 + 4, row2Y, 'ENCRYPTION PROTOCOL', '256-Bit TLS • Audit Logged', '#334155', false);

      y += tableH + 14;

      // 7. MATCHING INSPIRATIONAL QUOTE CARD
      const quoteCardH = 52;
      doc.roundedRect(startX, y, contentWidth, quoteCardH, 8).fillAndStroke('#F0F9FF', '#BAE6FD');
      doc.save();
      doc.roundedRect(startX, y, contentWidth, quoteCardH, 8).clip();
      doc.rect(startX, y, 4.5, quoteCardH).fill('#0284C7');
      doc.restore();

      doc.fillColor('#7DD3FC').font('Times-Bold').fontSize(30).text('“', startX + 12, y + 2, { lineBreak: false });
      doc.fillColor('#0C4A6E').font('Helvetica-Oblique').fontSize(8.8).text(
        quoteObj.quote,
        startX + 32,
        y + 12,
        { width: contentWidth - 48, height: 22, ellipsis: true }
      );
      doc.fillColor('#0284C7').font('Helvetica-Bold').fontSize(7.6).text(
        `— ${quoteObj.author}`,
        startX + 32,
        y + 33,
        { lineBreak: false }
      );

      y += quoteCardH + 14;

      // 8. LEGAL CERTIFICATION & AUTHORIZED DIGITAL SEAL
      const sealBlockH = 82;
      doc.roundedRect(startX, y, contentWidth, sealBlockH, 8).fillAndStroke('#F8FAFC', '#DCE4EE');

      const leftLegalW = contentWidth - 178;
      doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(7.2).text(
        'LEGAL CERTIFICATION & TAX DECLARATION',
        startX + 14,
        y + 10,
        { lineBreak: false }
      );
      doc.fillColor('#475569').font('Helvetica').fontSize(6.9).text(
        'This officially certifies that the monetary contribution recorded herein was verified and received via the Serve-X platform on behalf of the designated verified partner NGO for charitable, educational, healthcare, or humanitarian relief programs.',
        startX + 14,
        y + 22,
        { width: leftLegalW, lineGap: 1.8 }
      );
      doc.fillColor('#64748B').font('Helvetica').fontSize(6.5).text(
        'Computer-generated record valid without physical signature under Section 4 of the Information Technology Act, 2000.',
        startX + 14,
        y + 53,
        { width: leftLegalW, lineBreak: false }
      );
      doc.fillColor('#0F172A').font('Courier-Bold').fontSize(6.6).text(
        `SHA-256 DIGEST: ${verificationHash}`,
        startX + 14,
        y + 66,
        { width: leftLegalW, lineBreak: false }
      );

      // Right: Double-Border Authentic Digital Seal Stamp
      const sealW = 148;
      const sealH = 62;
      const sealX = startX + contentWidth - sealW - 12;
      const sealY = y + 10;
      doc.roundedRect(sealX, sealY, sealW, sealH, 7).fillAndStroke('#FFFFFF', '#059669');
      doc.roundedRect(sealX + 3, sealY + 3, sealW - 6, sealH - 6, 5).lineWidth(0.6).dash(2, { space: 2 }).stroke('#34D399');
      doc.undash();

      // Subtle vector dots flanking seal heading (WinAnsi lacks ★ glyph)
      doc.circle(sealX + 18, sealY + 13.5, 1.7).fill('#059669');
      doc.circle(sealX + sealW - 18, sealY + 13.5, 1.7).fill('#059669');
      doc.fillColor('#059669').font('Helvetica-Bold').fontSize(7.6).text(
        'SERVEX DIGITAL SEAL',
        sealX,
        sealY + 10,
        { width: sealW, align: 'center', lineBreak: false }
      );
      doc.fillColor('#0B1F33').font('Helvetica-Bold').fontSize(7.2).text(
        'AUTHORIZED SIGNATORY',
        sealX,
        sealY + 23,
        { width: sealW, align: 'center', lineBreak: false }
      );
      doc.fillColor('#64748B').font('Helvetica').fontSize(6.2).text(
        'Compliance & Accounts Cell • Serve-X',
        sealX,
        sealY + 34,
        { width: sealW, align: 'center', lineBreak: false }
      );
      doc.fillColor('#047857').font('Courier-Bold').fontSize(6.5).text(
        `VERIFY: ${verificationHash.slice(0, 8)}`,
        sealX,
        sealY + 46,
        { width: sealW, align: 'center', lineBreak: false }
      );

      // 9. ANCHORED EXECUTIVE FOOTER
      const footerY = pageHeight - 52;
      doc.moveTo(startX, footerY).lineTo(startX + contentWidth, footerY).lineWidth(0.6).stroke('#CBD5E1');
      doc.fillColor('#64748B').font('Helvetica-Bold').fontSize(6.8).text(
        'ServeX Foundation India  •  Chandigarh University Gate No. 4, Mohali  •  sumitrajslm2018@gmail.com  •  +91 95233 34322',
        startX,
        footerY + 7,
        { width: contentWidth, align: 'center', lineBreak: false }
      );
      doc.fillColor('#94A3B8').font('Helvetica').fontSize(6.2).text(
        `Official 80G Tax Exemption Receipt  •  Receipt #${receiptNumber}  •  Page 1 of 1`,
        startX,
        footerY + 18,
        { width: contentWidth, align: 'center', lineBreak: false }
      );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

/**
 * Saves receipt PDF to disk inside server/receipts directory and returns path, filename & buffer.
 */
export const saveReceiptPdfToDisk = async (donation, options = {}) => {
  const receiptsDir = path.resolve('receipts');
  if (!fs.existsSync(receiptsDir)) {
    fs.mkdirSync(receiptsDir, { recursive: true });
  }

  const filename = `ServeX_Receipt_${donation.receiptNumber || donation._id}.pdf`;
  const filePath = path.join(receiptsDir, filename);

  const buffer = await generateReceiptPdfBuffer(donation, options);
  await fs.promises.writeFile(filePath, buffer);

  return { filePath, filename, buffer };
};
