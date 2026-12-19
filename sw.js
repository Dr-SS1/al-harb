// خدمة الحرب — إشعارات + تثبيت + فتح من غير نت
// الشبكة الأول دايمًا (عشان التحديثات توصل)، والكاش بديل بس لما النت يقطع
// أي نشر جديد: غيّر رقم النسخة C وحدّث الصفحة — الـactivate بيمسح الكاش القديم
var C = 'hamya-v2';
var SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './icon.svg', './favicon-32.png', './apple-touch-icon.png'];

self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(function(c){ return Promise.all(SHELL.map(function(u){ return c.add(new Request(u,{cache:'reload'})).catch(function(){}); })); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== C; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET') return;
  var u;
  try { u = new URL(e.request.url); } catch(err) { return; }
  if (u.origin !== location.origin) return;

  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(function(r){
      var cp = r.clone();
      caches.open(C).then(function(c){ c.put('./index.html', cp); }).catch(function(){});
      return r;
    }).catch(function(){
      return caches.match('./index.html').then(function(m){ return m || caches.match('./'); });
    }));
    return;
  }

  e.respondWith(fetch(e.request).then(function(r){
    var cp = r.clone();
    caches.open(C).then(function(c){ c.put(e.request, cp); }).catch(function(){});
    return r;
  }).catch(function(){ return caches.match(e.request); }));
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

function timerAction(d, action){
  var fn = (action === 'pause') ? 'api_pause_session' : 'api_resume_session';
  var paused = (action === 'pause');
  return fetch(d.api + fn, {
    method: 'POST',
    headers: { 'apikey': d.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_token: d.token, p_session: d.session })
  }).then(function(r){ return r.json().catch(function(){ return {}; }); }).then(function(res){
    var ok = !(res && res.error);
    return self.clients.matchAll({ type:'window', includeUncontrolled:true }).then(function(list){
      list.forEach(function(c){ try { c.postMessage({ type:'hamya-timer', action: action, ok: ok, error: (res && res.error) || null }); } catch(err){} });
      if (!ok) return;
      var title = 'تايمر المذاكرة · ' + (d.txt || '');
      return self.registration.showNotification(paused ? 'تايمر المذاكرة · متوقف' : title, {
        body: paused ? 'الجلسة متوقفة — كمّل لما تجهز' : 'الجلسة شغالة',
        dir: 'rtl', lang: 'ar', tag: 'hamya-timer', renotify: false, silent: true,
        requireInteraction: true, icon: 'icon-192.png', badge: 'favicon-32.png',
        actions: paused ? [{ action:'resume', title:'استكمال' }] : [{ action:'pause', title:'إيقاف' }],
        data: d
      });
    });
  }).catch(function(){});
}

self.addEventListener('notificationclick', function(e){
  var d = (e.notification.data || {});
  if (e.action === 'pause' || e.action === 'resume') {
    e.notification.close();
    e.waitUntil(timerAction(d, e.action));
    return;
  }
  e.notification.close();
  var url = d.url || '/';
  e.waitUntil(self.clients.matchAll({type:'window'}).then(function(list){
    for (var i=0;i<list.length;i++){ if (list[i].url.indexOf(url)>=0) return list[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
