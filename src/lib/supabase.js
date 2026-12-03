import { createClient } from "@supabase/supabase-js";

// Read build-time injected or runtime environment variables
const SUPABASE_URL = 
  process.env.VITE_SUPABASE_URL ||
  (typeof window !== "undefined" && window.__ENV__ && (window.__ENV__.VITE_SUPABASE_URL || window.__ENV__.NEXT_PUBLIC_SUPABASE_URL)) ||
  (typeof localStorage !== "undefined" && (localStorage.getItem("__config_VITE_SUPABASE_URL") || localStorage.getItem("__config_NEXT_PUBLIC_SUPABASE_URL"))) ||
  "";

const SUPABASE_ANON_KEY = 
  process.env.VITE_SUPABASE_ANON_KEY ||
  (typeof window !== "undefined" && window.__ENV__ && (window.__ENV__.VITE_SUPABASE_ANON_KEY || window.__ENV__.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)) ||
  (typeof localStorage !== "undefined" && (localStorage.getItem("__config_VITE_SUPABASE_ANON_KEY") || localStorage.getItem("__config_NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"))) ||
  "";

export const isConfigured = Boolean(
  SUPABASE_URL &&
  SUPABASE_ANON_KEY &&
  !SUPABASE_URL.includes("your-project-id")
);

// Real Supabase client instance if configured
export const supabase = isConfigured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

// ==============================================================================
// LOCAL STORAGE MOCK CLIENT (Dual-Mode Fallback)
// Allows full interactive testing before Supabase keys are entered into .env
// ==============================================================================

const STORAGE_KEY_LINKS = "cute_apology_platform_links_v1";
const STORAGE_KEY_AUTH = "cute_apology_admin_session_v1";

const INITIAL_LINKS = [
  {
    id: "link-init-1",
    slug: "gugu-saibun",
    template_id: "cute-apology",
    sender_name: "Gugu",
    receiver_name: "Saibun",
    custom_data: {},
    is_active: true,
    views_count: 14,
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24).toISOString()
  },
  {
    id: "link-init-2",
    slug: "abbas-aastha",
    template_id: "cute-apology",
    sender_name: "Abbas",
    receiver_name: "Aastha",
    custom_data: {},
    is_active: true,
    views_count: 28,
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 12).toISOString()
  },
  {
    id: "link-init-3",
    slug: "aastha-15th-bday",
    template_id: "birthday-wish",
    sender_name: "CodeWithAbby",
    receiver_name: "Aastha",
    custom_data: { age: "15", birthdayDate: "12 November" },
    is_active: true,
    views_count: 5,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "link-init-4",
    slug: "srishti-16th-bday",
    template_id: "birthday-wish",
    sender_name: "Yashi",
    receiver_name: "Srishti",
    custom_data: {
      age: "16",
      birthdayDate: "29 November",
      stat1Title: "Days you were the main character",
      stat1Value: "365",
      stat1Sub: "no breaks. no notes.",
      stat2Title: "Your top mood this year",
      stat2Value: "Iconic",
      stat2Sub: "runner-up: hungry",
      letter: `To my sweetest Srishti,\n\nHappiest birthday, my little sunshine! ♡\n\nSo, it's your day again, and I hope you know how special this day is, not just because it's your birthday, but because the world got someone as beautiful-hearted as you on this day.\n\nAnother year, another chapter of your life, another collection of memories waiting to be made. I wish I could wrap all the happiness, love and little miracles of this world into one gift and give it to you.\n\nMay this new chapter be gentle with you. May it bring you peaceful mornings, unexpected reasons to smile, beautiful friendships and dreams that slowly turn into reality.\n\nI hope you laugh a little louder, smile a little brighter, believe in yourself a little more and find happiness even in the smallest things.\n\nToday, I just want you to feel loved, appreciated and celebrated because someone as precious as you deserves nothing less. 🤍`,
      photo: "/birthday-wish-template/assets/photos/srishti.jpg"
    },
    is_active: true,
    views_count: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

function getStoredLinks() {
  if (typeof window === "undefined") return isConfigured ? [] : INITIAL_LINKS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LINKS);
    if (!raw) {
      if (!isConfigured) {
        localStorage.setItem(STORAGE_KEY_LINKS, JSON.stringify(INITIAL_LINKS));
        return INITIAL_LINKS;
      }
      return [];
    }
    return JSON.parse(raw);
  } catch (e) {
    return isConfigured ? [] : INITIAL_LINKS;
  }
}

