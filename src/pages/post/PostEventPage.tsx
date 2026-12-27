import { useState, type FormEvent } from 'react';
import { Search, Sparkles, Upload } from 'lucide-react';
import { Button, Card, Text, TextInput } from '~/components';
import { useI18n } from '~/i18n';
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
  const { t } = useI18n();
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

    const enriched = await enrichMovieMedia(title.trim(), customUrl.trim() || selectedPoster);
    const fallback = makeSvgPoster(title.trim(), genre, '#3b0764', '#111827');
    const poster = enriched.posterUrl || fallback;
    const trailerUrl = selectedTrailer || enriched.trailerUrl;
    const dayPrefix =
      day === 'today' ? t('post.dayToday') : day === 'tomorrow' ? t('post.dayTomorrow') : t('post.dayWeekend');

    const created = await createMovieEvent({
      title: title.trim(),
      genre,
      hostName: user.name,
      hostEmail: user.email,
      isCommunity: true,
      description: description.trim() || `${user.name}`,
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
          {t('post.eyebrow')}
        </Text>
        <Text variant="h1">{t('post.title')}</Text>
      </div>

      <Card>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
            <TextInput
              label={t('post.searchLabel')}
              placeholder={t('post.searchPlaceholder')}
              value={posterQuery}
              onChange={(e) => setPosterQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSearchPosters();
                }
              }}
            />
            <Button
              title={searching ? t('post.searching') : t('post.searchBtn')}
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
                {t('post.selectedPortrait')}
              </Text>
              <div className="cc-poster-preview-box">
                {activePreview ? (
                  <img src={activePreview} alt={t('post.selectedPortrait')} />
                ) : (
                  <span>{t('post.autoFetched')}</span>
                )}
              </div>
              <TextInput
                label={t('post.orPosterUrl')}
                type="url"
                placeholder="https://..."
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <TextInput
                label={t('post.movieTitle')}
                required
                placeholder={t('post.movieTitlePlaceholder')}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <div className="cc-two-col">
                <label className="cc-select-field">
                  <span>{t('post.genre')}</span>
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
                  <span>{t('post.day')}</span>
                  <select
                    value={day}
                    onChange={(e) => setDay(e.target.value as 'today' | 'tomorrow' | 'weekend')}
                  >
                    <option value="today">{t('post.dayToday')}</option>
                    <option value="tomorrow">{t('post.dayTomorrow')}</option>
                    <option value="weekend">{t('post.dayWeekend')}</option>
                  </select>
                </label>
              </div>

              <TextInput
                label={t('post.showtime')}
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />

              <label className="cc-select-field">
                <span>{t('post.notes')}</span>
                <textarea
                  rows={2}
                  placeholder={t('post.notesPlaceholder')}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </label>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', color: '#9ca3af' }}>
                <Sparkles size={14} color="#f5c518" />
                <span>{t('post.enrichHint')}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <Button title={t('post.cancel')} variant="secondary" onClick={onCancel} />
            <Button
              type="submit"
              title={saving ? t('post.publishing') : t('post.publish')}
              disabled={saving}
              icon={<Upload size={16} />}
            />
          </div>
        </form>
      </Card>
    </div>
  );
};
