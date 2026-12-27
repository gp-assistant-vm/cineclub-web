import { useState } from 'react';
import { LoginPage, MainShellPage } from '~/pages';
import { getStoredUser, logoutUser } from '~/services';
import type { UserProfile } from '~/types';

export function App() {
  const [user, setUser] = useState<UserProfile | null>(() => getStoredUser());

  if (!user) {
    return <LoginPage onLoginSuccess={(u) => setUser(u)} />;
  }

  return (
    <MainShellPage
      user={user}
      onLogout={() => {
        logoutUser();
        setUser(null);
      }}
    />
  );
}

export default App;
