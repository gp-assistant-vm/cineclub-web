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
        title={taken ? `Reserved by ${taken.userName}` : `Seat ${seatId}`}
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
        <span>SCREEN</span>
      </div>

      <div className="cc-columns-header">
        <span>LEFT COLUMN</span>
        <span className="cc-aisle-label">AISLE</span>
        <span>RIGHT COLUMN</span>
      </div>

      <div className="cc-seat-map" role="group" aria-label="Theater seating chart">
        {THEATER_ROWS.map((row) => (
          <div key={row} className="cc-seat-row">
            <div className="cc-seat-col">
              {LEFT_SEAT_COLS.map((c) => renderSeat(`${row}${c}`))}
            </div>
            <div className="cc-aisle-walkway" aria-label={`Row ${row} center walkway`}>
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
          <i className="cc-seat-dot available" /> Available
        </span>
        <span className="cc-legend-item">
          <i className="cc-seat-dot selected" /> Selected
        </span>
        <span className="cc-legend-item">
          <i className="cc-seat-dot reserved" /> Reserved
        </span>
      </div>
    </div>
  );
};
