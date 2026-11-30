// CodeWithAbby Admin Service Worker & Background Order Monitor v2
const CACHE_NAME = 'abby-admin-v2';
const STATIC_ASSETS = [
  '/',
  '/admin',
  '/styles.css',
  '/manifest.json',
  '/logo.webp',
  '/icon-192.png',
  '/icon-512.png'
];

const SUPABASE_URL = 'https://jbgygpuoiqgfklqorrns.supabase.co';
const SUPABASE_KEY = 'sb_publishable_bVu5Htub3D0BrWW4f8yvYA_xPUNMgtQ';

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch(() => {});
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME && key !== 'abby-admin-background-sync') {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Cache-first / Network fallback for static assets
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Do not intercept Supabase API requests in SW
  if (url.origin.includes('supabase.co')) {
    return;
  }

  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

// Background Order Checker Function
async function checkNewOrdersInBackground() {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/personalized_links?select=id,slug,custom_data,created_at&order=created_at.desc&limit=5`, {
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
      }
    });

    if (!res.ok) return;
    const data = await res.json();
    if (!Array.isArray(data)) return;

    const cache = await caches.open('abby-admin-background-sync');
    const cachedResp = await cache.match('/last-known-order-id');
    const lastId = cachedResp ? await cachedResp.text() : null;

    const orders = data.filter((item) => Boolean(item.custom_data?.is_order));
    if (orders.length > 0) {
      const topOrder = orders[0];
      // Only alert if we already had a baseline order and this is a genuinely new one
      if (lastId && topOrder.id !== lastId) {
        const custom = topOrder.custom_data || {};
        const cName = custom.customerName || "Client";
        const tName = custom.templateName || "Personalized Website";
        const rName = custom.receiverName || "Special Someone";
        const ordId = custom.orderId || topOrder.slug.replace("order-", "").toUpperCase();

        await self.registration.showNotification(`🔔 Naya Order Aaya! #${ordId}`, {
          body: `${cName} ne ${tName} order kiya for ${rName}!`,
          icon: '/icon-192.png',
          badge: '/icon-192.png',
          vibrate: [300, 150, 300, 150, 300],
          requireInteraction: true,
          data: { url: '/admin' },
          tag: topOrder.id
        });
      }

      await cache.put('/last-known-order-id', new Response(topOrder.id));
    }
  } catch (err) {
    console.warn('[SW Background Sync] Error:', err);
  }
}

// Background Sync Listeners
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'check-orders') {
    event.waitUntil(checkNewOrdersInBackground());
  }
});

self.addEventListener('sync', (event) => {
  if (event.tag === 'check-orders') {
    event.waitUntil(checkNewOrdersInBackground());
  }
});

// Push Notification Listener (Web Push)
self.addEventListener('push', (event) => {
  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = { title: '🔔 Naya Order Aaya!', body: event.data.text() };
    }
  }

  const title = data.title || '🔔 Naya Order Aaya!';
  const options = {
    body: data.body || 'Client placed a new personalized website order!',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [300, 150, 300, 150, 300],
    data: { url: data.url || '/admin' },
    requireInteraction: true,
    tag: data.tag || 'order-alert'
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// Handle notification click: Focus or open Admin Panel
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/admin';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes('/admin') && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});

// Background Watcher Interval while worker is running
setInterval(() => {
  checkNewOrdersInBackground();
}, 25000);
