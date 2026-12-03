/**
 * Lead Intelligence, Contact Extraction & Priority Scoring Engine
 */

function collectTextFields(obj, out = []) {
  if (!obj) return out;
  if (typeof obj === "string") {
    if (!obj.startsWith("data:") && obj.length < 3000) out.push(obj);
    return out;
  }
  if (Array.isArray(obj)) {
    obj.forEach((item) => collectTextFields(item, out));
    return out;
  }
  if (typeof obj === "object") {
    for (const k of Object.keys(obj)) {
      if (k === "photos" || k.startsWith("photo")) continue;
      collectTextFields(obj[k], out);
    }
  }
  return out;
}

export function normalizePhoneForWa(raw) {
  if (!raw) return "";
  const digits = String(raw).replace(/[^0-9]/g, "");
  if (digits.length === 10) return "91" + digits;
  if (digits.length >= 10 && digits.length <= 15) return digits;
  return "";
}

/**
 * Extracts phone, email, and Instagram handle from explicit fields OR embedded in notes/letter text.
 */
export function extractContactFromOrder(order) {
  const c = order?.custom_data || {};
  let phone = c.customerPhone || c.customerWhatsapp || c.phone || c.whatsapp || "";
  let email = c.customerEmail || c.email || "";
  let instagram = c.customerInstagram || c.instagram || c.insta || "";

  if (!phone || !email || !instagram) {
    const corpus = collectTextFields(c).join(" \n ");
    if (!phone) {
      const mPhone = corpus.match(/(?:\+?91[\s-]?)?[6-9]\d{9}\b/);
      if (mPhone) phone = mPhone[0];
    }
    if (!email) {
      const mEmail = corpus.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      if (mEmail) email = mEmail[0];
    }
    if (!instagram) {
      const mInsta = corpus.match(/(?:^|\s)@([a-zA-Z0-9._]{3,30})\b/);
      if (mInsta) instagram = mInsta[1];
    }
  }

  const waDigits = normalizePhoneForWa(phone);
  return {
    phone: phone ? String(phone).trim() : "",
    waDigits,
    email: email ? String(email).trim() : "",
    instagram: instagram ? String(instagram).replace(/^@/, "").trim() : "",
    hasAnyContact: Boolean(waDigits || email || instagram)
  };
}

/**
 * Computes lead priority score (0-100) and visual badge metadata.
 */
export function computeLeadPriority(order) {
  const c = order?.custom_data || {};
  const isCompleted = c.status === "completed";
  const isPaid = Boolean(c.is_payment_verification || c.utrNumber || c.paymentStatus === "verification_submitted");
  const contact = extractContactFromOrder(order);
  const ageMs = order?.created_at ? Date.now() - new Date(order.created_at).getTime() : 0;
  const isAbandoned = !isCompleted && !isPaid && ageMs > 15 * 60 * 1000;

  if (isCompleted) {
    return { score: 90, label: "DELIVERED", tone: "emerald", contact };
  }
  if (isPaid) {
    return { score: 100, label: "PAID / UTR", tone: "emerald", contact };
  }
  if (contact.hasAnyContact && isAbandoned) {
    return { score: 75, label: "FOLLOW UP", tone: "amber", contact };
  }
  if (contact.hasAnyContact) {
    return { score: 85, label: "HOT LEAD", tone: "orange", contact };
  }
  return { score: 10, label: "NO CONTACT", tone: "gray", contact };
}

export function buildFollowUpMessage(order, kind = "nudge") {
  const c = order?.custom_data || {};
  const customer = order?.sender_name || c.customerName || "there";
  const receiver = order?.receiver_name || c.receiverName || "your special someone";
  const tpl = c.templateName || order?.template_id || "personalized website";
  const orderId = c.orderId || (order?.slug || "").replace(/^(order-|pay-)/, "").toUpperCase();

  if (kind === "discount") {
    return `Hey ${customer}! 👋 Your ${tpl} draft for ${receiver} (#${orderId}) is still saved on CodeWithAbby.\n\nComplete it today and get a special priority delivery! Reply here if you'd like me to finish & send your live link. ❤️✨`;
  }
  return `Hey ${customer}! 👋 I saw you customized "${tpl}" for ${receiver} (#${orderId}) on CodeWithAbby.\n\nShould I finalize it and send your live surprise link? Let me know! 🚀❤️`;
}
