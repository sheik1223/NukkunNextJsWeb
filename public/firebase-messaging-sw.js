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
  storageBucket: "nukkun-multi-shopping.appspot.com",
  messagingSenderId: "1002039695049",
  appId: "1:1002039695049:web:bc161578a73bef5b6d9f18",
  measurementId: "G-71B3T2PV1C",
};

firebase?.initializeApp(firebaseConfig);

// Retrieve firebase messaging
const messaging = firebase?.messaging();

messaging.onBackgroundMessage(function (payload) {
  const notification = payload.notification || payload.data || {};
  const notificationTitle = notification.title || "Nukkun Daily";
  const notificationOptions = {
    body: notification.body || "",
    icon: "/icon-192.png",
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
