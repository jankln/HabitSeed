import './globals.css';
import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'HabitSeed',
  description: 'Grow your habits, one seed at a time.',
};

export const viewport: Viewport = {
  themeColor: '#2f9e44',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" suppressHydrationWarning>
      <body className="font-sans">{children}</body>
    </html>
  );
}
