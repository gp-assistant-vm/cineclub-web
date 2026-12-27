import { FileDown, Ticket } from 'lucide-react';
import { Button, Card, StatusStamp, Text } from '~/components';
import { generateBookingTicketPdf } from '~/services';
import type { MovieEvent, SeatReservation, UserProfile } from '~/types';

export interface TicketsPageProps {
  user: UserProfile;
  movies: MovieEvent[];
  reservations: SeatReservation[];
  onBrowse: () => void;
}

interface GroupedTicket {
  bookingRef: string;
  movie: MovieEvent;
  showtimeLabel: string;
  seats: string[];
  bookedAt: string;
}

export const TicketsPage = ({ user, movies, reservations, onBrowse }: TicketsPageProps) => {
  const userReservations = reservations.filter((r) => r.userEmail === user.email);

  const groupedMap = new Map<string, GroupedTicket>();
  userReservations.forEach((res) => {
    const movie = movies.find((m) => m.id === res.movieId);
    if (!movie) return;
    const key = `${res.bookingRef}__${res.movieId}__${res.showtimeLabel}`;
    const existing = groupedMap.get(key);
    if (existing) {
      existing.seats.push(res.seatId);
    } else {
      groupedMap.set(key, {
        bookingRef: res.bookingRef,
        movie,
        showtimeLabel: res.showtimeLabel,
        seats: [res.seatId],
        bookedAt: res.bookedAt,
      });
    }
  });

  const tickets = Array.from(groupedMap.values());

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <Text variant="eyebrow" accent>
          MY RESERVATIONS
        </Text>
        <Text variant="h1">My Tickets</Text>
      </div>

      {tickets.length === 0 ? (
        <Card style={{ textAlign: 'center', padding: '32px 16px' }}>
          <Ticket size={32} color="#9ca3af" style={{ margin: '0 auto 10px' }} />
          <Text variant="h3" style={{ marginBottom: '6px' }}>
            No reservations yet
          </Text>
          <Text variant="body" muted style={{ marginBottom: '16px' }}>
            Pick a movie schedule and choose your seats to generate a PDF ticket.
          </Text>
          <Button title="Browse Schedules" onClick={onBrowse} />
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {tickets.map((t) => {
            const sortedSeats = [...t.seats].sort();
            return (
              <Card key={`${t.bookingRef}-${t.movie.id}`} elevated>
                <div className="cc-ticket-row">
                  <img
                    src={t.movie.poster}
                    alt={t.movie.title}
                    className="cc-booking-thumb"
                    onError={(e) => {
                      e.currentTarget.src = t.movie.fallbackPoster;
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <Text variant="h3">{t.movie.title}</Text>
                      <StatusStamp label={t.bookingRef} tone="sage" />
                    </div>
                    <Text variant="caption" muted style={{ marginTop: '3px' }}>
                      {t.showtimeLabel} • {t.movie.genre}
                    </Text>
                    <div style={{ marginTop: '8px' }}>
                      <StatusStamp label={`Seats: ${sortedSeats.join(', ')}`} tone="accent" />
                    </div>
                  </div>
                  <Button
                    title="PDF"
                    size="s"
                    variant="secondary"
                    icon={<FileDown size={15} />}
                    onClick={() =>
                      generateBookingTicketPdf({
                        bookingRef: t.bookingRef,
                        movieTitle: t.movie.title,
                        genre: t.movie.genre,
                        showtimeLabel: t.showtimeLabel,
                        seats: sortedSeats,
                        attendeeName: user.name,
                        attendeeEmail: user.email,
                        bookedAt: t.bookedAt,
                      })
                    }
                  />
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
