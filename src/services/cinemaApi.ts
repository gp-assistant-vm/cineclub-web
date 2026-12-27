import type { MovieEvent, SeatReservation, UserProfile } from '~/types';
import { SEED_MOVIES, makeSvgPoster } from './posters';
import { isSupabaseConfigured, supabase } from './supabase';

const STORAGE_KEY = 'cineclub_react_v1';

interface LocalDb {
  invitedEmails: Array<{
    email: string;
    inviteToken: string;
    status: 'pending' | 'active';
    fullName: string;
    passwordHash: string;
  }>;
  movies: MovieEvent[];
  reservations: SeatReservation[];
  currentUser: UserProfile | null;
}

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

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
    invitedEmails: [
      { email: 'alex@cineclub.app', inviteToken: 'demo-alex', status: 'pending', fullName: '', passwordHash: '' },
      { email: 'maya@cineclub.app', inviteToken: 'demo-maya', status: 'pending', fullName: '', passwordHash: '' },
    ],
    movies: SEED_MOVIES,
    reservations: [],
    currentUser: null,
  };
}

function saveLocalDb(db: LocalDb): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export async function lookupInviteToken(token: string): Promise<{
  ok: boolean;
  email?: string;
  status?: string;
  fullName?: string;
  error?: string;
}> {
  const cleanToken = token.trim();
  if (!cleanToken) return { ok: false, error: 'Missing invite token.' };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('invited_emails')
      .select('email, status, full_name')
      .eq('invite_token', cleanToken)
      .maybeSingle();

    if (error) return { ok: false, error: error.message };
    if (!data) return { ok: false, error: 'Invalid or expired invitation link.' };
    return { ok: true, email: data.email, status: data.status, fullName: data.full_name || '' };
  }

  const db = loadLocalDb();
  const found = db.invitedEmails.find((i) => i.inviteToken === cleanToken);
  if (!found) return { ok: false, error: 'Invalid invitation link.' };
  return { ok: true, email: found.email, status: found.status, fullName: found.fullName };
}

export async function completeInvitedProfile(params: {
  email: string;
  fullName: string;
  password: string;
}): Promise<{ ok: boolean; user?: UserProfile; error?: string }> {
  const email = params.email.trim().toLowerCase();
  const fullName = params.fullName.trim();
  if (!email || !fullName || params.password.length < 6) {
    return { ok: false, error: 'Enter your full name and a password of at least 6 characters.' };
  }

  const passwordHash = await sha256Hex(params.password);

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('invited_emails')
      .update({
        full_name: fullName,
        password_hash: passwordHash,
        status: 'active',
      })
      .eq('email', email);

    if (error) return { ok: false, error: error.message };
    const user = { email, name: fullName };
    const db = loadLocalDb();
    db.currentUser = user;
    saveLocalDb(db);
    return { ok: true, user };
  }

  const db = loadLocalDb();
  const entry = db.invitedEmails.find((i) => i.email === email);
  if (!entry) return { ok: false, error: 'Email is not on the invitation allowlist.' };
  entry.fullName = fullName;
  entry.passwordHash = passwordHash;
  entry.status = 'active';
  const user = { email, name: fullName };
  db.currentUser = user;
  saveLocalDb(db);
  return { ok: true, user };
}

export async function loginWithEmailPassword(
  emailInput: string,
  password: string,
): Promise<{
  ok: boolean;
  needsOnboarding?: boolean;
  email?: string;
  user?: UserProfile;
  error?: string;
}> {
  const email = emailInput.trim().toLowerCase();
  if (!email) return { ok: false, error: 'Enter your invited email.' };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('invited_emails')
      .select('email, status, full_name, password_hash')
      .eq('email', email)
      .maybeSingle();

    if (error) return { ok: false, error: error.message };
    if (!data) {
      return { ok: false, error: 'This email is not on the invitation allowlist yet.' };
    }

    if (!data.password_hash || data.status === 'pending') {
      return { ok: false, needsOnboarding: true, email: data.email };
    }

    const hash = await sha256Hex(password);
    if (hash !== data.password_hash) {
      return { ok: false, error: 'Incorrect password.' };
    }

    const user = { email: data.email, name: data.full_name || data.email.split('@')[0] };
    const db = loadLocalDb();
    db.currentUser = user;
    saveLocalDb(db);
    return { ok: true, user };
  }

  const db = loadLocalDb();
  const entry = db.invitedEmails.find((i) => i.email === email);
  if (!entry) return { ok: false, error: 'Email not on allowlist.' };
  if (!entry.passwordHash || entry.status === 'pending') {
    return { ok: false, needsOnboarding: true, email: entry.email };
  }
  const hash = await sha256Hex(password);
  if (hash !== entry.passwordHash) return { ok: false, error: 'Incorrect password.' };
  const user = { email: entry.email, name: entry.fullName || entry.email.split('@')[0] };
  db.currentUser = user;
  saveLocalDb(db);
  return { ok: true, user };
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
        trailerUrl: row.trailer_url || '',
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
        trailer_url: created.trailerUrl || '',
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
