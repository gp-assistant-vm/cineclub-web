import { ScheduleCalendar, Text } from '~/components';
import { useI18n } from '~/i18n';
import type { MovieEvent } from '~/types';

export interface CalendarPageProps {
  movies: MovieEvent[];
  onSelectMovie: (movie: MovieEvent) => void;
  onSelectFreeSlot: (dateIso: string, time: string) => void;
}

export const CalendarPage = ({ movies, onSelectMovie, onSelectFreeSlot }: CalendarPageProps) => {
  const { t } = useI18n();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <Text variant="eyebrow" accent>
          {t('calendar.eyebrow')}
        </Text>
        <Text variant="h1">{t('calendar.title')}</Text>
        <Text variant="body" muted style={{ marginTop: '4px' }}>
          {t('calendar.subtitle')}
        </Text>
      </div>
      <ScheduleCalendar
        movies={movies}
        onSelectMovie={onSelectMovie}
        onSelectFreeSlot={onSelectFreeSlot}
      />
    </div>
  );
};
