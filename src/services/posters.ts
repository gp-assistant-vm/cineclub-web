import type { MovieEvent } from '~/types';

export function makeSvgPoster(title: string, subtitle: string, c1: string, c2: string): string {
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const safeSub = subtitle.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="400" height="600" fill="url(#g)"/>
    <circle cx="310" cy="120" r="140" fill="rgba(245,197,24,0.12)"/>
    <circle cx="80" cy="480" r="160" fill="rgba(255,255,255,0.06)"/>
    <rect x="28" y="28" width="344" height="544" rx="14" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="2"/>
    <text x="44" y="84" fill="#f5c518" font-family="Inter, sans-serif" font-size="18" font-weight="700" letter-spacing="3">${safeSub.toUpperCase()}</text>
    <text x="44" y="470" fill="#ffffff" font-family="Inter, sans-serif" font-size="32" font-weight="800">${safeTitle.slice(0, 18)}</text>
    <text x="44" y="512" fill="rgba(255,255,255,0.72)" font-family="Inter, sans-serif" font-size="19" font-weight="600">${safeTitle.length > 18 ? safeTitle.slice(18, 36) : 'CINECLUB SCREENING'}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export interface PosterResult {
  title: string;
  url: string;
}

export const SUGGESTED_POSTERS: PosterResult[] = [
  { title: 'Interstellar', url: makeSvgPoster('Interstellar', 'Sci-Fi', '#0f172a', '#1e3a8a') },
  { title: 'Inception', url: makeSvgPoster('Inception', 'Sci-Fi', '#1f2937', '#4b5563') },
  { title: 'Parasite', url: makeSvgPoster('Parasite', 'Drama', '#14532d', '#052e16') },
  { title: 'Whiplash', url: makeSvgPoster('Whiplash', 'Drama', '#451a03', '#92400e') },
  { title: 'Blade Runner 2049', url: makeSvgPoster('Blade Runner 2049', 'Sci-Fi', '#7c2d12', '#0f172a') },
  { title: 'Everything Everywhere', url: makeSvgPoster('Everything Everywhere', 'Action', '#581c87', '#be185d') },
];

export async function searchWebPosters(query: string): Promise<PosterResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return SUGGESTED_POSTERS;

  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(trimmed)}&media=movie&entity=movie&limit=8`,
    );
    const data = await res.json();
    const results: PosterResult[] = (data.results || [])
      .filter((r: { artworkUrl100?: string }) => Boolean(r.artworkUrl100))
      .map((r: { trackName?: string; artworkUrl100: string }) => ({
        title: r.trackName || trimmed,
        url: r.artworkUrl100.replace('100x100bb', '400x600bb'),
      }));

    if (results.length > 0) return results;
  } catch {
    // Fallback below if offline or blocked
  }

  return [
    { title: trimmed, url: makeSvgPoster(trimmed, 'Movie Event', '#1e3a8a', '#0f172a') },
    ...SUGGESTED_POSTERS,
  ];
}

export const SEED_MOVIES: MovieEvent[] = [
  {
    id: 'm-spiderman',
    title: 'The Amazing Spider-Man',
    genre: 'Action',
    hostName: 'CineClub Main',
    hostEmail: 'alex@cineclub.app',
    isCommunity: false,
    description: 'Special 4K restoration screening in our 24-seat private screening room.',
    poster:
      'https://is1-ssl.mzstatic.com/image/thumb/Video125/v4/54/a7/d1/54a7d1e1-3e3f-9d90-2413-02f1098229d5/contsched.wryxhjzk.lsr/400x600bb.jpg',
    fallbackPoster: makeSvgPoster('Spider-Man', 'Action • IMAX', '#1d2671', '#c33764'),
    backdrop: makeSvgPoster('The Amazing Spider-Man', 'Featured Screening', '#161b33', '#7a1c38'),
    schedules: [
      { day: 'today', time: '19:30', label: 'Today 19:30' },
      { day: 'today', time: '22:00', label: 'Today 22:00' },
      { day: 'tomorrow', time: '18:30', label: 'Tomorrow 18:30' },
    ],
    createdAt: '2026-12-26T12:00:00Z',
  },
  {
    id: 'm-dune',
    title: 'Dune: Part Two',
    genre: 'Sci-Fi',
    hostName: 'CineClub Main',
    hostEmail: 'alex@cineclub.app',
    isCommunity: false,
    description: 'Paul Atreides unites with Chani and the Fremen on Arrakis.',
    poster:
      'https://is1-ssl.mzstatic.com/image/thumb/Video221/v4/0f/0d/41/0f0d4131-16f0-e3d8-334a-d48bc3a16a9f/contsched.nhcxyeou.lsr/400x600bb.jpg',
    fallbackPoster: makeSvgPoster('Dune: Part Two', 'Sci-Fi • Epic', '#4e2a14', '#1b1410'),
    schedules: [
      { day: 'today', time: '20:15', label: 'Today 20:15' },
      { day: 'tomorrow', time: '21:00', label: 'Tomorrow 21:00' },
    ],
    createdAt: '2026-12-26T12:05:00Z',
  },
  {
    id: 'm-batman',
    title: 'The Batman',
    genre: 'Thriller',
    hostName: 'CineClub Main',
    hostEmail: 'alex@cineclub.app',
    isCommunity: false,
    description: 'Gotham City noir mystery screening.',
    poster:
      'https://is1-ssl.mzstatic.com/image/thumb/Video112/v4/44/51/53/44515350-98a0-6e89-725b-9f079199c610/contsched.yexuqmka.lsr/400x600bb.jpg',
    fallbackPoster: makeSvgPoster('The Batman', 'Thriller • Noir', '#2c0703', '#0b0c10'),
    schedules: [
      { day: 'today', time: '17:00', label: 'Today 17:00' },
      { day: 'weekend', time: '20:30', label: 'Sat 20:30' },
    ],
    createdAt: '2026-12-26T12:10:00Z',
  },
  {
    id: 'm-jumanji',
    title: 'Jumanji: The Next Level',
    genre: 'Comedy',
    hostName: 'CineClub Main',
    hostEmail: 'alex@cineclub.app',
    isCommunity: false,
    description: 'The gang returns to the game with unexpected avatars.',
    poster:
      'https://is1-ssl.mzstatic.com/image/thumb/Video113/v4/7b/22/8c/7b228c88-3f2b-3f3f-2231-c849f834e70e/contsched.dsmvudxz.lsr/400x600bb.jpg',
    fallbackPoster: makeSvgPoster('Jumanji', 'Comedy • Adventure', '#134e5e', '#71b280'),
    schedules: [
      { day: 'tomorrow', time: '16:00', label: 'Tomorrow 16:00' },
      { day: 'weekend', time: '18:00', label: 'Sun 18:00' },
    ],
    createdAt: '2026-12-26T12:15:00Z',
  },
  {
    id: 'm-aquaman',
    title: 'Aquaman',
    genre: 'Action',
    hostName: 'CineClub Main',
    hostEmail: 'alex@cineclub.app',
    isCommunity: false,
    description: 'Arthur Curry claims his rightful place as king of Atlantis.',
    poster:
      'https://is1-ssl.mzstatic.com/image/thumb/Video124/v4/a7/f8/d2/a7f8d238-88f4-4c6c-0046-47c3e4c36d45/contsched.qfjxjzmk.lsr/400x600bb.jpg',
    fallbackPoster: makeSvgPoster('Aquaman', 'Action • Fantasy', '#0f2027', '#2c5364'),
    schedules: [{ day: 'weekend', time: '19:00', label: 'Sat 19:00' }],
    createdAt: '2026-12-26T12:20:00Z',
  },
  {
    id: 'm-spiderverse',
    title: 'Into the Spider-Verse',
    genre: 'Animation',
    hostName: 'Maya Lin',
    hostEmail: 'maya@cineclub.app',
    isCommunity: true,
    description: 'Member-hosted screening with post-credits animation discussion.',
    poster:
      'https://is1-ssl.mzstatic.com/image/thumb/Video114/v4/7c/a0/9c/7ca09c51-6b80-a7d2-71c5-58a02e9f8831/contsched.hxzqkmyb.lsr/400x600bb.jpg',
    fallbackPoster: makeSvgPoster('Spider-Verse', 'Animation • Event', '#4a00e0', '#8e2de2'),
    schedules: [
      { day: 'today', time: '21:00', label: 'Today 21:00' },
      { day: 'weekend', time: '15:30', label: 'Sat 15:30' },
    ],
    createdAt: '2026-12-26T12:25:00Z',
  },
];
