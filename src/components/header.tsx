import { Hotel } from 'lucide-react';
import Link from 'next/link';

export function Header() {
  return (
    <header className="bg-card/80 backdrop-blur-sm border-b sticky top-0 z-10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-primary transition-opacity hover:opacity-80">
            <Hotel className="w-6 h-6" />
            <span className="font-headline">StayZen</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
