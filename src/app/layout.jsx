import { Plus_Jakarta_Sans } from 'next/font/google';
import '../index.css';
import Providers from '../components/common/Providers';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata = {
  title: 'Lendora — Peer-to-Peer Rental Marketplace',
  description: 'Rent cameras, tools, party gear, and outdoor equipment from trusted community members.',
  icons: {
    icon: '/favicon.svg',
    apple: '/Lendora-icon.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={plusJakarta.className}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
