export default async function handler(req: any, res: any) {
  const q = String(req.query?.q || '').trim();
  if (!q) {
    return res.status(200).json({ results: [] });
  }

  const results: Array<{ title: string; url: string; trailerUrl?: string }> = [];
  const seen = new Set<string>();

  const addResult = (title: string, url: string, trailerUrl = '') => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    results.push({ title, url, trailerUrl });
  };

  const imdbPromise = fetch(
    `https://v3.sg.media-imdb.com/suggestion/x/${encodeURIComponent(q.toLowerCase())}.json`,
    { headers: { 'User-Agent': 'Mozilla/5.0' } },
  )
    .then((r) => r.json())
    .then((data) => {
      const items = (data?.d || []) as Array<{
        l?: string;
        qid?: string;
        y?: number;
        i?: { imageUrl?: string };
      }>;
      items
        .filter((x) => x.i?.imageUrl && (!x.qid || x.qid === 'movie' || x.qid === 'tvMovie'))
        .forEach((x) => {
          const title = x.y ? `${x.l} (${x.y})` : x.l || q;
          // Resize IMDb image to clean 400px portrait
          const rawUrl = x.i!.imageUrl!;
          const url = rawUrl.replace(/\._V1_.*\.jpg$/i, '._V1_UX400_.jpg');
          addResult(title, url);
        });
    })
    .catch(() => {});

  const itunesPromise = fetch(
    `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&country=us&limit=50`,
  )
    .then((r) => r.json())
    .then((data) => {
      const items = (data?.results || []) as Array<{
        kind?: string;
        trackName?: string;
        artworkUrl100?: string;
        previewUrl?: string;
      }>;
      items
        .filter((r) => r.kind === 'feature-movie' && r.artworkUrl100)
        .forEach((r) => {
          addResult(
            r.trackName || q,
            r.artworkUrl100!.replace('100x100bb', '600x900bb'),
            r.previewUrl || '',
          );
        });
    })
    .catch(() => {});

  await Promise.all([imdbPromise, itunesPromise]);
  return res.status(200).json({ results: results.slice(0, 30) });
}
