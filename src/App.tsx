import { useState } from 'react';
import { I18nProvider } from '~/i18n';
import { LoginPage, MainShellPage } from '~/pages';
import { getStoredUser, logoutUser } from '~/services';
import type { UserProfile } from '~/types';

export function App() {
  const [user, setUser] = useState<UserProfile | null>(() => getStoredUser());

  return (
    <I18nProvider>
      {!user ? (
        <LoginPage onLoginSuccess={(u) => setUser(u)} />
      ) : (
        <MainShellPage
          user={user}
          onLogout={() => {
            logoutUser();
            setUser(null);
          }}
        />
      )}
    </I18nProvider>
  );
}

export default App;
