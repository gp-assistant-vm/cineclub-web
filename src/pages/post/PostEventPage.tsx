import { useState, type FormEvent } from 'react';
import { Search, Sparkles, Upload } from 'lucide-react';
import { Button, Card, Text, TextInput } from '~/components';
import {
  SUGGESTED_POSTERS,
  createMovieEvent,
  enrichMovieMedia,
  makeSvgPoster,
  searchWebPosters,
  type PosterResult,
} from '~/services';
import type { MovieEvent, UserProfile } from '~/types';

export interface PostEventPageProps {
  user: UserProfile;
  onCreated: (movie: MovieEvent) => void;
  onCancel: () => void;
}

export const PostEventPage = ({ user, onCreated, onCancel }: PostEventPageProps) => {
  const [posterQuery, setPosterQuery] = useState('');
  const [posterResults, setPosterResults] = useState<PosterResult[]>(SUGGESTED_POSTERS);
  const [searching, setSearching] = useState(false);
  const [selectedPoster, setSelectedPoster] = useState('');
  const [selectedTrailer, setSelectedTrailer] = useState('');
  const [customUrl, setCustomUrl] = useState('');

  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('Action');
  const [day, setDay] = useState<'today' | 'tomorrow' | 'weekend'>('today');
  const [time, setTime] = useState('20:00');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSearchPosters = async () => {
    setSearching(true);
    const results = await searchWebPosters(posterQuery);
    setPosterResults(results);
    setSearching(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);

    // Deterministic media enrichment: guarantees portrait + trailer for every published movie
    const enriched = await enrichMovieMedia(title.trim(), customUrl.trim() || selectedPoster);
    const fallback = makeSvgPoster(title.trim(), genre, '#3b0764', '#111827');
    const poster = enriched.posterUrl || fallback;
    const trailerUrl = selectedTrailer || enriched.trailerUrl;
    const dayPrefix = day === 'today' ? 'Today' : day === 'tomorrow' ? 'Tomorrow' : 'Weekend';

    const created = await createMovieEvent({
      title: title.trim(),
      genre,
      hostName: user.name,
      hostEmail: user.email,
      isCommunity: true,
      description: description.trim() || `Hosted by ${user.name}`,
      poster,
      fallbackPoster: fallback,
      trailerUrl,
      schedules: [{ day, time, label: `${dayPrefix} ${time}` }],
    });
    setSaving(false);
    onCreated(created);
  };

  const activePreview = customUrl.trim() || selectedPoster;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <Text variant="eyebrow" accent>
          HOST A SCREENING
        </Text>
        <Text variant="h1">Post Movie Event</Text>
      </div>

      <Card>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
            <TextInput
              label="Search Movie Portrait & Trailer (Web)"
              placeholder="e.g. Dune, Spider-Man, Interstellar..."
              value={posterQuery}
              onChange={(e) => setPosterQuery(e.target.value)}
            />
            <Button
              title={searching ? 'Searching...' : 'Search'}
              variant="secondary"
              onClick={handleSearchPosters}
              disabled={searching}
              icon={<Search size={16} />}
            />
          </div>

          <div className="cc-poster-picker-grid">
            {posterResults.map((item) => (
              <button
                key={`${item.title}-${item.url.slice(0, 24)}`}
                type="button"
                className={`cc-poster-option ${selectedPoster === item.url ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedPoster(item.url);
                  if (item.trailerUrl) setSelectedTrailer(item.trailerUrl);
                  if (item.url.startsWith('http')) setCustomUrl(item.url);
                  if (!title.trim()) setTitle(item.title);
                }}
              >
                <img src={item.url} alt={item.title} />
              </button>
            ))}
          </div>

          <div className="cc-post-form-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Text variant="caption" muted>
                Selected Portrait
              </Text>
              <div className="cc-poster-preview-box">
                {activePreview ? (
                  <img src={activePreview} alt="Selected poster" />
                ) : (
                  <span>Auto-fetched on publish</span>
                )}
              </div>
              <TextInput
                label="Or Poster URL"
                type="url"
                placeholder="https://..."
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <TextInput
                label="Movie Title"
                required
                placeholder="e.g. Spider-Man: Across the Spider-Verse"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <div className="cc-two-col">
                <label className="cc-select-field">
                  <span>Genre</span>
                  <select value={genre} onChange={(e) => setGenre(e.target.value)}>
                    <option value="Action">Action</option>
                    <option value="Sci-Fi">Sci-Fi</option>
                    <option value="Drama">Drama</option>
                    <option value="Comedy">Comedy</option>
                    <option value="Thriller">Thriller</option>
                    <option value="Animation">Animation</option>
                    <option value="Horror">Horror</option>
                  </select>
                </label>

                <label className="cc-select-field">
                  <span>Day</span>
                  <select
                    value={day}
                    onChange={(e) => setDay(e.target.value as 'today' | 'tomorrow' | 'weekend')}
                  >
                    <option value="today">Today</option>
                    <option value="tomorrow">Tomorrow</option>
                    <option value="weekend">This Weekend</option>
                  </select>
                </label>
              </div>

              <TextInput
                label="Showtime (24h)"
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />

              <label className="cc-select-field">
                <span>Event Notes</span>
                <textarea
                  rows={2}
                  placeholder="Doors open 15 min before screening..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </label>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', color: '#9ca3af' }}>
                <Sparkles size={14} color="#f5c518" />
                <span>Trailer &amp; portrait are automatically enriched on publish.</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <Button title="Cancel" variant="secondary" onClick={onCancel} />
            <Button
              type="submit"
              title={saving ? 'Enriching & Publishing...' : 'Publish Movie Event'}
              disabled={saving}
              icon={<Upload size={16} />}
            />
          </div>
        </form>
      </Card>
    </div>
  );
};
