import type { Metadata } from 'next';
import { Bricolage_Grotesque, DM_Sans } from 'next/font/google';
import './globals.css';
import './assistant.css';
import './profile.css';
import './creative.css';
import './editorial.css';
import './collective.css';

const sans = DM_Sans({ subsets: ['latin'], display: 'swap', variable: '--font-sans' });
const display = Bricolage_Grotesque({ subsets: ['latin'], display: 'swap', variable: '--font-display' });

export const metadata: Metadata = {
  title: { default: 'SOSH’SS — Good things happen together.', template: '%s · SOSH’SS' },
  description: 'A shared creative space for creators, brands and the people who bring them together.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} style={{ colorScheme: 'dark' }}>
      {/* Browser extensions can add body attributes before React hydrates; child mismatches remain checked. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
