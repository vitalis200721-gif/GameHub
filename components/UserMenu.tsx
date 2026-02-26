"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LogOut, User } from "lucide-react";
import { supabaseBrowser } from "./supabase-browser";

type Props = {
  user: { id: string; email?: string | null } | null;
};

function initials(email?: string | null) {
  if (!email) return "U";
  const name = email.split("@")[0] ?? "U";
  return name.slice(0, 2).toUpperCase();
}

export default function UserMenu({ user }: Props) {
  const supabase = supabaseBrowser();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, []);

  async function logout() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  if (!user) {
    return (
      <Link
        href="/auth"
        className="rounded-2xl bg-gradient-to-r from-fuchsia-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white hover:opacity-90 transition shadow-md"
      >
        Login
      </Link>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-2xl bg-white/5 px-3 py-2 ring-1 ring-white/10 hover:bg-white/10 transition"
      >
        <div className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500/80 to-cyan-500/80 text-xs font-bold text-white">
          {initials(user.email)}
        </div>
        <div className="hidden sm:block text-left">
          <div className="text-xs text-zinc-300 leading-4">Signed in</div>
          <div className="text-sm font-semibold leading-4">
            {user.email?.split("@")[0] ?? "User"}
          </div>
        </div>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/95 backdrop-blur-xl shadow-xl">
          <Link
            href="/profile"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-4 py-3 text-sm text-zinc-200 hover:bg-white/5 transition"
          >
            <User className="h-4 w-4" />
            Profile
          </Link>

          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-4 py-3 text-sm text-zinc-200 hover:bg-white/5 transition"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      )}
    </div>
  );
}