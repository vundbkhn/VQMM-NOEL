// Mỗi lần cập nhật: đổi VERSION ở đây VÀ APP_VERSION trong index.html
const VERSION='1.5.1',PREFIX='merden-vqmm-',CACHE=PREFIX+VERSION,FONTS='merden-fonts';
const ASSETS=['./','index.html','manifest.webmanifest','bg.jpg','hub.png','pointer.png','mascot.png','icon-192.png','icon-512.png','apple-touch-icon.png'];
const FONT_HOSTS=['fonts.googleapis.com','fonts.gstatic.com'];

self.addEventListener('install',e=>{
  self.skipWaiting();
  // File nào lỗi/thiếu thì bỏ qua, không làm hỏng cả lần cài đặt
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ASSETS.map(a=>
    fetch(a,{cache:'reload'}).then(r=>{if(r.ok)return c.put(a,r)}).catch(()=>{})
  ))));
});

self.addEventListener('activate',e=>{
  // Chỉ xoá cache cũ CỦA APP NÀY (tránh xoá nhầm cache của app khác cùng domain github.io)
  e.waitUntil(caches.keys()
    .then(k=>Promise.all(k.filter(x=>x.startsWith(PREFIX)&&x!==CACHE).map(x=>caches.delete(x))))
    .then(()=>self.clients.claim()));
});

// Chỉ lưu phản hồi hợp lệ (tránh lưu nhầm trang lỗi 404/500 làm hỏng bản offline)
const keep=(name,req,res)=>{
  if(res&&(res.ok||res.type==='opaque'))caches.open(name).then(c=>c.put(req,res.clone())).catch(()=>{});
  return res;
};
// Ảnh/âm thanh/font: dùng bản đã lưu ngay, cập nhật ngầm
const swr=(name,req)=>caches.match(req,{ignoreSearch:true}).then(hit=>{
  const net=fetch(req).then(r=>keep(name,req,r)).catch(()=>hit);
  return hit||net;
});
// Trang HTML: ưu tiên bản mới từ mạng, mạng chậm quá 4 giây thì dùng bản offline
const netFirst=req=>new Promise(res=>{
  const fallback=()=>caches.match(req,{ignoreSearch:true}).then(h=>h||caches.match('index.html'));
  const t=setTimeout(()=>fallback().then(h=>h&&res(h)),4000);
  fetch(req,{cache:'no-cache'}).then(r=>{clearTimeout(t);res(keep(CACHE,req,r))}).catch(()=>{clearTimeout(t);fallback().then(res)});
});

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(FONT_HOSTS.includes(u.hostname)){e.respondWith(swr(FONTS,req));return}
  if(u.origin!==location.origin)return;
  const html=req.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/');
  e.respondWith(html?netFirst(req):swr(CACHE,req));
});
