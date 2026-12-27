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
  trailerUrl?: string;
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
      `https://itunes.apple.com/search?term=${encodeURIComponent(trimmed)}&country=us&limit=15`,
    );
    const data = await res.json();
    const results: PosterResult[] = (data.results || [])
      .filter((r: { kind?: string; artworkUrl100?: string }) => r.kind === 'feature-movie' && Boolean(r.artworkUrl100))
      .map((r: { trackName?: string; artworkUrl100: string; previewUrl?: string }) => ({
        title: r.trackName || trimmed,
        url: r.artworkUrl100.replace('100x100bb', '600x900bb'),
        trailerUrl: r.previewUrl || '',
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

/**
 * Deterministic media enrichment loop: fetches portrait poster + trailer video URL
 * for any published movie title without requiring an LLM.
 */
export async function enrichMovieMedia(
  title: string,
  existingPoster?: string,
): Promise<{ posterUrl: string; trailerUrl: string }> {
  const queries = [title.trim(), title.split(':')[0].trim()].filter(Boolean);
  for (const q of queries) {
    try {
      const res = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&country=us&limit=15`,
      );
      const data = await res.json();
      const hits = (data.results || []) as Array<{
        trackName?: string;
        artworkUrl100?: string;
        previewUrl?: string;
      }>;
      const movies = hits.filter((h: any) => h.kind === 'feature-movie');
      const withTrailer = movies.find((h) => h.previewUrl && h.artworkUrl100) || movies[0] || hits.find((h) => h.artworkUrl100);
      if (withTrailer) {
        return {
          posterUrl:
            existingPoster ||
            (withTrailer.artworkUrl100
              ? withTrailer.artworkUrl100.replace('100x100bb', '600x900bb')
              : ''),
          trailerUrl:
            withTrailer.previewUrl ||
            `https://www.youtube.com/results?search_query=${encodeURIComponent(`${title} official trailer`)}`,
        };
      }
    } catch {
      // try next query variant
    }
  }

  return {
    posterUrl: existingPoster || '',
    trailerUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${title} official trailer`)}`,
  };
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
];
