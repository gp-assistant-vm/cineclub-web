import { FileDown, Ticket } from 'lucide-react';
import { Button, Card, StatusStamp, Text } from '~/components';
import { useI18n } from '~/i18n';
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
  const { t } = useI18n();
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
          {t('tickets.eyebrow')}
        </Text>
        <Text variant="h1">{t('tickets.title')}</Text>
      </div>

      {tickets.length === 0 ? (
        <Card style={{ textAlign: 'center', padding: '32px 16px' }}>
          <Ticket size={32} color="#9ca3af" style={{ margin: '0 auto 10px' }} />
          <Text variant="h3" style={{ marginBottom: '6px' }}>
            {t('tickets.emptyTitle')}
          </Text>
          <Text variant="body" muted style={{ marginBottom: '16px' }}>
            {t('tickets.emptyDesc')}
          </Text>
          <Button title={t('tickets.browseBtn')} onClick={onBrowse} />
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {tickets.map((tk) => {
            const sortedSeats = [...tk.seats].sort();
            return (
              <Card key={`${tk.bookingRef}-${tk.movie.id}`} elevated>
                <div className="cc-ticket-row">
                  <img
                    src={tk.movie.poster}
                    alt={tk.movie.title}
                    className="cc-booking-thumb"
                    onError={(e) => {
                      e.currentTarget.src = tk.movie.fallbackPoster;
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <Text variant="h3">{tk.movie.title}</Text>
                      <StatusStamp label={tk.bookingRef} tone="sage" />
                    </div>
                    <Text variant="caption" muted style={{ marginTop: '3px' }}>
                      {tk.showtimeLabel} • {tk.movie.genre}
                    </Text>
                    <div style={{ marginTop: '8px' }}>
                      <StatusStamp label={`${t('tickets.seatsLabel')}: ${sortedSeats.join(', ')}`} tone="accent" />
                    </div>
                  </div>
                  <Button
                    title={t('tickets.pdfBtn')}
                    size="s"
                    variant="secondary"
                    icon={<FileDown size={15} />}
                    onClick={() =>
                      generateBookingTicketPdf({
                        bookingRef: tk.bookingRef,
                        movieTitle: tk.movie.title,
                        genre: tk.movie.genre,
                        showtimeLabel: tk.showtimeLabel,
                        seats: sortedSeats,
                        attendeeName: user.name,
                        attendeeEmail: user.email,
                        bookedAt: tk.bookedAt,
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
