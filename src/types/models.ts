export interface UserProfile {
  email: string;
  name: string;
}

export interface MovieSchedule {
  day: 'today' | 'tomorrow' | 'weekend';
  date?: string;
  time: string;
  label: string;
}

export interface MovieEvent {
  id: string;
  title: string;
  genre: string;
  hostName: string;
  hostEmail: string;
  isCommunity: boolean;
  description: string;
  poster: string;
  fallbackPoster: string;
  trailerUrl?: string;
  backdrop?: string;
  schedules: MovieSchedule[];
  createdAt: string;
}

export interface SeatReservation {
  id: string;
  movieId: string;
  showtimeLabel: string;
  seatId: string;
  userEmail: string;
  userName: string;
  bookingRef: string;
  bookedAt: string;
}

export type TimeFilter = 'all' | 'today' | 'tonight' | 'tomorrow' | 'weekend';
export type AppTab = 'schedules' | 'calendar' | 'post' | 'tickets';
