import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getMessaging,
  getToken,
  onMessage,
  isSupported,
} from "firebase/messaging";
import { getAuth } from "firebase/auth";

// Nukkun Daily Firebase project (nukkun-multi-shopping).
// Keep this in sync with public/firebase-messaging-sw.js.
const firebaseConfig = {
  apiKey: "AIzaSyCeDk5dWaHmJja_LfEE5fRlOt54BnOgAy4",
  authDomain: "nukkun-multi-shopping.firebaseapp.com",
  projectId: "nukkun-multi-shopping",
  storageBucket: "nukkun-multi-shopping.firebasestorage.app",
  messagingSenderId: "1002039695049",
  appId: "1:1002039695049:web:bc161578a73bef5b6d9f18",
  measurementId: "G-71B3T2PV1C",
};

// Web push VAPID key from Firebase console:
// Project settings > Cloud Messaging > Web Push certificates.
// Leave empty to disable web push without throwing console errors.
const WEB_PUSH_VAPID_KEY = "";

const firebaseApp = !getApps().length
  ? initializeApp(firebaseConfig)
  : getApp();

export const auth = getAuth(firebaseApp);

// Correctly export a promise that resolves to messaging instance (or null)
export const getMessagingObject = async () => {
  try {
    const isSupportedBrowser = await isSupported();
    if (isSupportedBrowser) {
      return getMessaging(firebaseApp);
    }
    return null;
  } catch (err) {
    console.error("Messaging not supported:", err);
    return null;
  }
};

// fetchToken function
export const fetchToken = async (setTokenFound, setFcmToken) => {
  try {
    if (typeof window === "undefined" || typeof Notification === "undefined") {
      return;
    }
    // Asking for permission automatically on page load is blocked by modern
    // browsers and only produces a console error. Push stays off until the
    // visitor grants permission (and a VAPID key is configured).
    if (Notification.permission !== "granted" || !WEB_PUSH_VAPID_KEY) {
      setTokenFound?.(false);
      return;
    }

    const messaging = await getMessagingObject();
    if (!messaging) return;

    const currentToken = await getToken(messaging, {
      vapidKey: WEB_PUSH_VAPID_KEY,
    });

    if (currentToken) {
      setTokenFound(true);
      setFcmToken(currentToken);
    } else {
      setTokenFound(false);
      setFcmToken();
    }
  } catch (err) {
    console.error("Token fetch error:", err);
  }
};

// Subscribes to foreground messages and returns the unsubscribe function
// so callers can stop listening on unmount instead of leaking listeners.
export const subscribeToMessages = async (onPayload) => {
  const messaging = await getMessagingObject();
  if (!messaging) return undefined;

  return onMessage(messaging, (payload) => {
    onPayload(payload);
  });
};

// onMessageListener function (kept for compatibility with older callers)
export const onMessageListener = async () =>
  new Promise(async (resolve, reject) => {
    try {
      const messaging = await getMessagingObject();
      if (!messaging) return;

      onMessage(messaging, (payload) => {
        resolve(payload);
      });
    } catch (err) {
      reject(err);
    }
  });
