"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export default function MobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="grid h-10 w-10 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10 hover:bg-white/10 transition"
        aria-label="Menu"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[68px] border-b border-white/10 bg-zinc-950/95 backdrop-blur-xl">
          <div className="mx-auto max-w-7xl px-6 py-4 grid gap-2">
            <Link onClick={() => setOpen(false)} href="/" className="rounded-2xl px-3 py-2 hover:bg-white/5">
              Home
            </Link>
            <Link onClick={() => setOpen(false)} href="/top" className="rounded-2xl px-3 py-2 hover:bg-white/5">
              Top Rated
            </Link>
            <Link onClick={() => setOpen(false)} href="/profile" className="rounded-2xl px-3 py-2 hover:bg-white/5">
              Profile
            </Link>
            <Link onClick={() => setOpen(false)} href="/notifications" className="rounded-2xl px-3 py-2 hover:bg-white/5">
              Notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}