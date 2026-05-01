import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import QRCode from 'qrcode';
import { ArabicShaper } from 'arabic-persian-reshaper';
import bidi from 'bidi-js';
import { CartItem, User } from '../types';
import { amiriFont } from './fontData';

// Helper to handle Arabic text reshaping and Bidi reordering
let bidiEngine: any;
try {
  // Safely initialize bidi-js which might have different export patterns
  const bidiModule = bidi as any;
  if (bidiModule) {
    const bidiFunc = bidiModule.default || bidiModule;
    if (typeof bidiFunc === 'function') {
      bidiEngine = bidiFunc();
    } else {
      bidiEngine = bidiFunc;
    }
  }
} catch (e) {
  console.warn('Failed to initialize bidi engine:', e);
}

const fixArabic = (text: string | undefined): string => {
  if (!text) return '';
  // Check if text has Arabic characters
  const arabicPattern = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  if (!arabicPattern.test(text)) return text;
  
  try {
    // Reshape Arabic characters (connect letters)
    let reshaped = '';
    
    // Use ArabicShaper.rewrite if available
    const shaperModule = ArabicShaper as any;
    const rewriteFunc = shaperModule?.rewrite || shaperModule?.default?.rewrite || (typeof shaperModule === 'function' ? shaperModule : null);
    
    if (typeof rewriteFunc === 'function') {
      reshaped = rewriteFunc(text);
    } else {
      reshaped = text;
    }
    
    // Reorder for RTL using bidi-js
    if (bidiEngine) {
      if (typeof bidiEngine.getReorder === 'function') {
        return bidiEngine.getReorder(reshaped);
      } else if (typeof bidiEngine.processText === 'function') {
        // Some versions of bidi-js use processText
        const result = bidiEngine.processText(reshaped, 'rtl');
        return result.text || reshaped;
      }
    }
    
    // Fallback if bidi fails
    return reshaped.split('').reverse().join('');
  } catch (e) {
    console.warn('Arabic processing failed:', e);
    return text;
  }
};

const labels: Record<string, any> = {
  ar: {
    invoice: 'فاتورة',
    supplier: 'المورد',
    customer: 'الزبون',
    product: 'المنتج',
    quantity: 'الكمية',
    price: 'السعر',
    vat: 'الضريبة',
    total: 'الإجمالي',
    subtotal: 'المجموع الفرعي',
    total_vat: 'إجمالي الضريبة',
    date: 'التاريخ',
    nif: 'NIF',
    rc: 'RC',
    verification_qr: 'تحقق من الفاتورة',
    authorized_signature: 'توقيع معتمد',
    receiver: 'المستلم',
    signature: 'التوقيع',
    thank_you_footer: 'شكراً لتعاملكم مع سلعتي',
    total_amount: 'المبلغ الإجمالي',
    subsidized_tax: 'ضريبة (9%)',
    standard_tax: 'ضريبة (19%)'
  },
  en: {
    invoice: 'Invoice',
    supplier: 'Supplier',
    customer: 'Customer',
    product: 'Product',
    quantity: 'Quantity',
    price: 'Price',
    vat: 'VAT',
    total: 'Total',
    subtotal: 'Subtotal',
    total_vat: 'Total VAT',
    date: 'Date',
    nif: 'NIF',
    rc: 'RC',
    verification_qr: 'Scan to verify',
    authorized_signature: 'Authorized Signature',
    receiver: 'Receiver',
    signature: 'Signature',
    thank_you_footer: 'Thank you for choosing Silaati',
    total_amount: 'Total Amount',
    subsidized_tax: 'VAT (9%)',
    standard_tax: 'VAT (19%)'
  },
  fr: {
    invoice: 'Facture',
    supplier: 'Fournisseur',
    customer: 'Client',
    product: 'Produit',
    quantity: 'Quantité',
    price: 'Prix',
    vat: 'TVA',
    total: 'Total',
    subtotal: 'Sous-total',
    total_vat: 'Total TVA',
    date: 'Date',
    nif: 'NIF',
    rc: 'RC',
    verification_qr: 'Scanner pour vérifier',
    authorized_signature: 'Signature Autorisée',
    receiver: 'Réceptionnaire',
    signature: 'Signature',
    thank_you_footer: 'Merci d\'avoir choisi Silaati',
    total_amount: 'Montant Total',
    subsidized_tax: 'TVA (9%)',
    standard_tax: 'TVA (19%)'
  }
};

const getInvoiceId = () => `INV-${Date.now().toString().slice(-8)}`;

