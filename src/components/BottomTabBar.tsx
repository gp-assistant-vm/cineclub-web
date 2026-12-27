import { Calendar, Plus, Ticket } from 'lucide-react';
import type { AppTab } from '~/types';

export interface BottomTabBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  ticketCount?: number;
}

export const BottomTabBar = ({ activeTab, onSelectTab, ticketCount = 0 }: BottomTabBarProps) => {
  return (
    <nav className="cc-bottom-bar" aria-label="Mobile navigation">
      <button
        type="button"
        className={`cc-bottom-btn ${activeTab === 'schedules' ? 'active' : ''}`}
        onClick={() => onSelectTab('schedules')}
      >
        <Calendar size={20} />
        <span>Schedules</span>
      </button>

      <button
        type="button"
        className={`cc-bottom-btn cc-bottom-cta ${activeTab === 'post' ? 'active' : ''}`}
        onClick={() => onSelectTab('post')}
      >
        <span className="cc-cta-circle">
          <Plus size={18} />
        </span>
        <span>Post Movie</span>
      </button>

      <button
        type="button"
        className={`cc-bottom-btn ${activeTab === 'tickets' ? 'active' : ''}`}
        onClick={() => onSelectTab('tickets')}
      >
        <Ticket size={20} />
        <span>My Tickets{ticketCount > 0 ? ` (${ticketCount})` : ''}</span>
      </button>
    </nav>
  );
};
