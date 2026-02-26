import { NextResponse } from "next/server";
import { igdbPost } from "@/lib/igdb/fetch";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const q = searchParams.get("search")?.trim();
  const sort = (searchParams.get("sort") ?? "popular").toLowerCase(); // popular | new | top
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const limit = Math.min(50, Math.max(12, Number(searchParams.get("limit") ?? "36")));
  const offset = (page - 1) * limit;

  // baziniai filtrai: turėti cover, nebūti "version_parent" ir pan. (mažiau DLC/edition spam)
  // pastaba: IGDB duomenys nėra tobuli, bet šita kombinacija dažniausiai gerina rezultatų kokybę
  const whereBase = `cover != null`;

  // sort logika
  let sortLine = "";
  if (sort === "new") {
    // nauji leidimai (release date desc)
    sortLine = "sort first_release_date desc;";
  } else if (sort === "top") {
    // top pagal IGDB rating
    sortLine = "where cover != null & rating != null; sort rating desc;";
  } else {
    // popular: pagal "total_rating_count" (dažniausiai geriausias populiarumui)
    // jei kuriems įrašams nėra total_rating_count, jie tiesiog kris žemiau
    sortLine = "sort total_rating_count desc;";
  }

  const body = q
    ? `
      fields id,name,slug,summary,rating,total_rating,total_rating_count,first_release_date,cover.url;
      search "${q.replaceAll('"', '\\"')}";
      where ${whereBase};
      limit ${limit};
      offset ${offset};
    `
    : `
      fields id,name,slug,summary,rating,total_rating,total_rating_count,first_release_date,cover.url;
      ${sort === "top" ? "" : `where ${whereBase};`}
      ${sortLine}
      limit ${limit};
      offset ${offset};
    `;

  try {
    const games = await igdbPost<any[]>("games", body);
    return NextResponse.json({ page, limit, sort, items: games });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "IGDB error" }, { status: 500 });
  }
}