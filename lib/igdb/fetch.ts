import { getIgdbToken } from "./token";

export async function igdbPost<T>(path: string, body: string): Promise<T> {
  const token = await getIgdbToken();
  const clientId = process.env.TWITCH_CLIENT_ID!;
  const res = await fetch(`https://api.igdb.com/v4/${path}`, {
    method: "POST",
    headers: {
      "Client-ID": clientId,
      "Authorization": `Bearer ${token}`,
      "Content-Type": "text/plain",
    },
    body,
    // you can enable caching later:
    // next: { revalidate: 3600 },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`IGDB error (${res.status}): ${text}`);
  }
  return (await res.json()) as T;
}
