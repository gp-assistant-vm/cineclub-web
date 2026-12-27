import { jsPDF } from 'jspdf';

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

function getSeatSection(seatId: string): { row: string; col: number; section: string } {
  const row = seatId.charAt(0).toUpperCase();
  const col = parseInt(seatId.slice(1), 10) || 1;
  const section = col <= 3 ? 'Left Column' : 'Right Column';
  return { row, col, section };
}

function drawSingleTicket(
  doc: jsPDF,
  payload: TicketPdfPayload,
  seatId: string,
  index: number,
  total: number,
  topY: number,
): void {
  const x = 14;
  const w = 182; // A4 width (210mm) - 28mm margins
  const h = 118;
  const { row, section } = getSeatSection(seatId);

  // Outer card (ink-friendly light background for printing)
  doc.setFillColor(252, 252, 253);
  doc.setDrawColor(210, 214, 224);
  doc.setLineWidth(0.5);
  doc.roundedRect(x, topY, w, h, 5, 5, 'FD');

  // Left gold accent bar
  doc.setFillColor(245, 197, 24);
  doc.roundedRect(x, topY, 4.5, h, 2, 2, 'F');

  // Header strip
  doc.setFillColor(18, 20, 28);
  doc.roundedRect(x + 8, topY + 7, 56, 8, 2, 2, 'F');
  doc.setTextColor(245, 197, 24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('CINECLUB  •  ADMIT ONE', x + 12, topY + 12.3);

  // Ticket counter & ref (top right)
  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(`PASS ${index + 1} OF ${total}   •   ${payload.bookingRef}`, x + w - 8, topY + 12.3, {
    align: 'right',
  });

  // Movie Title & Genre
  doc.setTextColor(17, 24, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(payload.movieTitle, x + 9, topY + 27, { maxWidth: 112 });

  doc.setTextColor(75, 85, 99);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`${payload.genre}  •  ${payload.showtimeLabel}`, x + 9, topY + 35);

  // Divider
  doc.setDrawColor(229, 231, 235);
  doc.line(x + 9, topY + 41, x + 122, topY + 41);

  // Attendee & Details
  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('GUEST', x + 9, topY + 50);
  doc.text('THEATER SECTION', x + 72, topY + 50);

  doc.setTextColor(17, 24, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(payload.attendeeName, x + 9, topY + 56, { maxWidth: 58 });
  doc.text(`${section} (Row ${row})`, x + 72, topY + 56);

  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(payload.attendeeEmail, x + 9, topY + 62, { maxWidth: 58 });
  doc.text('Walk via center aisle', x + 72, topY + 62);

  // Mini 2-column x 4-row Theater Map (bottom-left)
  const mapX = x + 9;
  const mapY = topY + 72;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(107, 114, 128);
  doc.text('SCREEN', mapX + 21, mapY);
  doc.setDrawColor(245, 197, 24);
  doc.setLineWidth(0.8);
  doc.line(mapX + 6, mapY + 2, mapX + 46, mapY + 2);
  doc.setLineWidth(0.3);

  const rows = ['A', 'B', 'C', 'D'];
  rows.forEach((rLetter, rIdx) => {
    const sy = mapY + 5 + rIdx * 6.5;
    [1, 2, 3, 4, 5, 6].forEach((cNum) => {
      const code = `${rLetter}${cNum}`;
      const aisleOffset = cNum >= 4 ? 5 : 0;
      const sx = mapX + (cNum - 1) * 7 + aisleOffset;
      const isMine = code === seatId;
      if (isMine) {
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

  // Perforated vertical stub divider
  const stubX = x + 128;
  doc.setDrawColor(209, 213, 219);
  doc.setLineDashPattern([2, 2], 0);
  doc.line(stubX, topY + 6, stubX, topY + h - 6);
  doc.setLineDashPattern([], 0);

  // Right Stub: Prominent Seat Badge
  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('YOUR SEAT', stubX + 27, topY + 26, { align: 'center' });

  doc.setFillColor(245, 197, 24);
  doc.roundedRect(stubX + 9, topY + 32, 36, 26, 4, 4, 'F');
  doc.setTextColor(17, 24, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(seatId, stubX + 27, topY + 49, { align: 'center' });

  doc.setTextColor(16, 185, 129);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('CONFIRMED', stubX + 27, topY + 68, { align: 'center' });

  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(new Date(payload.bookedAt).toLocaleDateString(), stubX + 27, topY + 76, {
    align: 'center',
  });
  doc.text('No ticket charge', stubX + 27, topY + 82, { align: 'center' });

  // Friendly footer inside main ticket
  doc.setTextColor(156, 163, 175);
  doc.setFontSize(7.5);
  doc.text('Present this printable pass at the door • CineClub', x + 9, topY + h - 6);
}

export function generateBookingTicketPdf(payload: TicketPdfPayload): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const seats = payload.seats.length > 0 ? payload.seats : ['A1'];

  seats.forEach((seatId, idx) => {
    const slotOnPage = idx % 2;
    if (idx > 0 && slotOnPage === 0) {
      doc.addPage();
    }
    const topY = slotOnPage === 0 ? 16 : 154;
    drawSingleTicket(doc, payload, seatId, idx, seats.length, topY);

    // Printable cut line between the 2 tickets on a page
    if (slotOnPage === 0 && idx + 1 < seats.length) {
      doc.setDrawColor(180, 185, 195);
      doc.setLineDashPattern([3, 3], 0);
      doc.line(14, 144, 196, 144);
      doc.setLineDashPattern([], 0);
      doc.setTextColor(156, 163, 175);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.text('CUT HERE FOR SEPARATE TICKET', 105, 142.5, { align: 'center' });
    }
  });

  const safeSlug = payload.movieTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24);
  doc.save(`CineClub-Tickets-${safeSlug}-${payload.bookingRef}.pdf`);
}
