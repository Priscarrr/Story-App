import { precacheAndRoute } from "workbox-precaching";
import { registerRoute } from "workbox-routing";
import { NetworkFirst, CacheFirst } from "workbox-strategies";
import { CacheableResponsePlugin } from "workbox-cacheable-response";
import Database from "./utils/database.js";
import { Auth } from "./utils/auth.js";

const ENDPOINTS = {
  STORIES: "https://story-api.dicoding.dev/v1/stories",
};

precacheAndRoute(self.__WB_MANIFEST);

registerRoute(
  ({ url }) =>
    url.origin === "https://fonts.googleapis.com" ||
    url.origin === "https://fonts.gstatic.com",
  new CacheFirst({ cacheName: "google-fonts" })
);

registerRoute(
  ({ url }) =>
    url.origin.includes("cdnjs.cloudflare.com") ||
    url.origin.includes("fontawesome"),
  new CacheFirst({ cacheName: "fontawesome" })
);

registerRoute(
  ({ url }) =>
    url.origin.includes("story-api.dicoding.dev") &&
    url.pathname.startsWith("/images/stories"),
  new CacheFirst({
    cacheName: "api-images-cache",
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })],
  })
);

registerRoute(
  ({ url }) =>
    url.origin.includes("story-api.dicoding.dev") &&
    url.pathname.startsWith("/v1/stories"),
  new NetworkFirst({
    cacheName: "api-stories-cache",
    networkTimeoutSeconds: 5,
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })],
  })
);


registerRoute(
  ({ url }) =>
    url.origin === "https://{s}.tile.openstreetmap.org" ||
    url.origin.includes("tile.openstreetmap.org"),
  new CacheFirst({
    cacheName: "osm-tiles-cache",
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })],
  })
);
self.addEventListener("install", (event) => self.skipWaiting());
self.addEventListener("activate", (event) => clients.claim());

self.addEventListener("message", (event) => {
  if (event.data?.type === "BOOKMARK_ADDED") {
    const story = event.data.story;
    const options = {
      body: story.description,
      icon: story.photoUrl,
      badge: "/icons/badge.png",
      data: { url: `/stories/${story.id}` },
      actions: [
        { action: "view", title: "Lihat Detail" },
        { action: "close", title: "Tutup" },
      ],
    };
    self.registration.showNotification(story.name, options);
  }
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data?.json() || {};
  } catch (err) {
    console.error("Push event error:", err);
  }

  const title = data.title || "Story baru tersedia!";
  const options = {
    body: data.options?.body || "",
    icon: data.options?.icon || "/icons/icon-192.png",
    badge: "/icons/badge.png",
    data: {
      url: data.options?.storyId ? `/stories/${data.options.storyId}` : "/",
      type: data.options?.type || "story",
    },
    actions:
      data.options?.type === "bookmark"
        ? [
          { action: "view", title: "Lihat Detail" },
          { action: "close", title: "Tutup" },
        ]
        : [],
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const storyId = event.notification.data?.storyId;
  const url = storyId ? `/#/stories/${storyId}` : "/";

  if (event.action === "view") {
    event.waitUntil(
      clients
        .matchAll({ type: "window", includeUncontrolled: true })
        .then((clientsArr) => {
          for (const client of clientsArr) {
            if ("focus" in client) {
              client.navigate(url);
              return client.focus();
            }
          }
          if (clients.openWindow) return clients.openWindow(url);
        })
    );
  }
});

self.addEventListener("sync", (event) => {
  if (event.tag === "sync-pending-stories") {
    event.waitUntil(syncPendingStories());
  }
});

async function syncPendingStories() {
  try {
    const pendingStories = await Database.getAllPendingStories();
    if (!pendingStories || pendingStories.length === 0) {
      console.log("Tidak ada pending story untuk disinkronkan.");
      return;
    }

    for (const story of pendingStories) {
      try {
        const token = story.token || (await Auth.getToken());
        if (!token) {
          console.warn("Token tidak ditemukan, skip story:", story.id);
          continue;
        }

        const formData = new FormData();
        formData.append("description", story.description);
        if (story.photo) formData.append("photo", story.photo);
        if (story.lat) formData.append("lat", story.lat);
        if (story.lon) formData.append("lon", story.lon);

        const response = await fetch(ENDPOINTS.STORIES, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });

        const result = await response.json();
        if (response.ok && !result.error) {
          await Database.removePendingStory(story.id);
          console.log(`✅ Story "${story.id}" berhasil disinkronkan.`);
        } else {
          console.error(`❌ Gagal upload story ${story.id}:`, result.message);
        }
      } catch (err) {
        console.error(`Gagal sync story ${story.id}:`, err);
      }
    }
  } catch (err) {
    console.error("Gagal melakukan syncPendingStories:", err);
  }
}