const drawHeader = (doc: jsPDF, showRtl: boolean, currentLabels: any, date: string, invoiceId: string) => {
  const EMERALD_GREEN = '#064E3B';
  doc.setFillColor(EMERALD_GREEN);
  doc.rect(0, 0, 210, 45, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.text('SILAATI', showRtl ? 190 : 20, 25, { align: showRtl ? 'right' : 'left' });
  
  doc.setFontSize(12);
  doc.text(showRtl ? fixArabic(currentLabels.invoice) : currentLabels.invoice, showRtl ? 190 : 20, 35, { align: showRtl ? 'right' : 'left' });

  doc.setFontSize(10);
  if (showRtl) {
    doc.text(`${fixArabic(currentLabels.date)}: ${date}`, 20, 25);
    doc.text(`ID: ${invoiceId}`, 20, 32);
  } else {
    doc.text(`${currentLabels.date}: ${date}`, 190, 25, { align: 'right' });
    doc.text(`ID: ${invoiceId}`, 190, 32, { align: 'right' });
  }
};

const drawEntities = (doc: jsPDF, showRtl: boolean, currentLabels: any, user: User | null) => {
  const EMERALD_GREEN = '#064E3B';
  const sectionY = 55;
  const supplierInfo = {
    name: showRtl ? fixArabic('SILAATI DIGITAL SOLUTIONS (حلول سلعتي الرقمية)') : 'SILAATI DIGITAL SOLUTIONS',
    nif: '002116012345678',
    rc: '16/00-1234567B21',
    address: showRtl ? fixArabic('Pins Maritimes, Algiers, Algeria (قصر المعارض، الجزائر)') : 'Pins Maritimes, Algiers, Algeria'
  };

  // Supplier Section
  doc.setDrawColor(EMERALD_GREEN);
  doc.setLineWidth(1.5);
  if (showRtl) {
    doc.line(196, sectionY, 196, sectionY + 25);
    doc.setTextColor(EMERALD_GREEN);
    doc.setFontSize(10);
    doc.text(fixArabic(currentLabels.supplier), 190, sectionY + 4, { align: 'right' });
    doc.setTextColor(0);
    doc.setFontSize(9);
    doc.text(supplierInfo.name, 190, sectionY + 10, { align: 'right' });
    doc.setFontSize(8);
    doc.text(`${fixArabic(currentLabels.nif)}: ${supplierInfo.nif} | ${fixArabic(currentLabels.rc)}: ${supplierInfo.rc}`, 190, sectionY + 16, { align: 'right' });
    doc.text(supplierInfo.address, 190, sectionY + 22, { align: 'right' });
  } else {
    doc.line(14, sectionY, 14, sectionY + 25);
    doc.setTextColor(EMERALD_GREEN);
    doc.setFontSize(10);
    doc.text(currentLabels.supplier, 20, sectionY + 4);
    doc.setTextColor(0);
    doc.setFontSize(9);
    doc.text(supplierInfo.name, 20, sectionY + 10);
    doc.setFontSize(8);
    doc.text(`${currentLabels.nif}: ${supplierInfo.nif} | ${currentLabels.rc}: ${supplierInfo.rc}`, 20, sectionY + 16);
    doc.text(supplierInfo.address, 20, sectionY + 22);
  }

  // Customer Section
  const customerY = sectionY + 35;
  if (showRtl) {
    doc.setDrawColor(EMERALD_GREEN);
    doc.line(196, customerY, 196, customerY + 25);
    doc.setTextColor(EMERALD_GREEN);
    doc.setFontSize(10);
    doc.text(fixArabic(currentLabels.customer), 190, customerY + 4, { align: 'right' });
    doc.setTextColor(0);
    doc.setFontSize(9);
    doc.text(fixArabic(user?.name || 'Guest'), 190, customerY + 10, { align: 'right' });
    doc.text(fixArabic(user?.businessName || 'Business N/A'), 190, customerY + 15, { align: 'right' });
    doc.setFontSize(8);
    doc.text(`${fixArabic(currentLabels.nif)}: ${user?.nif || 'N/A'} | ${fixArabic(currentLabels.rc)}: ${user?.rc || 'N/A'}`, 190, customerY + 20, { align: 'right' });
    doc.text(`${user?.phone || ''}`, 190, customerY + 25, { align: 'right' });
  } else {
    doc.setDrawColor(EMERALD_GREEN);
    doc.line(14, customerY, 14, customerY + 25);
    doc.setTextColor(EMERALD_GREEN);
    doc.setFontSize(10);
    doc.text(currentLabels.customer, 20, customerY + 4);
    doc.setTextColor(0);
    doc.setFontSize(9);
    doc.text(user?.name || 'Guest', 20, customerY + 10);
    doc.text(user?.businessName || 'Business N/A', 20, customerY + 15);
    doc.setFontSize(8);
    doc.text(`${currentLabels.nif}: ${user?.nif || 'N/A'} | ${currentLabels.rc}: ${user?.rc || 'N/A'}`, 20, customerY + 20);
    doc.text(user?.phone || '', 20, customerY + 25);
  }
  return customerY + 35;
};

const drawProductTable = (doc: jsPDF, items: CartItem[], startY: number, showRtl: boolean, currentLabels: any, FONT_NAME: string) => {
  const tableData = items.map(item => [
    '',
    showRtl ? fixArabic(item.name) : item.name,
    item.quantity.toString(),
    `${(item.unitPrice || 0).toLocaleString()} DZD`,
    `${((item.taxRate || 0) * 100)}%`,
    `${((item.unitPrice || 0) * (item.quantity || 0)).toLocaleString()} DZD`
  ]);
  
  const headers = [[
    '', 
    showRtl ? fixArabic(currentLabels.product) : currentLabels.product, 
    showRtl ? fixArabic(currentLabels.quantity) : currentLabels.quantity, 
    showRtl ? fixArabic(currentLabels.price) : currentLabels.price, 
    showRtl ? fixArabic(currentLabels.vat) : currentLabels.vat, 
    showRtl ? fixArabic(currentLabels.total) : currentLabels.total
  ]];

  autoTable(doc, {
    startY,
    head: headers,
    body: tableData,
    didDrawCell: (data) => {
      if (data.section === 'body' && data.column.index === 0) {
        const item = items[data.row.index];
        if (item.imageUrl && item.imageUrl.startsWith('data:')) {
          try { doc.addImage(item.imageUrl, 'JPEG', data.cell.x + 2, data.cell.y + 2, 8, 8); } catch (e) {}
        }
      }
    },
    headStyles: { fillColor: '#F3F4F6', textColor: 40, font: FONT_NAME, fontStyle: 'bold', lineWidth: 0.1, lineColor: 200, halign: showRtl ? 'right' : 'left' },
    alternateRowStyles: { fillColor: '#F9FAFB' },
    styles: { halign: showRtl ? 'right' : 'left', font: FONT_NAME, fontSize: 8, cellPadding: 4, lineWidth: 0.1, lineColor: 240, minCellHeight: 12 },
    columnStyles: { 0: { cellWidth: 12 }, 1: { cellWidth: 68 } }
  });
  
  return (doc as any).lastAutoTable.finalY + 10;
};

const drawTotals = (doc: jsPDF, items: CartItem[], finalY: number, showRtl: boolean, currentLabels: any) => {
  const EMERALD_GREEN = '#064E3B';
  const subtotal = items.reduce((acc, i) => acc + (i.unitPrice * i.quantity), 0);
  const tax9 = items.filter(i => i.taxRate === 0.09).reduce((acc, i) => acc + (i.unitPrice * i.quantity * 0.09), 0);
  const tax19 = items.filter(i => i.taxRate === 0.19).reduce((acc, i) => acc + (i.unitPrice * i.quantity * 0.19), 0);
  const grandTotal = subtotal + tax9 + tax19;

  doc.setDrawColor(220);
  doc.setLineWidth(0.5);
  doc.line(20, finalY, 190, finalY);
  let y = finalY + 10;
  
  doc.setFontSize(9);
  if (showRtl) {
    doc.setTextColor(100);
    doc.text(fixArabic(`${currentLabels.subtotal}: ${(subtotal || 0).toLocaleString()} DZD`), 190, y, { align: 'right' });
    y += 6;
    doc.text(fixArabic(`${currentLabels.subsidized_tax}: ${(tax9 || 0).toLocaleString()} DZD`), 190, y, { align: 'right' });
    y += 6;
    doc.text(fixArabic(`${currentLabels.standard_tax}: ${(tax19 || 0).toLocaleString()} DZD`), 190, y, { align: 'right' });
  } else {
    doc.setTextColor(100);
    doc.text(`${currentLabels.subtotal}: ${(subtotal || 0).toLocaleString()} DZD`, 20, y);
    y += 6;
    doc.text(`${currentLabels.subsidized_tax}: ${(tax9 || 0).toLocaleString()} DZD`, 20, y);
    y += 6;
    doc.text(`${currentLabels.standard_tax}: ${(tax19 || 0).toLocaleString()} DZD`, 20, y);
  }

  y += 10;
  const totalLabelStr = `${currentLabels.total_amount}: ${(grandTotal || 0).toLocaleString()} DZD`;
  const totalText = showRtl ? fixArabic(totalLabelStr) : totalLabelStr;
  
  doc.setDrawColor(255, 165, 0);
  doc.setLineWidth(0.8);
  doc.setFillColor(252, 250, 240);
  
  if (showRtl) {
    doc.rect(20, y - 8, 80, 15, 'FD');
    doc.setTextColor(EMERALD_GREEN);
    doc.setFontSize(12);
    doc.text(totalText, 25, y + 2, { align: 'left' });
  } else {
    doc.rect(110, y - 8, 80, 15, 'FD');
    doc.setTextColor(EMERALD_GREEN);
    doc.setFontSize(12);
    doc.text(totalText, 185, y + 2, { align: 'right' });
  }
  return y + 15;
};

const drawFooterAndQR = async (doc: jsPDF, finalY: number, showRtl: boolean, currentLabels: any, invoiceId: string) => {
  const qrY = finalY + 5;
  try {
    const qrData = `https://silaati.dz/verify/${invoiceId}`;
    const qrCodeDataUrl = await QRCode.toDataURL(qrData);
    doc.addImage(qrCodeDataUrl, 'PNG', showRtl ? 20 : 160, qrY, 25, 25);
    doc.setFontSize(7);
    doc.setTextColor(150);
    doc.text(showRtl ? fixArabic(currentLabels.verification_qr) : currentLabels.verification_qr, showRtl ? 32.5 : 172.5, qrY + 28, { align: 'center' });
  } catch (err) {}

  const stampZoneY = Math.min(finalY + 45, 235);
  doc.setDrawColor(200);
  doc.setLineWidth(0.5);
  
  // In RTL, "Supplier/Authorized Signature" goes to the bottom right.
  const leftX = 50;
  const rightX = 160;
  const supplierX = showRtl ? rightX : leftX;
  const receiverX = showRtl ? leftX : rightX;

  // Receiver Signature Area
  doc.line(receiverX - 30, stampZoneY + 25, receiverX + 30, stampZoneY + 25);
  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text(showRtl ? fixArabic(currentLabels.receiver) : currentLabels.receiver, receiverX, stampZoneY, { align: 'center' });
  doc.setFontSize(7);
  doc.text(showRtl ? fixArabic(currentLabels.signature) : currentLabels.signature, receiverX, stampZoneY + 30, { align: 'center' });

  // Supplier Authorized Signature Area (Official Stamp)
  doc.line(supplierX - 30, stampZoneY + 25, supplierX + 30, stampZoneY + 25);
  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text(showRtl ? fixArabic(currentLabels.supplier) : currentLabels.supplier, supplierX, stampZoneY, { align: 'center' });
  
  try {
    // High Quality Vector Stamp - Professional Red
    const RED_STAMP = '#B91C1C';
    doc.setDrawColor(RED_STAMP);
    doc.setTextColor(RED_STAMP);
    doc.setLineWidth(1.0);
    
    // Circular bounds
    doc.circle(supplierX, stampZoneY + 13, 17, 'S'); // Outer
    doc.setLineWidth(0.4);
    doc.circle(supplierX, stampZoneY + 13, 15, 'S'); // Inner
    
    // Stamp Branding
    doc.setFontSize(7);
    doc.text(fixArabic('سلعتي - SILAATI'), supplierX, stampZoneY + 11, { align: 'center' });
    doc.setFontSize(6);
    doc.text(fixArabic('توقيع معتمد'), supplierX, stampZoneY + 15, { align: 'center' });
    doc.setFontSize(5);
    doc.text('OFFICIAL STAMP', supplierX, stampZoneY + 18, { align: 'center' });
    
    // We could add a slight rotation if we wanted, but jsPDF handles it per-element
  } catch (e) {
    console.warn('Stamp drawing failed:', e);
  }
  
  doc.setFontSize(8);
  doc.setTextColor(180);
  doc.text(showRtl ? fixArabic(currentLabels.thank_you_footer) : currentLabels.thank_you_footer, 105, 285, { align: 'center' });
};

export const generateInvoicePDF = async (items: CartItem[], user: User | null, total: number, date: string, t: (key: string) => string, isRtl: boolean, lang: 'ar' | 'en' | 'fr' = 'ar') => {
  const doc = new jsPDF();
  const currentLabels = labels[lang] || labels.en;
  const showRtl = lang === 'ar';
  const FONT_NAME = 'Amiri';
  const invoiceId = getInvoiceId();
  
  try {
    doc.addFileToVFS(`${FONT_NAME}.ttf`, amiriFont);
    doc.addFont(`${FONT_NAME}.ttf`, FONT_NAME, 'normal');
    doc.setFont(FONT_NAME);
  } catch (e) {
    doc.setFont('helvetica');
  }

  drawHeader(doc, showRtl, currentLabels, date, invoiceId);
  const entitiesEnd = drawEntities(doc, showRtl, currentLabels, user);
  const tableEnd = drawProductTable(doc, items, entitiesEnd, showRtl, currentLabels, FONT_NAME);
  const totalsEnd = drawTotals(doc, items, tableEnd, showRtl, currentLabels);
  await drawFooterAndQR(doc, totalsEnd, showRtl, currentLabels, invoiceId);
  
  return doc;
};

