import { useCallback, useEffect, useState } from 'react';
import { BottomTabBar, Page, SpinnerScreen, TopBar } from '~/components';
import { useI18n } from '~/i18n';
import { fetchMovies, fetchReservations } from '~/services';
import type { AppTab, MovieEvent, SeatReservation, UserProfile } from '~/types';
import { BookingModal } from '../booking/BookingModal';
import { CalendarPage } from '../calendar/CalendarPage';
import { PostEventPage } from '../post/PostEventPage';
import { SchedulesPage } from '../schedules/SchedulesPage';
import { TicketsPage } from '../tickets/TicketsPage';

export interface MainShellPageProps {
  user: UserProfile;
  onLogout: () => void;
}

export const MainShellPage = ({ user, onLogout }: MainShellPageProps) => {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<AppTab>('schedules');
  const [searchOpen, setSearchOpen] = useState(false);
  const [movies, setMovies] = useState<MovieEvent[]>([]);
  const [reservations, setReservations] = useState<SeatReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMovie, setSelectedMovie] = useState<MovieEvent | null>(null);
  const [toast, setToast] = useState('');
  const [prefillSlot, setPrefillSlot] = useState<{ date: string; time: string } | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3400);
  };

  const refreshData = useCallback(async () => {
    const [m, r] = await Promise.all([fetchMovies(), fetchReservations()]);
    setMovies(m);
    setReservations(r);
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  if (loading) {
    return <SpinnerScreen message={t('app.loading')} />;
  }

  const userTicketCount = new Set(
    reservations.filter((r) => r.userEmail === user.email).map((r) => r.bookingRef),
  ).size;

  return (
    <>
      <TopBar
        user={user}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onToggleSearch={() => setSearchOpen((prev) => !prev)}
        onLogout={onLogout}
      />

      <Page>
        {activeTab === 'schedules' && (
          <SchedulesPage
            movies={movies}
            reservations={reservations}
            searchOpen={searchOpen}
            onSelectMovie={(m) => setSelectedMovie(m)}
            onOpenPost={() => setActiveTab('post')}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarPage
            movies={movies}
            onSelectMovie={(m) => setSelectedMovie(m)}
            onSelectFreeSlot={(date, time) => {
              setPrefillSlot({ date, time });
              setActiveTab('post');
            }}
          />
        )}

        {activeTab === 'post' && (
          <PostEventPage
            user={user}
            existingMovies={movies}
            initialDate={prefillSlot?.date}
            initialTime={prefillSlot?.time}
            onCreated={async (created) => {
              await refreshData();
              setActiveTab('schedules');
              showToast(t('post.publishedToast', { title: created.title }));
            }}
            onCancel={() => setActiveTab('schedules')}
          />
        )}

        {activeTab === 'tickets' && (
          <TicketsPage
            user={user}
            movies={movies}
            reservations={reservations}
            onBrowse={() => setActiveTab('schedules')}
          />
        )}
      </Page>

      <BottomTabBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        ticketCount={userTicketCount}
      />

      <BookingModal
        movie={selectedMovie}
        reservations={reservations}
        user={user}
        onClose={() => setSelectedMovie(null)}
        onBooked={async (msg) => {
          await refreshData();
          showToast(msg);
        }}
      />

      {toast && (
        <div className="cc-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
};
