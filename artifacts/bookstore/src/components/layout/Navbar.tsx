import { Link } from "wouter";
import { BookOpen } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 text-primary">
            <BookOpen className="h-6 w-6" />
            <span className="text-xl font-bold font-serif tracking-tight">کتێبخانەی کوردی</span>
          </Link>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
            پانێلی بەڕێوەبردن
          </Link>
        </nav>
      </div>
    </header>
  );
}
