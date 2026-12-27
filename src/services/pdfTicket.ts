import { jsPDF } from 'jspdf';
import { getSavedLocale, translate } from '~/i18n';

export interface TicketPdfPayload {
  bookingRef: string;
  movieTitle: string;
  genre: string;
  showtimeLabel: string;
  seats: string[];
  attendeeName: string;
  attendeeEmail: string;
  bookedAt: string;
}

function getSeatSection(seatId: string, lang: 'es' | 'en'): { row: string; section: string } {
  const row = seatId.charAt(0).toUpperCase();
  const col = parseInt(seatId.slice(1), 10) || 1;
  const section = col <= 3 ? translate(lang, 'pdf.leftCol') : translate(lang, 'pdf.rightCol');
  return { row, section };
}

function drawSingleTicket(
  doc: jsPDF,
  payload: TicketPdfPayload,
  seatId: string,
  index: number,
  total: number,
  topY: number,
  lang: 'es' | 'en',
): void {
  const x = 14;
  const w = 182;
  const h = 118;
  const { row, section } = getSeatSection(seatId, lang);

  doc.setFillColor(252, 252, 253);
  doc.setDrawColor(210, 214, 224);
  doc.setLineWidth(0.5);
  doc.roundedRect(x, topY, w, h, 5, 5, 'FD');

  doc.setFillColor(245, 197, 24);
  doc.roundedRect(x, topY, 4.5, h, 2, 2, 'F');

  doc.setFillColor(18, 20, 28);
  doc.roundedRect(x + 8, topY + 7, 62, 8, 2, 2, 'F');
  doc.setTextColor(245, 197, 24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.text(translate(lang, 'pdf.admitOne'), x + 11, topY + 12.3);

  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(
    `${translate(lang, 'pdf.passOf', { n: index + 1, total })}   •   ${payload.bookingRef}`,
    x + w - 8,
    topY + 12.3,
    { align: 'right' },
  );

  doc.setTextColor(17, 24, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(payload.movieTitle, x + 9, topY + 27, { maxWidth: 112 });

  doc.setTextColor(75, 85, 99);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`${payload.genre}  •  ${payload.showtimeLabel}`, x + 9, topY + 35);

  doc.setDrawColor(229, 231, 235);
  doc.line(x + 9, topY + 41, x + 122, topY + 41);

  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(translate(lang, 'pdf.guest'), x + 9, topY + 50);
  doc.text(translate(lang, 'pdf.section'), x + 70, topY + 50);

  doc.setTextColor(17, 24, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(payload.attendeeName, x + 9, topY + 56, { maxWidth: 56 });
  doc.text(`${section} (${translate(lang, 'pdf.row')} ${row})`, x + 70, topY + 56);

  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(payload.attendeeEmail, x + 9, topY + 62, { maxWidth: 56 });
  doc.text(translate(lang, 'pdf.walkAisle'), x + 70, topY + 62);

  const mapX = x + 9;
  const mapY = topY + 72;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(107, 114, 128);
  doc.text(translate(lang, 'pdf.screen'), mapX + 20, mapY);
  doc.setDrawColor(245, 197, 24);
  doc.setLineWidth(0.8);
  doc.line(mapX + 6, mapY + 2, mapX + 46, mapY + 2);
  doc.setLineWidth(0.3);

  ['A', 'B', 'C', 'D'].forEach((rLetter, rIdx) => {
    const sy = mapY + 5 + rIdx * 6.5;
    [1, 2, 3, 4, 5, 6].forEach((cNum) => {
      const code = `${rLetter}${cNum}`;
      const aisleOffset = cNum >= 4 ? 5 : 0;
      const sx = mapX + (cNum - 1) * 7 + aisleOffset;
      if (code === seatId) {
        doc.setFillColor(245, 197, 24);
        doc.setDrawColor(180, 130, 0);
        doc.roundedRect(sx, sy, 5.5, 4.8, 1, 1, 'FD');
      } else {
        doc.setFillColor(243, 244, 246);
        doc.setDrawColor(209, 213, 219);
        doc.roundedRect(sx, sy, 5.5, 4.8, 1, 1, 'FD');
      }
    });
  });

  const stubX = x + 128;
  doc.setDrawColor(209, 213, 219);
  doc.setLineDashPattern([2, 2], 0);
  doc.line(stubX, topY + 6, stubX, topY + h - 6);
  doc.setLineDashPattern([], 0);

  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(translate(lang, 'pdf.yourSeat'), stubX + 27, topY + 26, { align: 'center' });

  doc.setFillColor(245, 197, 24);
  doc.roundedRect(stubX + 9, topY + 32, 36, 26, 4, 4, 'F');
  doc.setTextColor(17, 24, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(seatId, stubX + 27, topY + 49, { align: 'center' });

  doc.setTextColor(16, 185, 129);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(translate(lang, 'pdf.confirmed'), stubX + 27, topY + 68, { align: 'center' });

  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(new Date(payload.bookedAt).toLocaleDateString(), stubX + 27, topY + 76, {
    align: 'center',
  });
  doc.text(translate(lang, 'pdf.noCharge'), stubX + 27, topY + 82, { align: 'center' });

  doc.setTextColor(156, 163, 175);
  doc.setFontSize(7.5);
  doc.text(translate(lang, 'pdf.footer'), x + 9, topY + h - 6);
}

export function generateBookingTicketPdf(payload: TicketPdfPayload): void {
  const lang = getSavedLocale();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const seats = payload.seats.length > 0 ? payload.seats : ['A1'];

  seats.forEach((seatId, idx) => {
    const slotOnPage = idx % 2;
    if (idx > 0 && slotOnPage === 0) {
      doc.addPage();
    }
    const topY = slotOnPage === 0 ? 16 : 154;
    drawSingleTicket(doc, payload, seatId, idx, seats.length, topY, lang);

    if (slotOnPage === 0 && idx + 1 < seats.length) {
      doc.setDrawColor(180, 185, 195);
      doc.setLineDashPattern([3, 3], 0);
      doc.line(14, 144, 196, 144);
      doc.setLineDashPattern([], 0);
      doc.setTextColor(156, 163, 175);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.text(translate(lang, 'pdf.cutHere'), 105, 142.5, { align: 'center' });
    }
  });

  const safeSlug = payload.movieTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24);
  doc.save(`CineClub-Tickets-${safeSlug}-${payload.bookingRef}.pdf`);
}
