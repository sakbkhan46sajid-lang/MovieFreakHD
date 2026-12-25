// Vercel Serverless Function
// TMDB API key stays secure on the server.

export default async function handler(req, res) {
  const key = process.env.TMDB_API_KEY;

  if (!key) {
    return res.status(500).json({
      error: "TMDB_API_KEY is not configured in Vercel."
    });
  }

  const path = typeof req.query.path === "string"
    ? req.query.path
    : "";

  if (!path.startsWith("/") || path.includes("..")) {
    return res.status(400).json({
      error: "Invalid TMDB path."
    });
  }

  const params = new URLSearchParams();

  for (const [k, v] of Object.entries(req.query)) {
    if (k !== "path" && typeof v === "string") {
      params.set(k, v);
    }
  }

  params.set("api_key", key);

  const upstream =
    `https://api.themoviedb.org/3${path}?${params.toString()}`;

  try {
    const response = await fetch(upstream);
    const data = await response.json();

    res.setHeader(
      "Cache-Control",
      "s-maxage=300, stale-while-revalidate=600"
    );

    return res.status(response.status).json(data);

  } catch (error) {
    return res.status(502).json({
      error: "Could not reach TMDB."
    });
  }
}
