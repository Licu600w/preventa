// Guarda la app en el teléfono para que abra sin internet.
var C="preventa-v5",LF="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/";
var BASE=["./","precios.json"],PJ="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/",MAPA=[LF+"leaflet.css",LF+"leaflet.js",PJ+"pdf.min.js",PJ+"pdf.worker.min.js"];
self.addEventListener("install",function(e){
 e.waitUntil(caches.open(C).then(function(c){
  return Promise.all(BASE.map(function(u){return fetch(u,{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error(u);return c.put(new URL(u,self.registration.scope).href,r)})}))
   .then(function(){return Promise.all(MAPA.map(function(u){return c.add(u).catch(function(){})}))})
 }).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){
 e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf("preventa-")===0&&x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
// Con señal trae lo último; si no hay o tarda más de 3 segundos, usa lo guardado.
function redOGuardado(e,url,clave){
 var red=fetch(url,{cache:"no-cache"}).then(function(r){
  if(!r.ok)throw new Error("respuesta "+r.status);
  var copia=r.clone();return caches.open(C).then(function(c){return c.put(clave,copia)}).then(function(){return r})});
 e.waitUntil(red.catch(function(){}));
 e.respondWith(caches.match(clave).then(function(g){
  if(!g)return red;
  var espera=new Promise(function(ok){setTimeout(function(){ok(g)},3000)});
  return Promise.race([red.catch(function(){return g}),espera])}))}
self.addEventListener("fetch",function(e){
 if(e.request.method!=="GET")return;
 var u=new URL(e.request.url),sc=self.registration.scope;
 if(MAPA.indexOf(u.href)>-1){e.respondWith(caches.match(u.href).then(function(g){return g||fetch(e.request)}));return}
 if(u.origin+u.pathname===sc+"precios.json"){redOGuardado(e,sc+"precios.json",sc+"precios.json");return}
 // La app abre al toque con lo guardado; la versión nueva se busca aparte.
 if(e.request.mode==="navigate"&&(u.origin+u.pathname===sc||u.origin+u.pathname===sc+"index.html"))e.respondWith(caches.match(sc).then(function(g){return g||fetch(e.request)}))});
self.addEventListener("message",function(e){
 if(e.data!=="buscar")return;var sc=self.registration.scope;
 e.waitUntil(fetch(sc,{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;var k=r.clone();
  return Promise.all([r.text(),caches.match(sc).then(function(g){return g?g.text():""})]).then(function(t){
   if(t[0]===t[1])return;return caches.open(C).then(function(c){return c.put(sc,k)}).then(function(){if(e.source)e.source.postMessage("nueva")})})}).catch(function(){}))});
