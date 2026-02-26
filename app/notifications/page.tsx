import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function NotificationsPage() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return <div>Please login on /auth</div>;

  const { data: notes } = await supabase
    .from("notifications")
    .select("id,type,payload,read,created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div>
      <h1>Notifications</h1>
      {!notes?.length ? (
        <div style={{ opacity: 0.7 }}>No notifications yet.</div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {notes.map((n) => (
            <div key={n.id} style={{ border: "1px solid #e5e5e5", borderRadius: 12, padding: 12 }}>
              <div style={{ fontWeight: 700 }}>{n.type} {n.read ? "(read)" : "(new)"}</div>
              <pre style={{ margin: "8px 0 0", fontSize: 12, whiteSpace: "pre-wrap" }}>{JSON.stringify(n.payload, null, 2)}</pre>
              <div style={{ marginTop: 8, fontSize: 12, opacity: 0.7 }}>
                {new Date(n.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
