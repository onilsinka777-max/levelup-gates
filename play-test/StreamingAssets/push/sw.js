// 29.12: показывает напоминания Системы, когда игра закрыта. Загрузку игры не трогает: обработчика fetch здесь нет.
const BASE = new URL("../../", self.location.href).href;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { }
  const title = String(d.title || "Система");
  e.waitUntil(self.registration.showNotification(title, { body: String(d.text || ""), icon: BASE + "icon-192.png", badge: BASE + "StreamingAssets/push/badge.png", tag: title, renotify: true, lang: "ru" }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const open = all.find(c => c.url.startsWith(BASE));
    if (open) return open.focus();
    let url = BASE;
    try { const r = await (await caches.open("levelup-push")).match("url"); const u = r && await r.text(); if (u && u.startsWith(BASE)) url = u; } catch (_) { }
    return self.clients.openWindow(url);
  })());
});
