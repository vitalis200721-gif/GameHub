import { NextResponse } from "next/server";
import { igdbPost } from "@/lib/igdb/fetch";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const body = `
    fields id,name,slug,summary,storyline,rating,first_release_date,cover.url;
    where id = ${id};
    limit 1;
  `;

  try {
    const res = await igdbPost<any[]>("games", body);
    return NextResponse.json(res?.[0] ?? null);
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "IGDB error" }, { status: 500 });
  }
}
