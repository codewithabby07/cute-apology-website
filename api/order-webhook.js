const SUPABASE_URL = process.env.VITE_SUPABASE_URL || "https://jbgygpuoiqgfklqorrns.supabase.co";
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_bVu5Htub3D0BrWW4f8yvYA_xPUNMgtQ";

const VAPID_PUBLIC_KEY =
  process.env.VAPID_PUBLIC_KEY ||
  "BHbSms9SfpZlRs6UI7xPNkkmhcczFmQHZqX-iwp8vzv1VAiR67G1HK8lE25Lwvm3Inwg2nAvTd5N4ONipDzipM4";
const VAPID_PRIVATE_KEY =
  process.env.VAPID_PRIVATE_KEY ||
  "WOLCKytwQMyJHdSJWbi-MKpNfzXydu9Aiadp8dIu0dU";

module.exports = async function handler(req, res) {
  if (req.method === "GET") {
    return res.status(200).json({ ok: true, service: "CodeWithAbby Order Push Webhook" });
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const wpMod = await import("web-push");
    const webpush = wpMod.default || wpMod;
    webpush.setVapidDetails(
      "mailto:codewithabby@cutiepage.com",
      VAPID_PUBLIC_KEY,
      VAPID_PRIVATE_KEY
    );
    const body = req.body || {};
    // Support Supabase Database Webhook payload ({ type: 'INSERT', record: {...} }) or direct order payload
    const record = body.record || body;
    const custom = record.custom_data || {};

    const isOrder = Boolean(
      !custom.is_push_subscription &&
      !custom.is_promo_code &&
      (custom.is_order || custom.is_payment_verification || custom.orderId)
    );
    if (!isOrder) {
      return res.status(200).json({ ok: true, skipped: "not_an_order" });
    }

    const orderId = custom.orderId || (record.slug || "").replace(/^(order-|pay-)/, "").toUpperCase() || "NEW";
    const customerName = record.sender_name || custom.customerName || "A customer";
    const receiverName = record.receiver_name || custom.receiverName || "someone special";
    const templateName = custom.templateName || record.template_id || "Personalized Website";

    const notifTitle = custom.is_payment_verification
      ? `Payment Received • ${custom.amountPaid || "New"}`
      : `New Order • #${orderId}`;
    const notifBody = custom.is_payment_verification
      ? `${customerName} paid ${custom.amountPaid || ""} for ${receiverName} (UTR: ${custom.utrNumber || "Pending"})`
      : `${customerName} ordered ${templateName} for ${receiverName}`;

    const payload = JSON.stringify({
      title: notifTitle,
      body: notifBody,
      url: "/admin",
      tag: `order-${orderId}`
    });

    // Fetch all registered admin push subscriptions from Supabase
    const subResp = await fetch(
      `${SUPABASE_URL}/rest/v1/personalized_links?select=id,custom_data&custom_data->>is_push_subscription=eq.true`,
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`
        }
      }
    );

    const subRows = subResp.ok ? await subResp.json() : [];
    let sent = 0;
    let failed = 0;

    await Promise.all(
      subRows.map(async (row) => {
        const sub = row.custom_data?.subscription;
        if (!sub || !sub.endpoint) return;
        try {
          await webpush.sendNotification(sub, payload);
          sent++;
        } catch (err) {
          failed++;
        }
      })
    );

    // Forward to ntfy.sh topic (defaults to 'admin_alets' if configured or via ?ntfy=...)
    const ntfyTopic = (req.query && req.query.ntfy) || process.env.NTFY_TOPIC || "admin_alets";
    if (ntfyTopic) {
      await fetch(`https://ntfy.sh/${encodeURIComponent(ntfyTopic)}`, {
        method: "POST",
        headers: {
          Title: notifTitle.replace(/[^\x20-\x7E]/g, "").trim() || `New Order #${orderId}`,
          Priority: "high",
          Tags: "bell,sparkles"
        },
        body: notifBody
      }).catch(() => {});
    }

    return res.status(200).json({ ok: true, sent, failed, totalSubs: subRows.length });
  } catch (err) {
    console.error("Push webhook error:", err);
    return res.status(500).json({ error: err.message || "Internal error" });
  }
};
