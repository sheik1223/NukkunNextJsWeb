importScripts(
  "https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js"
);
// Initialize the Firebase app in the service worker by passing the generated config.
// Keep this in sync with src/firebase.js.
const firebaseConfig = {
  apiKey: "AIzaSyCeDk5dWaHmJja_LfEE5fRlOt54BnOgAy4",
  authDomain: "nukkun-multi-shopping.firebaseapp.com",
  projectId: "nukkun-multi-shopping",
  storageBucket: "nukkun-multi-shopping.firebasestorage.app",
  messagingSenderId: "1002039695049",
  appId: "1:1002039695049:web:bc161578a73bef5b6d9f18",
  measurementId: "G-71B3T2PV1C",
};

firebase?.initializeApp(firebaseConfig);

// Retrieve firebase messaging
const messaging = firebase?.messaging();

// Service workers have no localStorage, so the seen-set used on the page
// (src/libs/notificationSeen.js) can't be reused here - same dedup idea,
// IndexedDB instead.
const SW_SEEN_DB = "notif_seen_sw";
const SW_SEEN_STORE = "seen";
const SW_SEEN_TTL = 24 * 60 * 60 * 1000;

const openSeenDb = () =>
  new Promise((resolve, reject) => {
    const req = indexedDB.open(SW_SEEN_DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(SW_SEEN_STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

// true if this id was already seen (not expired); also records it either way.
const swSeen = async (id) => {
  if (!id) return false;
  try {
    const db = await openSeenDb();
    const now = Date.now();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(SW_SEEN_STORE, "readwrite");
      const store = tx.objectStore(SW_SEEN_STORE);
      const getReq = store.get(id);
      getReq.onsuccess = () => {
        const ts = getReq.result;
        const alreadySeen = typeof ts === "number" && now - ts <= SW_SEEN_TTL;
        store.put(now, id);
        resolve(alreadySeen);
      };
      getReq.onerror = () => reject(getReq.error);
    });
  } catch {
    // IndexedDB unavailable/blocked - fail open, never suppress a real notification
    return false;
  }
};

messaging.onBackgroundMessage(async function (payload) {
  const data = payload.data || {};
  if (data.notification_id && (await swSeen(data.notification_id))) return;

  // A page left open in the background never sees this message itself: pass the
  // data on, so a page that shows an order or a trip can reload it
  // (PushNotificationLayout listens).
  const openPages = await self.clients.matchAll({
    type: "window",
    includeUncontrolled: true,
  });
  openPages.forEach((page) =>
    page.postMessage({ source: "fcm-background", data })
  );

  const notification = payload.notification || payload.data || {};
  const notificationTitle = notification.title || "Nukkun Daily";
  const notificationOptions = {
    body: notification.body || "",
    icon: "/icon-192.png",
    data,
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
