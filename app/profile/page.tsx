import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function ProfilePage() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return <div>Please login on /auth</div>;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id,username,avatar_url,bio,created_at")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <div>
      <h1>Profile</h1>
      <div style={{ border: "1px solid #e5e5e5", borderRadius: 12, padding: 12, maxWidth: 520 }}>
        <div><b>User ID:</b> {user.id}</div>
        <div><b>Email:</b> {user.email}</div>
        <div style={{ marginTop: 8 }}><b>Username:</b> {profile?.username ?? "(not set)"}</div>
        <div><b>Bio:</b> {profile?.bio ?? "(empty)"}</div>
        <div style={{ marginTop: 8, fontSize: 12, opacity: 0.7 }}>
          MVP: profilio redagavimą pridėsim kitame žingsnyje.
        </div>
      </div>
    </div>
  );
}
