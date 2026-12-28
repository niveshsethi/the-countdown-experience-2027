import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: "BLOCCO | New Year's Eve — The Countdown Experience",
  description: 'One night. Zero plans. Maximum musti. Get your BLOCCO New Year 2027 ticket.',
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
