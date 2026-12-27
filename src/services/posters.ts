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
  {
    title: 'Interstellar',
    url: 'https://is1-ssl.mzstatic.com/image/thumb/Video5/v4/94/0b/4e/940b4e58-6628-dfb4-2565-5521c11dcdd4/pr_source.lsr/600x900bb.jpg',
    trailerUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video111/v4/54/b7/37/54b737f0-63c2-77ed-44b3-4f7e2d34f386/mzvf_806821658861734960.640x354.h264lc.U.p.m4v',
  },
  {
    title: 'Dune: Part Two',
    url: 'https://is1-ssl.mzstatic.com/image/thumb/Video221/v4/71/a8/31/71a8312e-a20a-29b2-af70-5cab08908657/aca7621e-74e7-419a-96cd-5aaff99fb0cc_DUNE_PART2_V_DD_KA_TT_2000x3000_300dpi_EN-srgb.lsr/600x900bb.jpg',
  },
  {
    title: 'The Batman',
    url: 'https://is1-ssl.mzstatic.com/image/thumb/Video116/v4/f6/7f/d8/f67fd824-b916-253c-61e7-5cbc659b8412/pr_source.lsr/600x900bb.jpg',
  },
  {
    title: 'The Amazing Spider-Man',
    url: 'https://is1-ssl.mzstatic.com/image/thumb/Video221/v4/92/49/ed/9249eddf-735a-1465-a757-551095cb17aa/DP_10224160_AMAZINGSPIDER-MAN2THE_2000x3000_20THANNIVERSARYKeyArt.jpg/600x900bb.jpg',
  },
  {
    title: 'Across the Spider-Verse',
    url: 'https://is1-ssl.mzstatic.com/image/thumb/Video221/v4/5e/88/10/5e8810c1-9025-b950-8dae-cfdcb7dbd75f/DP_10232262_SPIDER-MANACROSSTHESPIDER-VERSE_2000x3000_PURPLEHUEKeyArt.jpg/600x900bb.jpg',
  },
  {
    title: 'Superman: Man of Tomorrow',
    url: 'https://is1-ssl.mzstatic.com/image/thumb/Video123/v4/23/ff/43/23ff43e0-43c5-28ed-36f7-448923fbb2a7/pr_source.jpg/600x900bb.jpg',
    trailerUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video114/v4/04/64/9b/04649bab-6125-2913-b653-ffd7db561dbe/mzvf_7499864671000045183.640x480.h264lc.U.p.m4v',
  },
];

export async function searchWebPosters(query: string): Promise<PosterResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return SUGGESTED_POSTERS;

  try {
    const apiRes = await fetch(`/api/search-posters?q=${encodeURIComponent(trimmed)}`);
    if (apiRes.ok) {
      const apiData = await apiRes.json();
      if (Array.isArray(apiData.results) && apiData.results.length > 0) {
        return apiData.results;
      }
    }
  } catch {
    // fallback to direct iTunes search
  }

  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(trimmed)}&country=us&limit=50`,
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
        kind?: string;
        trackName?: string;
        artworkUrl100?: string;
        previewUrl?: string;
      }>;
      const movies = hits.filter((h) => h.kind === 'feature-movie');
      const withTrailer =
        movies.find((h) => h.previewUrl && h.artworkUrl100) ||
        movies[0] ||
        hits.find((h) => h.artworkUrl100);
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
    poster: SUGGESTED_POSTERS[3].url,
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
