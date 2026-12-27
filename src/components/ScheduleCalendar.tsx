import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, Text } from '~/components';
import { useI18n } from '~/i18n';
import type { MovieEvent } from '~/types';

const SLOT_HOURS = ['10:00', '13:00', '16:00', '19:00', '22:00'] as const;

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10) || 0);
  return h * 60 + m;
}

function addDaysIso(baseIso: string, days: number): string {
  const d = new Date(`${baseIso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export interface ScheduleCalendarProps {
  movies: MovieEvent[];
  selectedDate?: string;
  selectedTime?: string;
  onSelectFreeSlot?: (dateIso: string, time: string) => void;
  onSelectMovie?: (movie: MovieEvent) => void;
}

export const ScheduleCalendar = ({
  movies,
  selectedDate,
  selectedTime,
  onSelectFreeSlot,
  onSelectMovie,
}: ScheduleCalendarProps) => {
  const { lang, t } = useI18n();
  const todayIso = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(todayIso);

  const days = Array.from({ length: 7 }, (_, i) => addDaysIso(startDate, i));

  const getSlotStatus = (dateIso: string, slotTime: string) => {
    const slotMins = toMinutes(slotTime);
    const dateObj = new Date(`${dateIso}T12:00:00`);
    const dateLabel = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

    for (const m of movies) {
      for (const s of m.schedules) {
        const sameDay =
          s.date === dateIso ||
          s.label.includes(dateLabel) ||
          (dateIso === todayIso && s.day === 'today') ||
          (dateIso === addDaysIso(todayIso, 1) && s.day === 'tomorrow');

        if (!sameDay) continue;
        const diff = Math.abs(slotMins - toMinutes(s.time));
        if (diff <= 60) {
          return { kind: 'taken' as const, movie: m, time: s.time };
        }
        if (diff < 180) {
          return { kind: 'blocked' as const, movie: m, time: s.time };
        }
      }
    }
    return { kind: 'free' as const };
  };

  return (
    <Card>
      <div className="cc-cal-header">
        <div>
          <Text variant="h3">{t('calendar.title')}</Text>
          <Text variant="caption" muted>
            {t('calendar.pickSlotHint')}
          </Text>
        </div>
        <div className="cc-cal-nav">
          <button
            type="button"
            className="cc-filter-pill"
            disabled={startDate <= todayIso}
            onClick={() => {
              const prev = addDaysIso(startDate, -7);
              setStartDate(prev < todayIso ? todayIso : prev);
            }}
          >
            <ChevronLeft size={14} /> {t('calendar.prevWeek')}
          </button>
          <button
            type="button"
            className="cc-filter-pill"
            onClick={() => setStartDate(addDaysIso(startDate, 7))}
          >
            {t('calendar.nextWeek')} <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div className="cc-cal-legend">
        <span><i className="cc-cal-dot free" /> {t('calendar.free')}</span>
        <span><i className="cc-cal-dot taken" /> {t('calendar.taken')}</span>
        <span><i className="cc-cal-dot blocked" /> {t('calendar.blocked')}</span>
      </div>

      <div className="cc-cal-scroll">
        <div className="cc-cal-grid">
          {days.map((dIso) => {
            const dObj = new Date(`${dIso}T12:00:00`);
            const dayName = dObj.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
              weekday: 'short',
            });
            const dayNum = dObj.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
              month: 'short',
              day: 'numeric',
            });

            return (
              <div key={dIso} className="cc-cal-col">
                <div className={`cc-cal-day-head ${dIso === todayIso ? 'today' : ''}`}>
                  <span>{dayName}</span>
                  <strong>{dayNum}</strong>
                </div>

                {SLOT_HOURS.map((hr) => {
                  const status = getSlotStatus(dIso, hr);
                  const isSelected = selectedDate === dIso && selectedTime === hr;

                  if (status.kind === 'taken') {
                    return (
                      <button
                        key={hr}
                        type="button"
                        className="cc-cal-slot taken"
                        title={`${status.movie.title} (${status.time})`}
                        onClick={() => onSelectMovie?.(status.movie)}
                      >
                        <strong>{status.time}</strong>
                        <span>{status.movie.title}</span>
                      </button>
                    );
                  }

                  if (status.kind === 'blocked') {
                    return (
                      <div
                        key={hr}
                        className="cc-cal-slot blocked"
                        title={`${t('calendar.blocked')}: ${status.movie.title} (${status.time})`}
                      >
                        <strong>{hr}</strong>
                        <span>{t('calendar.blocked')}</span>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={hr}
                      type="button"
                      className={`cc-cal-slot free ${isSelected ? 'selected' : ''}`}
                      onClick={() => onSelectFreeSlot?.(dIso, hr)}
                    >
                      <strong>{hr}</strong>
                      <span>{t('calendar.free')}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
};
