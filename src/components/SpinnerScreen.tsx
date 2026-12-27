import { usePalette } from '~/hooks';

export const SpinnerScreen = ({ message = 'Loading CineClub...' }: { message?: string }) => {
  const palette = usePalette();
  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        background: palette.bg,
        color: palette.inkMuted,
      }}
    >
      <div
        style={{
          width: '34px',
          height: '34px',
          borderRadius: '50%',
          border: `3px solid ${palette.border}`,
          borderTopColor: palette.accent,
          animation: 'spin 0.8s linear infinite',
        }}
      />
      <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>{message}</span>
    </div>
  );
};
