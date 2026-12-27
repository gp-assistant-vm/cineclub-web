import type { ReactNode } from 'react';

export const Page = ({ children }: { children: ReactNode }) => {
  return <main className="cc-main-container">{children}</main>;
};