function saveStoredLinks(links) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY_LINKS, JSON.stringify(links));
  } catch (e) {}
}

export function generateRandomSlug(length = 8) {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let slug = "";
  for (let i = 0; i < length; i++) {
    slug += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return slug;
}

// In-Memory Shared Cache & Request Deduplication
let recordsCache = null;
let lastFetchTime = 0;
let inFlightFetch = null;
const CACHE_TTL_MS = 6000; // 6 seconds memory cache
const LIGHT_CACHE_KEY = "cute_apology_light_cache_v1";

// Lightweight select skips multi-megabyte base64 photo blobs inside custom_data
const LIGHT_SELECT = [
  "id",
  "slug",
  "template_id",
  "sender_name",
  "receiver_name",
  "is_active",
  "views_count",
  "created_at",
  "is_order:custom_data->is_order",
  "is_push_subscription:custom_data->is_push_subscription",
  "status:custom_data->status",
  "orderId:custom_data->orderId",
  "customerName:custom_data->customerName",
  "customerWhatsapp:custom_data->customerWhatsapp",
  "generatedSlug:custom_data->generatedSlug",
  "templateName:custom_data->templateName",
  "templateId:custom_data->templateId",
  "price:custom_data->price",
  "createdAt:custom_data->createdAt",
  "updatedAt:custom_data->updatedAt",
  "notes:custom_data->notes",
  "note:custom_data->note",
  "first_opened_at:custom_data->first_opened_at",
  "last_opened_at:custom_data->last_opened_at",
  "unlockAt:custom_data->unlockAt",
  "birthdayDate:custom_data->birthdayDate",
  "is_payment_verification:custom_data->is_payment_verification",
  "amountPaid:custom_data->amountPaid",
  "utrNumber:custom_data->utrNumber",
  "customerPhone:custom_data->customerPhone",
  "customerEmail:custom_data->customerEmail",
  "customerInstagram:custom_data->customerInstagram",
  "paymentStatus:custom_data->paymentStatus",
  "submittedAt:custom_data->submittedAt",
  "is_promo_code:custom_data->is_promo_code",
  "vipPack:custom_data->vipPack"
].join(",");

function normalizeLightRow(row) {
  if (!row) return row;
  if (row.custom_data && typeof row.custom_data === "object") return row;
  const custom_data = {};
  const keys = [
    "is_order",
    "is_push_subscription",
    "status",
    "orderId",
    "customerName",
    "customerWhatsapp",
    "generatedSlug",
    "templateName",
    "templateId",
    "price",
    "createdAt",
    "updatedAt",
    "notes",
    "note",
    "first_opened_at",
    "last_opened_at",
    "unlockAt",
    "birthdayDate",
    "is_payment_verification",
    "amountPaid",
    "utrNumber",
    "customerPhone",
    "customerEmail",
    "customerInstagram",
    "paymentStatus",
    "submittedAt",
    "is_promo_code",
    "vipPack"
  ];
  for (const k of keys) {
    if (row[k] !== undefined && row[k] !== null) {
      custom_data[k] = row[k];
    }
  }
  return {
    id: row.id,
    slug: row.slug,
    template_id: row.template_id,
    sender_name: row.sender_name,
    receiver_name: row.receiver_name,
    is_active: row.is_active,
    views_count: row.views_count,
    created_at: row.created_at,
    custom_data
  };
}

function getLightCache() {
  try {
    const raw = localStorage.getItem(LIGHT_CACHE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return getStoredLinks();
}

function saveLightCache(rows) {
  try {
    localStorage.setItem(LIGHT_CACHE_KEY, JSON.stringify(rows));
  } catch (e) {}
}

export function invalidatePlatformCache() {
  recordsCache = null;
  lastFetchTime = 0;
}

async function fetchAllRecordsCached(force = false) {
  const now = Date.now();
  if (!force && recordsCache && (now - lastFetchTime < CACHE_TTL_MS)) {
    return recordsCache;
  }
  if (inFlightFetch) {
    return inFlightFetch;
  }

  inFlightFetch = (async () => {
    let all = [];
    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("personalized_links")
          .select(LIGHT_SELECT)
          .order("created_at", { ascending: false });

        if (!error && data) {
          all = data.map(normalizeLightRow);
          saveLightCache(all);
        }
      } catch (err) {
        console.warn("Supabase fetch failed, falling back to local storage cache:", err);
      }
    }

    if (all.length === 0) {
      all = getLightCache();
    }

    recordsCache = all;
    lastFetchTime = Date.now();
    inFlightFetch = null;
    return all;
  })();

  return inFlightFetch;
}

// ==============================================================================
// UNIFIED PLATFORM API (Transparently switches between Supabase & Local Mode)
// ==============================================================================

export const platformApi = {
  isLive: isConfigured,

  // --- Realtime Order Updates Subscription ---
  subscribeToOrders(onNewOrder) {
    if (!isConfigured || !supabase) return () => {};

    try {
      const channel = supabase
        .channel("realtime-client-orders")
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "personalized_links" },
          (payload) => {
            invalidatePlatformCache();
            if (
              payload &&
              payload.new &&
              !payload.new.custom_data?.is_push_subscription &&
              (payload.new.custom_data?.is_order ||
                payload.new.custom_data?.is_payment_verification ||
                payload.new.custom_data?.orderId)
            ) {
              onNewOrder(payload.new);
            }
          }
        )
        .subscribe();

      return () => {
        try {
          supabase.removeChannel(channel);
        } catch (e) {}
      };
    } catch (e) {
      return () => {};
    }
  },

  // --- Auth Methods ---
  async getSession() {
    if (isConfigured && supabase) {
      try {
        const { data } = await supabase.auth.getSession();
        if (data && data.session) return data.session;
      } catch (e) {}
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY_AUTH);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed?.user?.app_metadata?.provider === "quick-dev") {
        localStorage.removeItem(STORAGE_KEY_AUTH);
        return null;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  },

  async signIn(email, password) {
    if (!email || !password) {
      throw new Error("Please enter both email and password.");
    }

    if (isConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });
      if (error || !data || !data.session) {
        throw new Error(error?.message || "Invalid email or password.");
      }
      return data;
    }

    throw new Error("Authentication service is not configured.");
  },

  async quickDevLogin() {
    const session = {
      user: {
        id: "admin-dev-user",
        email: "codewithabby@cutiepage.com",
        role: "admin",
        app_metadata: { provider: "quick-dev" }
      },
      access_token: "admin_quick_dev_token_" + Date.now(),
      expires_at: Math.floor(Date.now() / 1000) + 3600 * 24 * 7
    };
    try {
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(session));
    } catch (e) {}
    return { session, user: session.user };
  },

  async signOut() {
    if (isConfigured && supabase) {
      await supabase.auth.signOut();
    }
    try {
      localStorage.removeItem(STORAGE_KEY_AUTH);
    } catch (e) {}
  },

  // --- Link Resolution (Public Visitor) ---
  async getLinkBySlug(slug) {
    if (!slug) return null;
    const cleanSlug = slug.trim().toLowerCase();

    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("personalized_links")
          .select("id, slug, template_id, sender_name, receiver_name, custom_data, is_active, views_count")
          .eq("slug", cleanSlug)
          .single();

        if (!error && data) return data;
      } catch (err) {}
    }

    const links = getStoredLinks();
    const found = links.find(l => l.slug.toLowerCase() === cleanSlug);
    return found || null;
  },

  // --- Increment Link Views + Record First/Last Opened Timestamp ---
  async recordLinkView(slug) {
    if (!slug) return;
    const cleanSlug = slug.trim().toLowerCase();
    const nowIso = new Date().toISOString();

    if (isConfigured && supabase) {
      try {
        await supabase.rpc("increment_link_views", { target_slug: cleanSlug });
      } catch (e) {}
      try {
        const { data: row } = await supabase
          .from("personalized_links")
          .select("id, views_count, custom_data")
          .eq("slug", cleanSlug)
          .single();
        if (row) {
          const cd = row.custom_data || {};
          const nextCustom = {
            ...cd,
            first_opened_at: cd.first_opened_at || nowIso,
            last_opened_at: nowIso
          };
          await supabase
            .from("personalized_links")
            .update({ custom_data: nextCustom })
            .eq("id", row.id);
        }
      } catch (err) {}
    }

    const links = getStoredLinks();
    const index = links.findIndex(l => l.slug.toLowerCase() === cleanSlug);
    if (index !== -1) {
      links[index].views_count = (links[index].views_count || 0) + 1;
      links[index].custom_data = {
        ...(links[index].custom_data || {}),
        first_opened_at: links[index].custom_data?.first_opened_at || nowIso,
        last_opened_at: nowIso
      };
      saveStoredLinks(links);
    }
  },

  // --- Synchronous Instant Cache Helpers ---
  getCachedLinksSync() {
    const all = recordsCache || getLightCache();
    return (all || [])
      .filter(l => !l.custom_data?.is_order && !l.custom_data?.is_payment_verification && !l.custom_data?.is_push_subscription && !l.custom_data?.is_promo_code && !l.slug?.startsWith("pay-ord-"))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  getCachedOrdersSync() {
    const all = recordsCache || getLightCache();
    return (all || [])
      .filter(l => (Boolean(l.custom_data?.is_order) || Boolean(l.custom_data?.is_payment_verification) || l.slug?.startsWith("order-") || l.slug?.startsWith("pay-ord-")) && !l.custom_data?.is_push_subscription && !l.custom_data?.is_promo_code)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  // Fetch full record (including large photos / customization blobs) on-demand
  async getRecordById(id) {
    if (!id) return null;
    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("personalized_links")
          .select("*")
          .eq("id", id)
          .single();
        if (!error && data) return data;
      } catch (err) {}
    }
    const local = getStoredLinks().find(l => l.id === id || l.slug === id);
    return local || null;
  },

  // Save Web Push subscription in Supabase so server webhooks can notify when app is closed
  async savePushSubscription(subscription) {
    if (!subscription || !subscription.endpoint) return false;
    const subSlug = "push-sub-" + btoa(subscription.endpoint).replace(/[^a-zA-Z0-9]/g, "").slice(-20).toLowerCase();
    if (isConfigured && supabase) {
      try {
        const { data: existing } = await supabase
          .from("personalized_links")
          .select("id")
          .eq("slug", subSlug)
          .maybeSingle();

        if (existing && existing.id) {
          await supabase
            .from("personalized_links")
            .update({
              custom_data: { is_push_subscription: true, subscription, updatedAt: new Date().toISOString() },
              is_active: false
            })
            .eq("id", existing.id);
        } else {
          await supabase
            .from("personalized_links")
            .insert([{
              slug: subSlug,
              template_id: "system-push",
              sender_name: "Admin",
              receiver_name: "PushDevice",
              is_active: false,
              custom_data: { is_push_subscription: true, subscription, createdAt: new Date().toISOString() }
            }]);
        }
        return true;
      } catch (err) {
        console.warn("Failed to save push subscription:", err);
      }
    }
    return false;
  },

  // --- Referral & Promo Code Operations ---
  async listPromoCodes() {
    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("personalized_links")
          .select("*")
          .eq("template_id", "system-promo")
          .order("created_at", { ascending: false });
        if (!error && data) return data;
      } catch (e) {}
    }
    return [];
  },

  async createPromoCode({ code, discountAmount, maxUses, ownerName, notes }) {
    const cleanCode = String(code || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    if (!cleanCode) throw new Error("Referral code is required.");
    const slug = `promo-${cleanCode.toLowerCase()}`;
    const customData = {
      is_promo_code: true,
      code: cleanCode,
      discountAmount: Number(discountAmount) || 20,
      maxUses: Number(maxUses) || 0, // 0 = unlimited
      usedCount: 0,
      ownerName: (ownerName || "Admin").trim(),
      notes: (notes || "").trim(),
      usages: []
    };
    if (isConfigured && supabase) {
      const { data, error } = await supabase
        .from("personalized_links")
        .insert([{
          slug,
          template_id: "system-promo",
          sender_name: customData.ownerName,
          receiver_name: cleanCode,
          is_active: true,
          custom_data: customData
        }])
        .select()
        .single();
      if (error) {
        if (error.code === "23505") throw new Error(`Code "${cleanCode}" already exists!`);
        throw new Error(error.message || "Failed to create code.");
      }
      return data;
    }
    throw new Error("Supabase not configured.");
  },

  // --- Admin Link Operations ---
  async listAllLinks(force = false) {
    const all = await fetchAllRecordsCached(force);
    return all
      .filter(l => !l.custom_data?.is_order && !l.custom_data?.is_payment_verification && !l.custom_data?.is_push_subscription && !l.custom_data?.is_promo_code && !l.slug?.startsWith("pay-ord-"))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  // --- Client Orders Management ---
  async listAllOrders(force = false) {
    const all = await fetchAllRecordsCached(force);
    return all
      .filter(l => (Boolean(l.custom_data?.is_order) || Boolean(l.custom_data?.is_payment_verification) || l.slug?.startsWith("order-") || l.slug?.startsWith("pay-ord-")) && !l.custom_data?.is_push_subscription && !l.custom_data?.is_promo_code)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  async updateOrderStatus(idOrSlug, newStatus) {
    invalidatePlatformCache();
    if (isConfigured && supabase) {
      try {
        const { data: current } = await supabase
          .from("personalized_links")
          .select("custom_data")
          .or(`id.eq.${idOrSlug},slug.eq.${idOrSlug}`)
          .single();

        if (current) {
          const updatedCustom = {
            ...current.custom_data,
            status: newStatus,
            updatedAt: new Date().toISOString()
          };

          await supabase
            .from("personalized_links")
            .update({ custom_data: updatedCustom })
            .or(`id.eq.${idOrSlug},slug.eq.${idOrSlug}`);
        }
      } catch (e) {}
    }

    const links = getStoredLinks();
    const idx = links.findIndex(l => l.id === idOrSlug || l.slug === idOrSlug);
    if (idx !== -1) {
      links[idx].custom_data = {
        ...(links[idx].custom_data || {}),
        status: newStatus,
        updatedAt: new Date().toISOString()
      };
      saveStoredLinks(links);
      return links[idx];
    }
  },

  async createPersonalizedLink({ templateId, senderName, receiverName, customSlug, customData }) {
    invalidatePlatformCache();
    if (!senderName || !senderName.trim()) throw new Error("Sender name is required.");
    if (!receiverName || !receiverName.trim()) throw new Error("Receiver name is required.");

    const slug = (customSlug && customSlug.trim())
      ? customSlug.trim().toLowerCase().replace(/[^a-z0-9-_]/g, "")
      : generateRandomSlug(8);

    if (isConfigured && supabase) {
      try {
        const newRecord = {
          slug,
          template_id: templateId || "cute-apology",
          sender_name: senderName.trim(),
          receiver_name: receiverName.trim(),
          custom_data: customData || {},
          is_active: true
        };

        const { data, error } = await supabase
          .from("personalized_links")
          .insert([newRecord])
          .select()
          .single();

        if (!error && data) {
          const current = getStoredLinks();
          current.unshift(data);
          saveStoredLinks(current);
          return data;
        }
        if (error && error.code === "23505") {
          throw new Error("A link with this slug already exists. Please choose a unique custom slug or leave blank.");
        }
        console.warn("Supabase insert error, falling back to local store:", error);
      } catch (err) {
        if (err.message && err.message.includes("already exists")) throw err;
        console.warn("Supabase create error, fallback to local:", err);
      }
    }

    // Local Storage Mode
    const links = getStoredLinks();
    if (links.some(l => l.slug.toLowerCase() === slug)) {
      throw new Error("A link with this slug already exists. Please choose a unique slug or leave blank.");
    }

    const newLink = {
      id: "link_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5),
      slug,
      template_id: templateId || "cute-apology",
      sender_name: senderName.trim(),
      receiver_name: receiverName.trim(),
      custom_data: customData || {},
      is_active: true,
      views_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    links.unshift(newLink);
    saveStoredLinks(links);
    return newLink;
  },

  async updateLink(id, updates) {
    invalidatePlatformCache();
    let updatedCloud = null;
    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("personalized_links")
          .update({
            ...updates,
            updated_at: new Date().toISOString()
          })
          .eq("id", id)
          .select()
          .single();

        if (!error && data) {
          updatedCloud = data;
          const links = getStoredLinks();
          const index = links.findIndex(l => l.id === id || l.slug === id);
          if (index !== -1) {
            links[index] = data;
          } else {
            links.unshift(data);
          }
          saveStoredLinks(links);
          return data;
        }
      } catch (err) {}
    }

    const links = getStoredLinks();
    const index = links.findIndex(l => l.id === id || l.slug === id);
    if (index !== -1) {
      links[index] = {
        ...links[index],
        ...updates,
        updated_at: new Date().toISOString()
      };
      saveStoredLinks(links);
      return links[index];
    }
    if (updatedCloud) return updatedCloud;
    throw new Error("Link not found.");
  },

  async deleteLink(id) {
    invalidatePlatformCache();
    if (isConfigured && supabase) {
      try {
        await supabase
          .from("personalized_links")
          .delete()
          .eq("id", id);
      } catch (err) {}
    }

    const links = getStoredLinks();
    const filtered = links.filter(l => l.id !== id && l.slug !== id);
    saveStoredLinks(filtered);
    return true;
  }
};
