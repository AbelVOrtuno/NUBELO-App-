// NUBELO APP · Service Worker · VORTEX WEB
// Solo cachea los archivos de la app (para abrirla sin conexión).
// NO intercepta las APIs del clima y no guarda ciudades ni pronósticos.
"use strict";

// Sube este número en cada publicación para que los usuarios reciban la versión nueva.
const VERSION = "nubelo-v4";
const ARCHIVOS = [
    "./",
    "index.html",
    "privacidad.html",
    "css/app.css",
    "js/app.js",
    "manifest.webmanifest",
    "icons/icon-192.png",
    "icons/icon-512.png",
    "icons/icon-maskable-512.png",
    "icons/favicon.svg"
];

self.addEventListener("install", (evento) => {
    evento.waitUntil(
        caches.open(VERSION).then((cache) => cache.addAll(ARCHIVOS)).then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", (evento) => {
    evento.waitUntil(
        caches.keys()
            .then((claves) => Promise.all(claves.filter((c) => c !== VERSION).map((c) => caches.delete(c))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", (evento) => {
    const peticion = evento.request;
    const url = new URL(peticion.url);

    // Solo archivos propios y GET. Las APIs externas (Open-Meteo) van directo a la red.
    if (peticion.method !== "GET" || url.origin !== self.location.origin) return;

    // Páginas: red primero (siempre la última versión); sin conexión, la copia guardada.
    if (peticion.mode === "navigate") {
        evento.respondWith(
            fetch(peticion)
                .then((respuesta) => {
                    if (respuesta.ok) {
                        const copia = respuesta.clone();
                        caches.open(VERSION).then((cache) => cache.put(peticion, copia));
                    }
                    return respuesta;
                })
                // Sin conexión: la misma página si está guardada; si no, la app principal
                .catch(() => caches.match(peticion, { ignoreSearch: true }).then((guardada) => guardada || caches.match("index.html")))
        );
        return;
    }

    // Estáticos: responde del caché y se actualiza en segundo plano.
    evento.respondWith(
        caches.match(peticion).then((guardado) => {
            const red = fetch(peticion)
                .then((respuesta) => {
                    if (respuesta.ok) {
                        const copia = respuesta.clone();
                        caches.open(VERSION).then((cache) => cache.put(peticion, copia));
                    }
                    return respuesta;
                })
                .catch(() => guardado);
            return guardado || red;
        })
    );
});

// Al tocar una notificación: enfoca Nubelo si está abierta o la abre
self.addEventListener("notificationclick", (evento) => {
    evento.notification.close();
    const destino = new URL(evento.notification.data?.url || "./", self.registration.scope).href;

    evento.waitUntil(
        self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((ventanas) => {
            for (const ventana of ventanas) {
                if (ventana.url.startsWith(self.registration.scope) && "focus" in ventana) {
                    return ventana.focus();
                }
            }
            return self.clients.openWindow(destino);
        })
    );
});
