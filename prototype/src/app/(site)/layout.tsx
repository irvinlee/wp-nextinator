import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@/generated/fonts.css';
import './base.css';
import '@/generated/theme.css';

export const metadata: Metadata = {
  title: 'wp-nextinator prototype',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
