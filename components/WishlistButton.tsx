"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { supabaseBrowser } from "./supabase-browser";

type Props = {
  gameId: number;
  initialInWishlist: boolean;
  disabled?: boolean;
};

export default function WishlistButton({
  gameId,
  initialInWishlist,
  disabled,
}: Props) {
  const supabase = supabaseBrowser();
  const [inWishlist, setInWishlist] = useState(initialInWishlist);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function toggle() {
    if (disabled || busy) return;
    setBusy(true);
    setErr(null);

    try {
      const { data: auth } = await supabase.auth.getUser();
      const user = auth.user;

      if (!user) {
        setErr("Please login to use wishlist.");
        return;
      }

      if (!inWishlist) {
        const { error } = await supabase.from("wishlists").insert({
          user_id: user.id,
          igdb_game_id: gameId,
        });

        if (error) {
          setErr(error.message);
          return;
        }
        setInWishlist(true);
      } else {
        const { error } = await supabase
          .from("wishlists")
          .delete()
          .eq("user_id", user.id)
          .eq("igdb_game_id", gameId);

        if (error) {
          setErr(error.message);
          return;
        }
        setInWishlist(false);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={toggle}
        disabled={disabled || busy}
        className={[
          "inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold ring-1 transition",
          disabled
            ? "cursor-not-allowed bg-white/5 text-zinc-500 ring-white/10 opacity-60"
            : inWishlist
            ? "bg-fuchsia-500/20 text-white ring-fuchsia-400/30 hover:bg-fuchsia-500/30"
            : "bg-white/5 text-zinc-200 ring-white/10 hover:bg-white/10",
        ].join(" ")}
        aria-label="Wishlist"
      >
        <Heart className={["h-4 w-4", inWishlist ? "fill-current" : ""].join(" ")} />
        {inWishlist ? "In wishlist" : "Add to wishlist"}
      </button>

      {err && <div className="text-xs text-red-400">{err}</div>}
    </div>
  );
}