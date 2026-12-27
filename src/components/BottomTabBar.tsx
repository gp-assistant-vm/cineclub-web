import { CalendarDays, Film, Plus, Ticket } from 'lucide-react';
import { useI18n } from '~/i18n';
import type { AppTab } from '~/types';

export interface BottomTabBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  ticketCount?: number;
}

export const BottomTabBar = ({ activeTab, onSelectTab, ticketCount = 0 }: BottomTabBarProps) => {
  const { t } = useI18n();
  return (
    <nav className="cc-bottom-bar" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }} aria-label="Mobile navigation">
      <button
        type="button"
        className={`cc-bottom-btn ${activeTab === 'schedules' ? 'active' : ''}`}
        onClick={() => onSelectTab('schedules')}
      >
        <Film size={20} />
        <span>{t('nav.schedules')}</span>
      </button>

      <button
        type="button"
        className={`cc-bottom-btn ${activeTab === 'calendar' ? 'active' : ''}`}
        onClick={() => onSelectTab('calendar')}
      >
        <CalendarDays size={20} />
        <span>{t('nav.calendar')}</span>
      </button>

      <button
        type="button"
        className={`cc-bottom-btn cc-bottom-cta ${activeTab === 'post' ? 'active' : ''}`}
        onClick={() => onSelectTab('post')}
      >
        <span className="cc-cta-circle">
          <Plus size={18} />
        </span>
        <span>{t('nav.postMobile')}</span>
      </button>

      <button
        type="button"
        className={`cc-bottom-btn ${activeTab === 'tickets' ? 'active' : ''}`}
        onClick={() => onSelectTab('tickets')}
      >
        <Ticket size={20} />
        <span>
          {t('nav.tickets')}
          {ticketCount > 0 ? ` (${ticketCount})` : ''}
        </span>
      </button>
    </nav>
  );
};
