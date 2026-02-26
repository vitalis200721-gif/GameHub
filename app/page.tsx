import Link from "next/link";
import { headers } from "next/headers";

type IgdbGame = {
  id: number;
  name: string;
  summary?: string;
  rating?: number;
  total_rating?: number;
  total_rating_count?: number;
  cover?: { url?: string };
};

type GamesResponse = {
  page: number;
  limit: number;
  sort: string;
  items: IgdbGame[];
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

function buildQuery(params: Record<string, string | number | undefined>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    sp.set(k, String(v));
  }
  return sp.toString();
}

async function getGames(opts: {
  q?: string;
  sort: "popular" | "new" | "top";
  page: number;
  limit: number;
}) {
  const base = getBaseUrl();
  const qs = buildQuery({
    search: opts.q ?? "",
    sort: opts.sort,
    page: opts.page,
    limit: opts.limit,
  });

  const res = await fetch(`${base}/api/games?${qs}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load games");
  return (await res.json()) as GamesResponse;
}

function Tab({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={[
        "rounded-2xl px-3 py-2 text-sm ring-1 transition",
        active
          ? "bg-white text-zinc-900 ring-white"
          : "bg-white/5 text-zinc-200 ring-white/10 hover:bg-white/10",
      ].join(" ")}
    >
      {children}
    </Link>
  );
}

export default async function Home({
  searchParams,
}: {
  searchParams?: { q?: string; sort?: string; page?: string };
}) {
  const q = searchParams?.q?.trim() ?? "";
  const sortParam = (searchParams?.sort ?? "popular").toLowerCase();
  const sort = (["popular", "new", "top"].includes(sortParam)
    ? sortParam
    : "popular") as "popular" | "new" | "top";

  const page = Math.max(1, Number(searchParams?.page ?? "1"));
  const limit = 36;

  const data = await getGames({ q: q || undefined, sort, page, limit });
  const games = data.items ?? [];

  const hasPrev = page > 1;
  const hasNext = games.length === limit;

  const tabParams = (tab: "popular" | "new" | "top") =>
    "?" +
    buildQuery({
      q: q || undefined,
      sort: tab,
      page: 1,
    });

  const pageParams = (p: number) =>
    "?" +
    buildQuery({
      q: q || undefined,
      sort,
      page: p,
    });

  return (
    <div className="space-y-8">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 md:p-8">
        <div className="absolute inset-0 opacity-60">
          <div className="absolute -top-24 left-10 h-56 w-56 rounded-full bg-fuchsia-500/25 blur-[90px]" />
          <div className="absolute top-8 right-10 h-56 w-56 rounded-full bg-cyan-500/20 blur-[90px]" />
        </div>

        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Discover games.{" "}
              <span className="text-white/70">Rate with your community.</span>
            </h1>
            <p className="mt-2 text-sm text-zinc-300">
              Browse Popular, New releases and Top rated. Leave a review and
              build community scores.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <Tab href={tabParams("popular")} active={sort === "popular"}>
                Popular
              </Tab>
              <Tab href={tabParams("new")} active={sort === "new"}>
                New
              </Tab>
              <Tab href={tabParams("top")} active={sort === "top"}>
                Top
              </Tab>
            </div>
          </div>

          <form action="/" method="get" className="flex w-full gap-2 md:w-[520px]">
            <input type="hidden" name="sort" value={sort} />
            <input
              name="q"
              placeholder="Search games… (e.g. GTA, Witcher, Mario)"
              defaultValue={q}
              className="w-full rounded-2xl border border-white/10 bg-zinc-950/60 px-4 py-2.5 text-sm outline-none placeholder:text-zinc-500 focus:border-white/20"
            />
            <button
              type="submit"
              className="rounded-2xl bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-200 transition"
            >
              Search
            </button>
          </form>
        </div>

        <div className="relative mt-6 flex items-center justify-between">
          <div className="text-xs text-zinc-400">
            Showing <span className="text-zinc-200">{games.length}</span> games •
            Page <span className="text-zinc-200">{page}</span>
          </div>

          <div className="flex gap-2">
            <Link
              className={[
                "rounded-2xl px-3 py-2 text-sm ring-1 transition",
                hasPrev
                  ? "bg-white/5 text-zinc-200 ring-white/10 hover:bg-white/10"
                  : "cursor-not-allowed bg-white/5 text-zinc-500 ring-white/10 opacity-50",
              ].join(" ")}
              href={hasPrev ? pageParams(page - 1) : pageParams(page)}
              aria-disabled={!hasPrev}
            >
              Prev
            </Link>
            <Link
              className={[
                "rounded-2xl px-3 py-2 text-sm ring-1 transition",
                hasNext
                  ? "bg-white/5 text-zinc-200 ring-white/10 hover:bg-white/10"
                  : "cursor-not-allowed bg-white/5 text-zinc-500 ring-white/10 opacity-50",
              ].join(" ")}
              href={hasNext ? pageParams(page + 1) : pageParams(page)}
              aria-disabled={!hasNext}
            >
              Next
            </Link>
          </div>
        </div>
      </section>

      {/* GRID */}
      <section className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {games.map((g) => {
          const cover = imgUrl(g.cover?.url);
          const igdbRating =
            typeof g.rating === "number"
              ? g.rating
              : typeof g.total_rating === "number"
              ? g.total_rating
              : null;

          const votes =
            typeof g.total_rating_count === "number" ? g.total_rating_count : null;

          return (
            <Link
              key={g.id}
              href={`/games/${g.id}`}
              className="group overflow-hidden rounded-3xl border border-white/10 bg-white/5 transition hover:bg-white/10"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-white/5">
                {cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    alt={g.name}
                    src={cover}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-zinc-500">
                    No cover
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="line-clamp-1 text-sm font-semibold">{g.name}</div>
                  <div className="mt-1 flex items-center justify-between text-xs text-zinc-300/90">
                    <span>{igdbRating != null ? `IGDB ${igdbRating.toFixed(1)}` : "IGDB —"}</span>
                    <span className="rounded-full bg-white/10 px-2 py-1 ring-1 ring-white/10">
                      #{g.id}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 p-4">
                {sort === "popular" && (
                  <div className="text-xs text-zinc-400">
                    {votes != null ? `${votes.toLocaleString()} votes` : "— votes"}
                  </div>
                )}

                {g.summary && (
                  <div className="line-clamp-2 text-xs text-zinc-400">{g.summary}</div>
                )}
              </div>
            </Link>
          );
        })}
      </section>

      {/* bottom pagination */}
      <div className="flex items-center justify-between">
        <div className="text-xs text-zinc-400">
          Page <span className="text-zinc-200">{page}</span>
        </div>
        <div className="flex gap-2">
          <Link
            className={[
              "rounded-2xl px-3 py-2 text-sm ring-1 transition",
              hasPrev
                ? "bg-white/5 text-zinc-200 ring-white/10 hover:bg-white/10"
                : "cursor-not-allowed bg-white/5 text-zinc-500 ring-white/10 opacity-50",
            ].join(" ")}
            href={hasPrev ? pageParams(page - 1) : pageParams(page)}
            aria-disabled={!hasPrev}
          >
            Prev
          </Link>
          <Link
            className={[
              "rounded-2xl px-3 py-2 text-sm ring-1 transition",
              hasNext
                ? "bg-white/5 text-zinc-200 ring-white/10 hover:bg-white/10"
                : "cursor-not-allowed bg-white/5 text-zinc-500 ring-white/10 opacity-50",
            ].join(" ")}
            href={hasNext ? pageParams(page + 1) : pageParams(page)}
            aria-disabled={!hasNext}
          >
            Next
          </Link>
        </div>
      </div>
    </div>
  );
}