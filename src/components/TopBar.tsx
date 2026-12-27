import { Film, LogOut, Search } from 'lucide-react';
import { usePalette } from '~/hooks';
import type { AppTab, UserProfile } from '~/types';

export interface TopBarProps {
  user: UserProfile;
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onToggleSearch?: () => void;
  onLogout: () => void;
}

export const TopBar = ({
  user,
  activeTab,
  onSelectTab,
  onToggleSearch,
  onLogout,
}: TopBarProps) => {
  const palette = usePalette();

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 40,
        background: 'rgba(11, 12, 16, 0.92)',
        backdropFilter: 'blur(12px)',
        borderBottom: `1px solid ${palette.border}`,
      }}
    >
      <div className="cc-header-inner">
        <button
          type="button"
          onClick={() => onSelectTab('schedules')}
          className="cc-brand-btn"
          style={{ color: palette.ink }}
        >
          <Film size={20} color={palette.accent} />
          <span>Movies</span>
        </button>

        <nav className="cc-desktop-nav" aria-label="Primary navigation">
          {(
            [
              { id: 'schedules', label: 'Schedules' },
              { id: 'post', label: '+ Post Movie' },
              { id: 'tickets', label: 'My Tickets' },
            ] as const
          ).map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`cc-nav-link ${active ? 'active' : ''}`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="cc-header-right">
          {onToggleSearch && activeTab === 'schedules' && (
            <button
              type="button"
              className="cc-icon-btn"
              onClick={onToggleSearch}
              aria-label="Search movies by title"
            >
              <Search size={20} />
            </button>
          )}
          <div className="cc-user-chip" title={user.email}>
            <span className="cc-avatar">{user.name.charAt(0).toUpperCase()}</span>
            <span className="cc-user-name">{user.name}</span>
          </div>
          <button
            type="button"
            className="cc-icon-btn"
            onClick={onLogout}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
};
