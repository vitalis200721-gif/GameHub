import "./globals.css";
import Link from "next/link";
import {
  Instagram,
  Facebook,
  Twitter,
  Music2,
  MessageCircle,
} from "lucide-react";
import UserMenu from "@/components/UserMenu";
import MobileMenu from "@/components/MobileMenu";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata = {
  title: "GameHub",
  description: "Discover and rate games",
};

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="text-sm text-zinc-300 hover:text-white transition relative group"
    >
      {label}
      <span className="absolute -bottom-1 left-0 h-[2px] w-0 bg-gradient-to-r from-fuchsia-500 to-cyan-500 transition-all group-hover:w-full" />
    </Link>
  );
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <html lang="lt" className="dark">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
        {/* Background glow */}
        <div className="pointer-events-none fixed inset-0 -z-10">
          <div className="absolute top-[-200px] left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-fuchsia-600/20 blur-[140px]" />
          <div className="absolute bottom-[-200px] right-[-200px] h-[600px] w-[600px] rounded-full bg-cyan-600/20 blur-[140px]" />
        </div>

        {/* HEADER */}
        <header className="sticky top-0 z-50 border-b border-white/10 bg-zinc-950/70 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
            {/* LEFT: logo */}
            <Link href="/" className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-cyan-500 font-bold text-white shadow-lg">
                GH
              </div>
              <div className="hidden sm:block">
                <div className="text-lg font-bold bg-gradient-to-r from-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                  GameHub
                </div>
                <div className="text-[11px] text-zinc-500">
                  Discover • Rate • Review
                </div>
              </div>
            </Link>

            {/* CENTER: nav */}
            <nav className="hidden md:flex items-center gap-8">
              <NavLink href="/" label="Home" />
              <NavLink href="/top" label="Top Rated" />
              <NavLink href="/profile" label="Profile" />
              <NavLink href="/notifications" label="Notifications" />
            </nav>

            {/* RIGHT */}
            <div className="relative flex items-center gap-3">
              {/* mobile menu */}
              <MobileMenu />

              {/* search */}
              <form action="/" className="hidden lg:flex">
                <input
                  name="q"
                  placeholder="Search games..."
                  className="w-72 rounded-2xl border border-white/10 bg-zinc-900/60 px-4 py-2 text-sm outline-none focus:border-white/20"
                />
              </form>

              {/* Discord */}
              <a
                href="https://discord.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-2 rounded-2xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10 hover:bg-white/10 transition"
                aria-label="Discord"
              >
                <MessageCircle className="h-4 w-4" />
                Discord
              </a>

              {/* user menu */}
              <UserMenu
                user={user ? { id: user.id, email: user.email } : null}
              />
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <main className="mx-auto max-w-7xl px-6 py-10">{children}</main>

        {/* FOOTER */}
        <footer className="border-t border-white/10 bg-zinc-950/80">
          <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-3">
            <div>
              <div className="mb-3 text-lg font-semibold">GameHub</div>
              <p className="text-sm text-zinc-400">
                A community-driven platform to discover, rate and review the
                best video games from around the world.
              </p>
            </div>

            <div>
              <div className="mb-3 text-lg font-semibold">Links</div>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li>
                  <Link href="/" className="hover:text-white transition">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/top" className="hover:text-white transition">
                    Top Rated
                  </Link>
                </li>
                <li>
                  <Link href="/profile" className="hover:text-white transition">
                    Profile
                  </Link>
                </li>
                <li>
                  <Link
                    href="/notifications"
                    className="hover:text-white transition"
                  >
                    Notifications
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <div className="mb-3 text-lg font-semibold">Follow us</div>
              <div className="flex gap-4">
                <a
                  href="https://instagram.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="group flex h-10 w-10 items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/10 hover:bg-gradient-to-br hover:from-pink-500 hover:to-purple-500 transition hover:scale-110"
                >
                  <Instagram className="h-5 w-5 text-zinc-300 group-hover:text-white" />
                </a>

                <a
                  href="https://facebook.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="group flex h-10 w-10 items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/10 hover:bg-blue-600 transition hover:scale-110"
                >
                  <Facebook className="h-5 w-5 text-zinc-300 group-hover:text-white" />
                </a>

                <a
                  href="https://twitter.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter"
                  className="group flex h-10 w-10 items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/10 hover:bg-sky-500 transition hover:scale-110"
                >
                  <Twitter className="h-5 w-5 text-zinc-300 group-hover:text-white" />
                </a>

                <a
                  href="https://tiktok.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="group flex h-10 w-10 items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/10 hover:bg-white transition hover:scale-110"
                >
                  <Music2 className="h-5 w-5 text-zinc-300 group-hover:text-black" />
                </a>

                <a
                  href="https://discord.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Discord"
                  className="group flex h-10 w-10 items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/10 hover:bg-indigo-500 transition hover:scale-110"
                >
                  <MessageCircle className="h-5 w-5 text-zinc-300 group-hover:text-white" />
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 py-6 text-center text-xs text-zinc-500">
            © {new Date().getFullYear()} GameHub. All rights reserved.
          </div>
        </footer>
      </body>
    </html>
  );
}
