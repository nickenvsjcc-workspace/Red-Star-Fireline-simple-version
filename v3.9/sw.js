/* v3.9 搬回主網址，這個 service worker 自己移除 */
self.addEventListener('install',function(){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.registration.unregister());});
