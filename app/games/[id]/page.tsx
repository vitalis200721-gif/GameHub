import { headers } from "next/headers";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import WishlistButton from "@/components/WishlistButton";

type IgdbGame = {
  id: number;
  name: string;
  summary?: string;
  storyline?: string;
  rating?: number;
  total_rating?: number;
  total_rating_count?: number;
  first_release_date?: number;
  cover?: { url?: string };
};

function getBaseUrl() {
  const h = headers();
  const host = h.get("host");
  const proto = process.env.NODE_ENV === "development" ? "http" : "https";
  return `${proto}://${host}`;
}

function imgUrl(u?: string) {
  if (!u) return null;
  const full = u.startsWith("//") ? `https:${u}` : u;
  return full.replace("t_thumb", "t_cover_big");
}

async function getGame(id: string) {
  const base = getBaseUrl();
  const res = await fetch(`${base}/api/games/${id}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load game");
  return (await res.json()) as IgdbGame | null;
}

function StatCard({
  title,
  value,
  sub,
}: {
  title: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
      <div className="text-xs text-zinc-400">{title}</div>
      <div className="mt-1 text-2xl font-semibold tracking-tight">{value}</div>
      {sub ? <div className="mt-1 text-xs text-zinc-400">{sub}</div> : null}
    </div>
  );
}

export default async function GamePage({ params }: { params: { id: string } }) {
  const game = await getGame(params.id);
  if (!game) return <div className="text-zinc-300">Game not found</div>;

  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Community rating stats via RPC
  const { data: stats, error: statsErr } = await supabase.rpc(
    "get_game_rating_stats",
    { p_game_id: game.id }
  );

  const avgRating =
    stats && Array.isArray(stats) && stats[0]?.avg_rating != null
      ? Number(stats[0].avg_rating)
      : 0;

  const ratingCount =
    stats && Array.isArray(stats) && stats[0]?.rating_count != null
      ? Number(stats[0].rating_count)
      : 0;

  // Latest reviews
  const { data: reviews } = await supabase
    .from("game_reviews")
    .select("id,user_id,rating,title,body,created_at")
    .eq("igdb_game_id", game.id)
    .order("created_at", { ascending: false })
    .limit(30);

  // Your review
  const { data: myReview } = user
    ? await supabase
        .from("game_reviews")
        .select("id,rating,title,body,created_at,updated_at")
        .eq("igdb_game_id", game.id)
        .eq("user_id", user.id)
        .maybeSingle()
    : { data: null as any };

  // ✅ Wishlist state (server-side initial) — FIXED: check by user_id + game_id
  const { data: inWish } = user
    ? await supabase
        .from("wishlists")
        .select("igdb_game_id")
        .eq("user_id", user.id)
        .eq("igdb_game_id", game.id)
        .maybeSingle()
    : { data: null as any };

  const initialInWishlist = !!inWish;

  const cover = imgUrl(game.cover?.url);
  const igdbRating =
    typeof game.rating === "number"
      ? game.rating
      : typeof game.total_rating === "number"
      ? game.total_rating
      : null;

  const description = game.summary ?? game.storyline ?? "No description yet.";

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="text-sm text-zinc-400">
        <Link href="/" className="hover:text-white transition">
          Home
        </Link>{" "}
        <span className="text-zinc-600">/</span>{" "}
        <span className="text-zinc-200">{game.name}</span>
      </div>

      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5">
        <div className="absolute inset-0 opacity-60">
          <div className="absolute -top-24 left-10 h-56 w-56 rounded-full bg-fuchsia-500/20 blur-[90px]" />
          <div className="absolute top-10 right-10 h-56 w-56 rounded-full bg-cyan-500/15 blur-[90px]" />
        </div>

        <div className="relative grid gap-6 p-6 md:grid-cols-[240px,1fr] md:p-8">
          {/* Cover */}
          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5">
              {cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  alt={game.name}
                  src={cover}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="grid aspect-[3/4] place-items-center text-xs text-zinc-500">
                  No cover
                </div>
              )}
            </div>
            <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-white/10" />
          </div>

          {/* Info */}
          <div className="space-y-4">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                {game.name}
              </h1>
              <p className="mt-2 max-w-3xl text-sm text-zinc-300 leading-relaxed">
                {description}
              </p>
            </div>

            {/* Stats */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <StatCard
                title="Community rating"
                value={ratingCount > 0 ? `${avgRating.toFixed(2)} / 10` : "— / 10"}
                sub={`${ratingCount} rating${ratingCount === 1 ? "" : "s"}`}
              />
              <StatCard
                title="IGDB rating"
                value={igdbRating != null ? igdbRating.toFixed(1) : "—"}
                sub={
                  typeof game.total_rating_count === "number"
                    ? `${game.total_rating_count.toLocaleString()} votes`
                    : undefined
                }
              />
              <StatCard
                title="Your rating"
                value={user && myReview ? `${myReview.rating} / 10` : "—"}
                sub={
                  user
                    ? myReview
                      ? "You reviewed this game"
                      : "Not rated yet"
                    : "Login to rate"
                }
              />
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 pt-2">
              <WishlistButton
                gameId={game.id}
                initialInWishlist={initialInWishlist}
                disabled={!user}
              />
              {!user && (
                <span className="text-xs text-zinc-400 self-center">
                  Login to use wishlist.
                </span>
              )}
            </div>

            {statsErr && (
              <div className="text-xs text-red-400">
                Stats error: {statsErr.message}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <section className="grid gap-6 lg:grid-cols-[1fr,380px]">
        {/* Reviews list */}
        <div className="space-y-4">
          <div className="flex items-end justify-between">
            <h2 className="text-xl font-semibold tracking-tight">
              Community reviews
            </h2>
            <div className="text-xs text-zinc-400">
              Latest {reviews?.length ?? 0}
            </div>
          </div>

          {reviews?.length ? (
            <div className="grid gap-3">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-3xl border border-white/10 bg-white/5 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-semibold">
                      {r.title ? r.title : "Review"}
                    </div>
                    <div className="rounded-full bg-white/10 px-3 py-1 text-xs ring-1 ring-white/10">
                      {r.rating}/10
                    </div>
                  </div>

                  {r.body && (
                    <p className="mt-2 text-sm text-zinc-300 leading-relaxed">
                      {r.body}
                    </p>
                  )}

                  <div className="mt-3 text-xs text-zinc-400">
                    {new Date(r.created_at).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-zinc-400">
              No reviews yet. Be the first to leave one!
            </div>
          )}
        </div>

        {/* Review form */}
        <aside className="h-fit rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold tracking-tight">Your review</h3>
            {user ? (
              <span className="text-xs text-zinc-400">
                {myReview ? "Update" : "New"}
              </span>
            ) : null}
          </div>

          <div className="mt-2 text-sm text-zinc-400">
            {user
              ? "Rate this game and share your thoughts."
              : "Login to write a review."}
          </div>

          {user ? (
            <form action="/api/reviews" method="post" className="mt-5 grid gap-3">
              <input type="hidden" name="igdb_game_id" value={game.id} />

              <label className="grid gap-1">
                <span className="text-xs text-zinc-300">Rating (1–10)</span>
                <input
                  name="rating"
                  type="number"
                  min={1}
                  max={10}
                  defaultValue={myReview?.rating ?? 8}
                  className="rounded-2xl border border-white/10 bg-zinc-950/60 px-3 py-2 text-sm outline-none focus:border-white/20"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-xs text-zinc-300">Title</span>
                <input
                  name="title"
                  defaultValue={myReview?.title ?? ""}
                  placeholder="Short headline"
                  className="rounded-2xl border border-white/10 bg-zinc-950/60 px-3 py-2 text-sm outline-none placeholder:text-zinc-500 focus:border-white/20"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-xs text-zinc-300">Body</span>
                <textarea
                  name="body"
                  rows={6}
                  defaultValue={myReview?.body ?? ""}
                  placeholder="What did you like? What could be better?"
                  className="resize-none rounded-2xl border border-white/10 bg-zinc-950/60 px-3 py-2 text-sm outline-none placeholder:text-zinc-500 focus:border-white/20"
                />
              </label>

              <button
                type="submit"
                className="mt-1 rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-200 transition"
              >
                {myReview ? "Update review" : "Save review"}
              </button>

              <div className="text-xs text-zinc-500">
                After saving, the page refreshes and community rating updates.
              </div>
            </form>
          ) : (
            <Link
              href="/auth"
              className="mt-5 inline-flex w-full items-center justify-center rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-200 transition"
            >
              Login
            </Link>
          )}
        </aside>
      </section>
    </div>
  );
}