
import type { Metadata } from 'next';
import './globals.css';
import { AudioProvider } from '@/components/player/audio-context';
import { NavigationFooter } from '@/components/navigation-footer';
import { MiniPlayer } from '@/components/player/mini-player';
import { FullPlayer } from '@/components/player/full-player';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase';

export const metadata: Metadata = {
  title: 'NeoKiku | Pure Audio Discovery',
  description: 'Pure Dark Music & Audio Experience',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0" />
      </head>
      <body className="font-body antialiased bg-background text-foreground overflow-x-hidden">
        <FirebaseClientProvider>
          <AudioProvider>
            <main className="pb-32 min-h-screen">
              {children}
            </main>
            <FullPlayer />
            <MiniPlayer />
            <NavigationFooter />
            <Toaster />
          </AudioProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
