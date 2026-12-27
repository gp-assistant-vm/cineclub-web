import { useState } from 'react';
import { Play } from 'lucide-react';
import { Button, StatusStamp, Text, TOTAL_THEATER_SEATS } from '~/components';
import type { MovieEvent, SeatReservation, TimeFilter } from '~/types';

export interface SchedulesPageProps {
  movies: MovieEvent[];
  reservations: SeatReservation[];
  searchOpen: boolean;
  onSelectMovie: (movie: MovieEvent) => void;
  onOpenPost: () => void;
}

const TIME_OPTIONS: { id: TimeFilter; label: string }[] = [
  { id: 'all', label: 'All Times' },
  { id: 'today', label: 'Today' },
  { id: 'tonight', label: 'Tonight (18:00+)' },
  { id: 'tomorrow', label: 'Tomorrow' },
  { id: 'weekend', label: 'Weekend' },
];

export const SchedulesPage = ({
  movies,
  reservations,
  searchOpen,
  onSelectMovie,
  onOpenPost,
}: SchedulesPageProps) => {
  const [titleQuery, setTitleQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('all');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');
  const [showAll, setShowAll] = useState(false);

  const genres = ['all', ...Array.from(new Set(movies.map((m) => m.genre)))];

  const getAvailableCount = (movie: MovieEvent) => {
    const firstLabel = movie.schedules[0]?.label;
    if (!firstLabel) return TOTAL_THEATER_SEATS;
    const taken = reservations.filter(
      (r) => r.movieId === movie.id && r.showtimeLabel === firstLabel,
    ).length;
    return Math.max(0, TOTAL_THEATER_SEATS - taken);
  };

  const matchesTime = (movie: MovieEvent) => {
    if (timeFilter === 'all') return true;
    return movie.schedules.some((s) => {
      if (timeFilter === 'today') return s.day === 'today';
      if (timeFilter === 'tomorrow') return s.day === 'tomorrow';
      if (timeFilter === 'weekend') return s.day === 'weekend';
      if (timeFilter === 'tonight') {
        const hour = parseInt(s.time.split(':')[0], 10);
        return s.day === 'today' && hour >= 18;
      }
      return true;
    });
  };

  const filtered = movies.filter((m) => {
    const titleOk = !titleQuery.trim() || m.title.toLowerCase().includes(titleQuery.trim().toLowerCase());
    const genreOk = genreFilter === 'all' || m.genre === genreFilter;
    return titleOk && genreOk && matchesTime(m);
  });

  const featured = movies[0];
  const visibleMovies = showAll ? filtered : filtered.slice(0, 6);
  const communityMovies = filtered.filter((m) => m.isCommunity);

  const renderCard = (movie: MovieEvent) => {
    const nextSched = movie.schedules[0]?.label || 'TBA';
    const avail = getAvailableCount(movie);
    return (
      <button
        key={movie.id}
        type="button"
        className="cc-movie-card"
        onClick={() => onSelectMovie(movie)}
      >
        <div className="cc-poster-wrap">
          <img
            src={movie.poster}
            alt={`${movie.title} poster`}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = movie.fallbackPoster;
            }}
          />
          <span className="cc-poster-time">{nextSched}</span>
          <span className="cc-poster-seats">
            {avail}/{TOTAL_THEATER_SEATS}
          </span>
        </div>
        <div className="cc-movie-card-body">
          <div className="cc-movie-card-title">{movie.title}</div>
          <div className="cc-movie-card-meta">
            <span>{movie.genre}</span>
            <span>Book</span>
          </div>
        </div>
      </button>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {searchOpen && (
        <div className="cc-search-inline">
          <input
            type="search"
            value={titleQuery}
            onChange={(e) => setTitleQuery(e.target.value)}
            placeholder="Filter by movie title..."
            aria-label="Filter by movie title"
            autoFocus
          />
          {titleQuery && (
            <button type="button" className="cc-text-btn" onClick={() => setTitleQuery('')}>
              Clear
            </button>
          )}
        </div>
      )}

      {featured && !titleQuery && (
        <section
          className="cc-hero-card"
          onClick={() => onSelectMovie(featured)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onSelectMovie(featured);
          }}
        >
          <img
            src={featured.backdrop || featured.poster}
            alt={featured.title}
            className="cc-hero-img"
            onError={(e) => {
              e.currentTarget.src = featured.fallbackPoster;
            }}
          />
          <div className="cc-hero-scrim" />
          <span className="cc-hero-play" aria-hidden="true">
            <Play size={24} fill="#0b0c10" color="#0b0c10" />
          </span>
          <div className="cc-hero-meta">
            <StatusStamp label="FEATURED SCREENING" tone="accent" />
            <Text variant="h1" style={{ marginTop: '6px' }}>
              {featured.title}
            </Text>
            <Text variant="caption" muted>
              {featured.genre} • {featured.schedules[0]?.label} • {getAvailableCount(featured)}/{TOTAL_THEATER_SEATS} seats left
            </Text>
          </div>
        </section>
      )}

      <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div className="cc-pill-row" role="group" aria-label="Filter by time">
          {TIME_OPTIONS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`cc-filter-pill ${timeFilter === t.id ? 'active' : ''}`}
              onClick={() => setTimeFilter(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="cc-pill-row" role="group" aria-label="Filter by genre">
          {genres.map((g) => (
            <button
              key={g}
              type="button"
              className={`cc-filter-pill ${genreFilter === g ? 'active' : ''}`}
              onClick={() => setGenreFilter(g)}
            >
              {g === 'all' ? 'All Genres' : g}
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="cc-section-header">
          <Text variant="h2">Next Schedules</Text>
          {filtered.length > 6 && (
            <button
              type="button"
              className="cc-see-all"
              onClick={() => setShowAll((prev) => !prev)}
            >
              {showAll ? 'Show Less' : `See All (${filtered.length})`}
            </button>
          )}
        </div>

        {visibleMovies.length === 0 ? (
          <div className="cc-empty-state">
            <Text variant="body" muted style={{ marginBottom: '10px' }}>
              No movie events match your filters.
            </Text>
            <Button
              title="Reset Filters"
              variant="secondary"
              size="s"
              onClick={() => {
                setTitleQuery('');
                setGenreFilter('all');
                setTimeFilter('all');
              }}
            />
          </div>
        ) : (
          <div className="cc-poster-grid">{visibleMovies.map(renderCard)}</div>
        )}
      </section>

      {communityMovies.length > 0 && (
        <section>
          <div className="cc-section-header">
            <Text variant="h2">Member Hosted Events</Text>
            <button type="button" className="cc-see-all" onClick={onOpenPost}>
              + Post Event
            </button>
          </div>
          <div className="cc-poster-grid">{communityMovies.map(renderCard)}</div>
        </section>
      )}
    </div>
  );
};
