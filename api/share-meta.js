const SUPABASE_URL = process.env.VITE_SUPABASE_URL || "https://jbgygpuoiqgfklqorrns.supabase.co";
const SUPABASE_KEY =
  process.env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_bVu5Htub3D0BrWW4f8yvYA_xPUNMgtQ";

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

module.exports = async function handler(req, res) {
  const slug = String((req.query && req.query.slug) || "").trim().toLowerCase();
  let receiver = "Special Someone";
  let sender = "Someone Special";
  let templateName = "Personalized Surprise";
  let isSorry = false;

  if (slug) {
    try {
      const resp = await fetch(
        `${SUPABASE_URL}/rest/v1/personalized_links?slug=eq.${encodeURIComponent(slug)}&select=sender_name,receiver_name,template_id&limit=1`,
        {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`
          }
        }
      );
      if (resp.ok) {
        const rows = await resp.json();
        if (rows && rows[0]) {
          receiver = rows[0].receiver_name || receiver;
          sender = rows[0].sender_name || sender;
          const tid = (rows[0].template_id || "").toLowerCase();
          isSorry = /(sorry|apology|bear|rose)/.test(tid);
          templateName = isSorry ? "Heartfelt Apology Website" : "Interactive Birthday Surprise";
        }
      }
    } catch (e) {}
  }

  const title = isSorry
    ? `🥺 A Heartfelt Apology for ${receiver} | CodeWithAbby`
    : `🎁 A Special Surprise for ${receiver} ❤️ | CodeWithAbby`;
  const description = `Made with love by ${sender} • Tap to open your ${templateName}! ✨`;
  const pageUrl = `https://blissful-fermi-sigma.vercel.app/p/${encodeURIComponent(slug)}`;
  const ogImage = "https://blissful-fermi-sigma.vercel.app/logo.webp";

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  return res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${escapeHtml(pageUrl)}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:image" content="${escapeHtml(ogImage)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${escapeHtml(ogImage)}" />
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <p>${escapeHtml(description)}</p>
</body>
</html>`);
};
