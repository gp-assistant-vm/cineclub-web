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

export function generateBookingTicketPdf(payload: TicketPdfPayload): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' });
  const w = doc.internal.pageSize.getWidth();

  // Dark Cinema Header
  doc.setFillColor(11, 12, 16);
  doc.rect(0, 0, w, 42, 'F');

  doc.setTextColor(245, 197, 24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('CINECLUB • INVITE-ONLY SCREENING PASS', 14, 15);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text(payload.movieTitle, 14, 28, { maxWidth: w - 28 });

  // Status Pill
  doc.setFillColor(52, 211, 153);
  doc.roundedRect(14, 48, 42, 8, 2, 2, 'F');
  doc.setTextColor(11, 12, 16);
  doc.setFontSize(8.5);
  doc.text('SEATS CONFIRMED', 17, 53.5);

  // Ticket Details
  doc.setTextColor(30, 32, 40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('SHOWTIME', 14, 68);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.text(`${payload.showtimeLabel}  (${payload.genre})`, 14, 75);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('RESERVED SEATS', 14, 90);
  doc.setFillColor(245, 197, 24);
  doc.roundedRect(14, 94, w - 28, 16, 3, 3, 'F');
  doc.setTextColor(11, 12, 16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(payload.seats.join('  •  '), 20, 104.5);

  // Attendee Info
  doc.setTextColor(30, 32, 40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('ATTENDEE', 14, 124);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(`${payload.attendeeName} (${payload.attendeeEmail})`, 14, 131);

  // Booking Reference
  doc.setDrawColor(200, 200, 208);
  doc.line(14, 145, w - 14, 145);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(`Booking Reference: ${payload.bookingRef}`, 14, 155);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 105, 115);
  doc.text(`Issued: ${new Date(payload.bookedAt).toLocaleString()}`, 14, 162);
  doc.text('Theater layout: 2 Columns (Left & Right) • Center Aisle • 4 Rows (A-D)', 14, 170);
  doc.text('No ticket charge — community reservation pass.', 14, 177);

  const safeSlug = payload.movieTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24);
  doc.save(`CineClub-Ticket-${safeSlug}-${payload.bookingRef}.pdf`);
}
