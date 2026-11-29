// Place next to index.html on GitHub Pages. Shows push messages when the app is closed.
// The values below are public Firebase web settings (not secrets).
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");
firebase.initializeApp({
  apiKey: "AIzaSyC1ImuaPi8UZKpeqLtjJ4lzc02DtkQO254",
  authDomain: "alsalam-labs-inventory.firebaseapp.com",
  projectId: "alsalam-labs-inventory",
  messagingSenderId: "710340965846",
  appId: "1:710340965846:web:18f57549b02fd1162de077"
});
const messaging = firebase.messaging();
// Messages are data-only, so we show the notification ourselves (same on iPhone and Android).
messaging.onBackgroundMessage(function (p) {
  const d = p.data || {};
  return self.registration.showNotification(d.title || "Al-Salam Lab", {
    body: d.body || "",
    icon: "icon-192.png",
    tag: d.tag || "alsalam",
    renotify: true
  });
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (const c of list) { if ("focus" in c) return c.focus(); }
    return clients.openWindow("./");
  }));
});
