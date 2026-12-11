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
