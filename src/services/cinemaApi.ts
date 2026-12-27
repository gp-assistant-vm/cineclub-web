import type { MovieEvent, SeatReservation, UserProfile } from '~/types';
import { SEED_MOVIES, makeSvgPoster } from './posters';
import { isSupabaseConfigured, supabase } from './supabase';

const STORAGE_KEY = 'cineclub_react_v1';

interface LocalDb {
  invitedEmails: string[];
  movies: MovieEvent[];
  reservations: SeatReservation[];
  currentUser: UserProfile | null;
}

const DEFAULT_INVITED = ['alex@cineclub.app', 'maya@cineclub.app', 'sam@cineclub.app'];

function loadLocalDb(): LocalDb {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocalDb;
      if (parsed && Array.isArray(parsed.movies)) return parsed;
    }
  } catch {
    // ignore invalid localStorage
  }
  return {
    invitedEmails: DEFAULT_INVITED,
    movies: SEED_MOVIES,
    reservations: [
      {
        id: 'res-seed-1',
        movieId: 'm-spiderman',
        showtimeLabel: 'Today 19:30',
        seatId: 'B2',
        userEmail: 'maya@cineclub.app',
        userName: 'Maya Lin',
        bookingRef: 'CC-1042',
        bookedAt: '2026-12-26T15:00:00Z',
      },
      {
        id: 'res-seed-2',
        movieId: 'm-spiderman',
        showtimeLabel: 'Today 19:30',
        seatId: 'B3',
        userEmail: 'maya@cineclub.app',
        userName: 'Maya Lin',
        bookingRef: 'CC-1042',
        bookedAt: '2026-12-26T15:00:00Z',
      },
    ],
    currentUser: null,
  };
}

function saveLocalDb(db: LocalDb): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export async function loginWithInvitation(
  emailInput: string,
  nameInput: string,
): Promise<{ ok: boolean; user?: UserProfile; error?: string }> {
  const email = emailInput.trim().toLowerCase();
  const name = nameInput.trim();
  if (!email || !name) {
    return { ok: false, error: 'Please enter both your invited email and display name.' };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('invited_emails')
      .select('email')
      .eq('email', email)
      .maybeSingle();

    if (error) return { ok: false, error: error.message };
    if (!data) {
      return {
        ok: false,
        error: 'This email is not on the invitation allowlist yet. Ask a host to invite you.',
      };
    }

    const user = { email, name };
    const db = loadLocalDb();
    db.currentUser = user;
    saveLocalDb(db);
    return { ok: true, user };
  }

  const db = loadLocalDb();
  if (!db.invitedEmails.includes(email)) {
    return {
      ok: false,
      error:
        'Email not in demo allowlist. Try alex@cineclub.app, maya@cineclub.app, sam@cineclub.app, or click "Grant Demo Invite".',
    };
  }
  const user = { email, name };
  db.currentUser = user;
  saveLocalDb(db);
  return { ok: true, user };
}

export function grantDemoInvite(emailInput: string): void {
  const email = emailInput.trim().toLowerCase();
  if (!email) return;
  const db = loadLocalDb();
  if (!db.invitedEmails.includes(email)) {
    db.invitedEmails.push(email);
    saveLocalDb(db);
  }
}

export function getStoredUser(): UserProfile | null {
  return loadLocalDb().currentUser;
}

export function logoutUser(): void {
  const db = loadLocalDb();
  db.currentUser = null;
  saveLocalDb(db);
}

export async function fetchMovies(): Promise<MovieEvent[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('movie_events')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      return data.map((row) => ({
        id: row.id,
        title: row.title,
        genre: row.genre,
        hostName: row.host_name,
        hostEmail: row.host_email,
        isCommunity: Boolean(row.is_community),
        description: row.description || '',
        poster: row.poster_url,
        fallbackPoster: makeSvgPoster(row.title, row.genre, '#1f2937', '#111827'),
        schedules: row.schedules || [],
        createdAt: row.created_at,
      }));
    }
  }
  return loadLocalDb().movies;
}

export async function createMovieEvent(
  event: Omit<MovieEvent, 'id' | 'createdAt'>,
): Promise<MovieEvent> {
  const created: MovieEvent = {
    ...event,
    id: `m-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('movie_events')
      .insert({
        title: created.title,
        genre: created.genre,
        host_name: created.hostName,
        host_email: created.hostEmail,
        is_community: created.isCommunity,
        description: created.description,
        poster_url: created.poster,
        schedules: created.schedules,
      })
      .select()
      .single();

    if (!error && data) {
      return { ...created, id: data.id, createdAt: data.created_at };
    }
  }

  const db = loadLocalDb();
  db.movies.unshift(created);
  saveLocalDb(db);
  return created;
}

export async function fetchReservations(): Promise<SeatReservation[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('reservations')
      .select('*')
      .order('booked_at', { ascending: false });

    if (!error && data) {
      return data.map((r) => ({
        id: r.id,
        movieId: r.movie_id,
        showtimeLabel: r.showtime_label,
        seatId: r.seat_id,
        userEmail: r.user_email,
        userName: r.user_name,
        bookingRef: r.booking_ref,
        bookedAt: r.booked_at,
      }));
    }
  }
  return loadLocalDb().reservations;
}

export async function reserveSeats(params: {
  movieId: string;
  showtimeLabel: string;
  seats: string[];
  user: UserProfile;
}): Promise<{ ok: boolean; bookingRef: string; bookedAt: string; error?: string }> {
  const bookingRef = `CC-${Math.floor(1000 + Math.random() * 9000)}`;
  const bookedAt = new Date().toISOString();

  if (isSupabaseConfigured && supabase) {
    const rows = params.seats.map((seatId) => ({
      movie_id: params.movieId,
      showtime_label: params.showtimeLabel,
      seat_id: seatId,
      user_email: params.user.email,
      user_name: params.user.name,
      booking_ref: bookingRef,
      booked_at: bookedAt,
    }));

    const { error } = await supabase.from('reservations').insert(rows);
    if (error) {
      return {
        ok: false,
        bookingRef,
        bookedAt,
        error: 'One or more selected seats were just reserved by another member.',
      };
    }
    return { ok: true, bookingRef, bookedAt };
  }

  const db = loadLocalDb();
  const conflict = db.reservations.some(
    (r) =>
      r.movieId === params.movieId &&
      r.showtimeLabel === params.showtimeLabel &&
      params.seats.includes(r.seatId),
  );
  if (conflict) {
    return { ok: false, bookingRef, bookedAt, error: 'One or more seats are already reserved.' };
  }

  params.seats.forEach((seatId) => {
    db.reservations.push({
      id: `res-${Date.now()}-${seatId}`,
      movieId: params.movieId,
      showtimeLabel: params.showtimeLabel,
      seatId,
      userEmail: params.user.email,
      userName: params.user.name,
      bookingRef,
      bookedAt,
    });
  });
  saveLocalDb(db);
  return { ok: true, bookingRef, bookedAt };
}
