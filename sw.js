// خدمة الحرب — إشعارات + قابلية التثبيت
// مفيش كاش خالص: كل طلب بيتم من الشبكة عشان التحديثات توصل على طول
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request));
});

self.addEventListener('push', function(e){
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch(err) { d = {title:'الحرب', body: e.data ? e.data.text() : ''}; }
  e.waitUntil(self.registration.showNotification(d.title || 'الحرب', {
    body: d.body || '',
    dir: 'rtl',
    lang: 'ar',
    tag: d.tag || 'hamya',
    icon: 'icon-192.png',
    badge: 'favicon-32.png',
    data: { url: d.url || '/' }
  }));
});
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({type:'window'}).then(function(list){
    for (var i=0;i<list.length;i++){ if (list[i].url.indexOf(url)>=0) return list[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
