import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { z } from "zod";

const Schema = z.object({
  igdb_game_id: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1).max(10),
  title: z.string().optional().nullable(),
  body: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  const form = await req.formData();
  const parsed = Schema.safeParse({
    igdb_game_id: form.get("igdb_game_id"),
    rating: form.get("rating"),
    title: form.get("title"),
    body: form.get("body"),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Upsert by (user_id, igdb_game_id) unique constraint
  const { error } = await supabase.from("game_reviews").upsert({
    user_id: user.id,
    igdb_game_id: parsed.data.igdb_game_id,
    rating: parsed.data.rating,
    title: parsed.data.title ?? null,
    body: parsed.data.body ?? null,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id,igdb_game_id" });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // redirect back to game page
  return NextResponse.redirect(new URL(`/games/${parsed.data.igdb_game_id}`, req.url), 303);
}
