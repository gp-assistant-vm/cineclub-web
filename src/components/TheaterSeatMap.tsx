import { useI18n } from '~/i18n';
import type { SeatReservation } from '~/types';

export const THEATER_ROWS = ['A', 'B', 'C', 'D'] as const;
export const LEFT_SEAT_COLS = [1, 2, 3] as const;
export const RIGHT_SEAT_COLS = [4, 5, 6] as const;
export const TOTAL_THEATER_SEATS =
  THEATER_ROWS.length * (LEFT_SEAT_COLS.length + RIGHT_SEAT_COLS.length);

export interface TheaterSeatMapProps {
  reservations: SeatReservation[];
  selectedSeats: string[];
  onToggleSeat: (seatId: string) => void;
}

export const TheaterSeatMap = ({
  reservations,
  selectedSeats,
  onToggleSeat,
}: TheaterSeatMapProps) => {
  const { t } = useI18n();
  const reservedMap = new Map(reservations.map((r) => [r.seatId, r]));

  const renderSeat = (seatId: string) => {
    const taken = reservedMap.get(seatId);
    const isSelected = selectedSeats.includes(seatId);

    return (
      <button
        key={seatId}
        type="button"
        disabled={Boolean(taken)}
        onClick={() => onToggleSeat(seatId)}
        title={taken ? `${t('seatmap.reserved')}: ${taken.userName}` : seatId}
        aria-pressed={isSelected}
        className={`cc-seat-btn ${taken ? 'reserved' : isSelected ? 'selected' : ''}`}
      >
        {seatId}
      </button>
    );
  };

  return (
    <div className="cc-theater-container">
      <div className="cc-cinema-screen">
        <div className="cc-screen-curve" />
        <span>{t('seatmap.screen')}</span>
      </div>

      <div className="cc-columns-header">
        <span>{t('seatmap.left')}</span>
        <span className="cc-aisle-label">{t('seatmap.aisle')}</span>
        <span>{t('seatmap.right')}</span>
      </div>

      <div className="cc-seat-map" role="group" aria-label="Theater seating chart">
        {THEATER_ROWS.map((row) => (
          <div key={row} className="cc-seat-row">
            <div className="cc-seat-col">
              {LEFT_SEAT_COLS.map((c) => renderSeat(`${row}${c}`))}
            </div>
            <div className="cc-aisle-walkway" aria-label={`Row ${row}`}>
              {row}
            </div>
            <div className="cc-seat-col">
              {RIGHT_SEAT_COLS.map((c) => renderSeat(`${row}${c}`))}
            </div>
          </div>
        ))}
      </div>

      <div className="cc-seat-legend">
        <span className="cc-legend-item">
          <i className="cc-seat-dot available" /> {t('seatmap.available')}
        </span>
        <span className="cc-legend-item">
          <i className="cc-seat-dot selected" /> {t('seatmap.selected')}
        </span>
        <span className="cc-legend-item">
          <i className="cc-seat-dot reserved" /> {t('seatmap.reserved')}
        </span>
      </div>
    </div>
  );
};
