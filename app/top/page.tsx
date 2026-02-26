import Link from "next/link";
import { igdbPost } from "@/lib/igdb/fetch";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type Leader = {
  igdb_game_id: number;
  avg_rating: number;
  rating_count: number;
};

type IgdbGame = {
  id: number;
  name: string;
  cover?: { url?: string };
  summary?: string;
};

function imgUrl(u?: string) {
  if (!u) return null;
  const full = u.startsWith("//") ? `https:${u}` : u;
  return full.replace("t_thumb", "t_cover_big");
}

export default async function TopRatedPage() {
  const supabase = createSupabaseServerClient();

  const { data: leaders } = await supabase
    .from("game_rating_leaderboard")
    .select("igdb_game_id,avg_rating,rating_count")
    .order("avg_rating", { ascending: false })
    .order("rating_count", { ascending: false })
    .limit(36);

  const rows = (leaders ?? []) as Leader[];
  const ids = rows.map((r) => r.igdb_game_id);

  let games: IgdbGame[] = [];
  if (ids.length) {
    const body = `
      fields id,name,summary,cover.url;
      where id = (${ids.join(",")});
      limit ${ids.length};
    `;
    games = await igdbPost<IgdbGame[]>("games", body);
  }

  const map = new Map<number, IgdbGame>();
  for (const g of games) map.set(g.id, g);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
        <h1 className="text-3xl font-semibold tracking-tight">Top Community Rated</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Ranked by your community average rating (with count as tie-breaker).
        </p>
      </div>

      {!rows.length ? (
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-zinc-400">
          No community ratings yet. Rate some games!
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {rows.map((r) => {
            const g = map.get(r.igdb_game_id);
            const cover = imgUrl(g?.cover?.url);

            return (
              <Link
                key={r.igdb_game_id}
                href={`/games/${r.igdb_game_id}`}
                className="group overflow-hidden rounded-3xl border border-white/10 bg-white/5 hover:bg-white/10 transition"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-white/5">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      alt={g?.name ?? String(r.igdb_game_id)}
                      src={cover}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-xs text-zinc-500">
                      No cover
                    </div>
                  )}

                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="line-clamp-1 text-sm font-semibold">
                      {g?.name ?? `Game #${r.igdb_game_id}`}
                    </div>
                    <div className="mt-1 flex items-center justify-between text-xs text-zinc-300/90">
                      <span>{r.avg_rating.toFixed(2)} / 10</span>
                      <span className="rounded-full bg-white/10 px-2 py-1 ring-1 ring-white/10">
                        {r.rating_count} votes
                      </span>
                    </div>
                  </div>
                </div>

                {g?.summary ? (
                  <div className="p-4 text-xs text-zinc-400 line-clamp-2">{g.summary}</div>
                ) : (
                  <div className="p-4 text-xs text-zinc-500">Open to view details</div>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}