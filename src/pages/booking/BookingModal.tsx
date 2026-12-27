import { useEffect, useState } from 'react';
import { ExternalLink, FileDown, Play, X } from 'lucide-react';
import { BottomSheetModal, Button, StatusStamp, Text, TheaterSeatMap } from '~/components';
import { useI18n } from '~/i18n';
import { generateBookingTicketPdf, reserveSeats } from '~/services';
import type { MovieEvent, SeatReservation, UserProfile } from '~/types';

export interface BookingModalProps {
  movie: MovieEvent | null;
  reservations: SeatReservation[];
  user: UserProfile;
  onClose: () => void;
  onBooked: (message: string) => void;
}

export const BookingModal = ({
  movie,
  reservations,
  user,
  onClose,
  onBooked,
}: BookingModalProps) => {
  const { t } = useI18n();
  const [showtimeLabel, setShowtimeLabel] = useState('');
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [showTrailer, setShowTrailer] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (movie) {
      setShowtimeLabel(movie.schedules[0]?.label || 'Hoy 20:00');
      setSelectedSeats([]);
      setShowTrailer(false);
      setError('');
    }
  }, [movie]);

  if (!movie) return null;

  const showtimeReservations = reservations.filter(
    (r) => r.movieId === movie.id && r.showtimeLabel === showtimeLabel,
  );

  const isDirectVideo = Boolean(
    movie.trailerUrl && /\.(mp4|m4v|webm)(\?|$)/i.test(movie.trailerUrl),
  );

  const toggleSeat = (seatId: string) => {
    setSelectedSeats((prev) =>
      prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId],
    );
  };

  const handleConfirm = async () => {
    if (selectedSeats.length === 0) return;
    setSubmitting(true);
    setError('');
    const sortedSeats = [...selectedSeats].sort();
    const res = await reserveSeats({
      movieId: movie.id,
      showtimeLabel,
      seats: sortedSeats,
      user,
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Error');
      return;
    }

    generateBookingTicketPdf({
      bookingRef: res.bookingRef,
      movieTitle: movie.title,
      genre: movie.genre,
      showtimeLabel,
      seats: sortedSeats,
      attendeeName: user.name,
      attendeeEmail: user.email,
      bookedAt: res.bookedAt,
    });

    onBooked(t('booking.reservedToast', { seats: sortedSeats.join(', '), ref: res.bookingRef }));
    onClose();
  };

  return (
    <BottomSheetModal
      open={Boolean(movie)}
      onClose={onClose}
      title={movie.title}
      eyebrow={`${movie.genre} • ${t('booking.hostedBy')} ${movie.hostName.toUpperCase()}`}
      wide
    >
      <div className="cc-booking-head">
        <img
          src={movie.poster}
          alt={movie.title}
          className="cc-booking-thumb"
          onError={(e) => {
            e.currentTarget.src = movie.fallbackPoster;
          }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          <Text variant="body" muted>
            {movie.description || t('booking.defaultDesc')}
          </Text>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <StatusStamp label={t('booking.freeBadge')} tone="sage" />
            {movie.trailerUrl && isDirectVideo && (
              <Button
                title={showTrailer ? t('booking.hideTrailer') : t('booking.watchTrailer')}
                size="s"
                variant="secondary"
                icon={showTrailer ? <X size={14} /> : <Play size={14} />}
                onClick={() => setShowTrailer((prev) => !prev)}
              />
            )}
            {movie.trailerUrl && !isDirectVideo && (
              <a
                href={movie.trailerUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '0.78rem',
                  color: '#f5c518',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                <ExternalLink size={14} /> {t('booking.watchTrailer')}
              </a>
            )}
          </div>
        </div>
      </div>

      {showTrailer && isDirectVideo && movie.trailerUrl && (
        <video
          src={movie.trailerUrl}
          controls
          autoPlay
          playsInline
          style={{
            width: '100%',
            borderRadius: '10px',
            maxHeight: '240px',
            background: '#000',
          }}
        />
      )}

      <div>
        <Text variant="eyebrow" muted style={{ marginBottom: '8px' }}>
          {t('booking.selectSchedule')}
        </Text>
        <div className="cc-pill-row">
          {movie.schedules.map((s) => (
            <button
              key={s.label}
              type="button"
              className={`cc-filter-pill ${s.label === showtimeLabel ? 'active' : ''}`}
              onClick={() => {
                setShowtimeLabel(s.label);
                setSelectedSeats([]);
                setError('');
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <TheaterSeatMap
        reservations={showtimeReservations}
        selectedSeats={selectedSeats}
        onToggleSeat={toggleSeat}
      />

      {error && (
        <div className="cc-error-box" role="alert">
          {error}
        </div>
      )}

      <div className="cc-booking-footer">
        <div>
          <Text variant="caption" muted>
            {t('booking.selectedSeats')}
          </Text>
          <Text variant="h3" accent>
            {selectedSeats.length ? [...selectedSeats].sort().join(', ') : t('booking.noneSelected')}
          </Text>
        </div>
        <Button
          title={submitting ? t('booking.confirming') : t('booking.confirmBtn')}
          disabled={selectedSeats.length === 0 || submitting}
          onClick={handleConfirm}
          icon={<FileDown size={17} />}
        />
      </div>
    </BottomSheetModal>
  );
};
