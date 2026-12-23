/* Réseau d'abord, cache en secours : la dernière version en ligne gagne toujours. */
const VERSION = 'trias-1.5.0';
const FILES = [
    './', 'index.html', 'css/tailwind.css', 'polices/polices.css', 'polices/cinzel-600.woff2', 'polices/cinzel-700.woff2', 'polices/cinzel-900.woff2', 'polices/inter-400.woff2', 'polices/inter-500.woff2', 'polices/inter-600.woff2', 'polices/inter-700.woff2', 'polices/inter-800.woff2', 'polices/jetbrains-mono-600.woff2', 'polices/jetbrains-mono-800.woff2', 'manifest.webmanifest', 'icons/icon.svg',
    'js/intro.js', 'js/socle.js', 'js/donnees.js', 'js/illustrations.js', 'js/sprites.js', 'js/monde.js', 'js/duel.js', 'js/boutique.js', 'js/guide.js', 'js/commandes.js'
];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
    e.waitUntil(caches.keys()
        .then(keys => Promise.all(keys.filter(k => k.startsWith('trias-') && k !== VERSION).map(k => caches.delete(k))))
        .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
    if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
    e.respondWith(
        fetch(e.request, { cache: 'no-cache' })
            .then(res => {
                if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
                return res;
            })
            .catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
});
