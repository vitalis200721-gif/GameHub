"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AuthPage() {
  const supabase = createSupabaseBrowserClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function signUp() {
    setMsg(null);
    const { error } = await supabase.auth.signUp({ email, password });
    setMsg(error ? error.message : "Signed up! Check your email if confirmation is enabled.");
  }

  async function signIn() {
    setMsg(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setMsg(error ? error.message : "Signed in!");
  }

  async function signOut() {
    await supabase.auth.signOut();
    setMsg("Signed out");
  }

  return (
    <div style={{ maxWidth: 420 }}>
      <h1>Auth</h1>
      <div style={{ display: "grid", gap: 8 }}>
        <input placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: 8 }} />
        <input placeholder="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: 8 }} />
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={signIn} style={{ padding: "8px 12px" }}>Login</button>
          <button onClick={signUp} style={{ padding: "8px 12px" }}>Register</button>
          <button onClick={signOut} style={{ padding: "8px 12px" }}>Logout</button>
        </div>
        {msg && <div style={{ marginTop: 8, opacity: 0.8 }}>{msg}</div>}
      </div>
    </div>
  );
}
