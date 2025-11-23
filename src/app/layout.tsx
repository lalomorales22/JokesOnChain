import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { FirebaseClientProvider } from '@/firebase/client-provider';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Jokechain',
  description: 'A decentralized ledger for timeless humor.',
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
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Fira+Code&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background">
        <FirebaseClientProvider>
          <div className="flex min-h-screen flex-col">
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
              <div className="container flex h-14 max-w-screen-2xl items-center justify-between">
                <Link href="/" className="mr-6 flex items-center space-x-2">
                  <span className="font-black text-lg tracking-tighter sm:inline-block">
                    JOKECHAIN 🃏⛓️
                  </span>
                </Link>
                <nav className="flex items-center gap-2 text-sm">
                  <Button asChild variant="ghost">
                    <Link href="/">Submit Joke</Link>
                  </Button>
                  <Button asChild variant="ghost">
                    <Link href="/explorer">Explorer</Link>
                  </Button>
                  <Button asChild variant="ghost">
                    <Link href="/activity">Activity</Link>
                  </Button>
                </nav>
              </div>
            </header>
            <main className="flex-1">{children}</main>
          </div>
        </FirebaseClientProvider>
        <Toaster />
      </body>
    </html>
  );
}
