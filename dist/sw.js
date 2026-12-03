// CodeWithAbby Admin Service Worker v4 — Background Push + Network-First Entry
// Handles: Offline caching, background order polling, Web Push, notification click

const CACHE_NAME = 'abby-admin-v4';
const STATIC_ASSETS = [
  '/',
  '/admin',
  '/manifest.json',
  '/logo.webp',
  '/icon-192.png',
  '/icon-512.png'
];

const SUPABASE_URL = 'https://jbgygpuoiqgfklqorrns.supabase.co';
const SUPABASE_KEY = 'sb_publishable_bVu5Htub3D0BrWW4f8yvYA_xPUNMgtQ';
const POLL_INTERVAL_MS = 20000; // 20 seconds while SW is alive

// ─── Install ──────────────────────────────────────────────────────────────────
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS).catch(() => {}))
  );
});

// ─── Activate ─────────────────────────────────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== 'abby-admin-sync-v3')
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
  // Start background polling as soon as this SW activates
  startBackgroundPolling();
});

// ─── Fetch: Network-first, cache fallback ─────────────────────────────────────
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Skip Supabase, external APIs
  if (url.origin.includes('supabase.co') || url.origin.includes('googleapis')) return;

  // For HTML navigation requests: network first, cache fallback
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // For entry scripts & styles: ALWAYS network first so deploys take effect immediately
  if (
    url.pathname === '/chunks/index.js' ||
    url.pathname === '/bundle.js' ||
    url.pathname === '/styles.css'
  ) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // For hashed chunks & static images: cache first, network fallback
  if (
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.webp') ||
    url.pathname.endsWith('.json') ||
    url.pathname.endsWith('.gif')
  ) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const networkFetch = fetch(event.request).then((res) => {
          caches.open(CACHE_NAME).then((c) => c.put(event.request, res.clone()));
          return res;
        });
        return cached || networkFetch;
      })
    );
    return;
  }
});

// ─── Background Order Checker ──────────────────────────────────────────────────
let pollingTimer = null;

function startBackgroundPolling() {
  if (pollingTimer) clearInterval(pollingTimer);
  pollingTimer = setInterval(checkNewOrders, POLL_INTERVAL_MS);
  // Run once immediately
  checkNewOrders();
}

async function checkNewOrders() {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/personalized_links?select=id,slug,custom_data,created_at&order=created_at.desc&limit=10`,
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`
        }
      }
    );
    if (!res.ok) return;
    const data = await res.json();
    if (!Array.isArray(data)) return;

    const syncCache = await caches.open('abby-admin-sync-v3');
    const cachedResp = await syncCache.match('/last-order-id');
    const lastId = cachedResp ? await cachedResp.text() : null;

    const orders = data.filter(
      (item) =>
        !item.custom_data?.is_push_subscription &&
        !item.custom_data?.is_promo_code &&
        (item.custom_data?.is_order === true ||
          item.custom_data?.is_payment_verification === true ||
          Boolean(item.custom_data?.orderId))
    );
    if (orders.length === 0) return;

    const topOrder = orders[0];

    if (lastId && topOrder.id !== lastId) {
      // New order found!
      const custom = topOrder.custom_data || {};
      const cName = custom.customerName || 'Client';
      const tName = custom.templateName || 'Personalized Website';
      const rName = custom.receiverName || 'Special Someone';
      const ordId = custom.orderId || topOrder.slug.replace('order-', '').toUpperCase();

      // Check if any admin client tab is focused — if yes, skip notification (dashboard shows it)
      const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const adminFocused = clientList.some(
        (c) => c.url.includes('/admin') && c.visibilityState === 'visible'
      );

      if (!adminFocused) {
        // Show clean WhatsApp/iOS-style notification
        await self.registration.showNotification(`New Order • #${ordId}`, {
          body: `${cName} ordered ${tName} for ${rName}`,
          icon: '/icon-192.png',
          badge: '/icon-192.png',
          vibrate: [200, 80, 200],
          requireInteraction: true,
          silent: false,
          tag: `order-${topOrder.id}`,
          renotify: true,
          actions: [{ action: 'open', title: 'View Order' }],
          data: { url: '/admin', orderId: ordId, orderDbId: topOrder.id }
        });
      }

      // Always notify open (possibly background) admin tabs
      clientList.forEach((client) => {
        if (client.url.includes('/admin')) {
          client.postMessage({
            type: 'NEW_ORDER',
            orderId: ordId,
            customerName: cName,
            templateName: tName,
            receiverName: rName,
            dbId: topOrder.id
          });
        }
      });
    }

    // Save latest ID
    await syncCache.put('/last-order-id', new Response(topOrder.id));
  } catch (err) {
    // Silently ignore network errors during background check
  }
}

// ─── Periodic Background Sync (Chrome only, keeps SW alive) ───────────────────
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'check-orders') {
    event.waitUntil(checkNewOrders());
  }
});

// ─── Background Sync (one-time re-trigger on reconnect) ───────────────────────
self.addEventListener('sync', (event) => {
  if (event.tag === 'check-orders') {
    event.waitUntil(checkNewOrders());
  }
});

// ─── Web Push Notification Listener (server-pushed) ───────────────────────────
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data?.json() || {};
  } catch {
    data = { title: '🔔 New Order!', body: event.data?.text() || '' };
  }

  const title = data.title || 'New Order';
  const options = {
    body: data.body || 'You have a new personalized website order.',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [200, 80, 200],
    requireInteraction: true,
    silent: false,
    renotify: true,
    tag: data.tag || `push-order-${Date.now()}`,
    actions: [{ action: 'open', title: 'View Order' }],
    data: { url: data.url || '/admin' }
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// ─── Notification Click: Open / Focus Admin ───────────────────────────────────
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/admin';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Try to focus existing admin tab
      for (const client of clientList) {
        if (client.url.includes('/admin')) {
          return client.focus();
        }
      }
      // If no admin tab open, open a new one
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});

// ─── Message handler from main thread ─────────────────────────────────────────
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data?.type === 'START_POLLING') {
    startBackgroundPolling();
  }
  if (event.data?.type === 'SET_LAST_ORDER_ID') {
    caches.open('abby-admin-sync-v3').then((c) =>
      c.put('/last-order-id', new Response(event.data.id))
    );
  }
});
