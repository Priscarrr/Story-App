import CONFIG from "../../config";
import L from "leaflet";
import Database from "../../utils/database";
import { convertBase64ToUint8Array } from "../../utils";
import { VAPID_PUBLIC_KEY } from "../../config";
import { subscribePushNotification } from "../../data/api";
import * as NotificationHelper from "../../utils/notification-helper";

export default class StoryDetailPresenter {
  constructor() {
    this.container = null;
    this.mapContainer = null;
    this.map = null;
    this.story = null;
  }

  async init() {
    this.container = document.querySelector("#story-detail-container");
    this.mapContainer = document.getElementById("story-map-container");

    const id = window.location.hash.split("/")[2];
    const user = JSON.parse(localStorage.getItem("user")) || {};
    const token = user.token || null;

    if (document.startViewTransition) {
      await document.startViewTransition(() =>
        this._loadStoryDetail(id, token)
      );
    } else {
      await this._loadStoryDetail(id, token);
    }
  }

  async notifyMe() {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration) {
        alert("Service worker belum aktif.");
        return;
      }

      const pushSubscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: convertBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });

      const { endpoint, keys } = pushSubscription.toJSON();
      const response = await subscribePushNotification({ endpoint, keys });

      if (response.ok) {
        alert("Berhasil berlangganan notifikasi!");
      } else {
        alert("Gagal berlangganan notifikasi.");
      }
    } catch (error) {
      console.error("notifyMe error:", error);
      alert("Terjadi kesalahan saat berlangganan notifikasi.");
    }
  }

  async _loadStoryDetail(id, token) {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const endpoint = `${CONFIG.BASE_URL}/stories/${id}`;
      const response = await fetch(endpoint, { headers });
      const data = await response.json();

      if (data.error) {
        this.container.innerHTML = `<p>${data.message}</p>`;
        return;
      }

      this.story = data.story;
      this._renderStory(this.story);
    } catch (error) {
      console.error(error);
      this.container.innerHTML = `<p>Terjadi kesalahan saat memuat data.</p>`;
    }
  }

  async toggleBookmark() {
    try {
      const existing = await Database.getSavedStory(this.story.id);
      if (existing) {
        await Database.removeSavedStory(this.story.id);
        alert("Bookmark dihapus!");
        window.dispatchEvent(new Event("BOOKMARK_REMOVED"));
      } else {
        await Database.putSavedStory(this.story);
        alert("Bookmark disimpan!");
        window.dispatchEvent(new Event("BOOKMARK_ADDED"));

        if (await NotificationHelper.isCurrentPushSubscriptionAvailable()) {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg) {
            reg.showNotification("Story ditambahkan ke bookmark", {
              body: `${this.story.name}: ${this.story.description}`,
              icon: this.story.photoUrl,
              badge: "/icons/badge.png",
              data: {
                storyId: this.story.id,
                type: "bookmark",
              },
              actions: [
                { action: "view", title: "Lihat Detail" },
                { action: "close", title: "Tutup" },
              ],
            });
          }
        }
      }
      this._updateBookmarkButton();
    } catch (error) {
      console.error(error);
      alert("Gagal mengubah bookmark.");
    }
  }
  _renderStory(story) {
    const isBookmarked = false;
    this.container.innerHTML = `
      <article class="story-card">
        <div class="story-card__left">
          <div class="story-card__image-container">
            <img src="${story.photoUrl}" alt="Foto cerita oleh ${story.name
      }" class="story-card__image"/>
          </div>
          <div class="story-card__content">
            <h2 class="story-card__title">${story.name}</h2>
            <p class="story-card__description">Deskripsi: ${story.description
      }</p>
            <small class="story-card__coords">
              Latitude: ${story.lat || "-"}, Longitude: ${story.lon || "-"}
            </small>
            <button id="btn-notify-me" class="btn-notify-me">Notify Me</button>
            <button id="btn-toggle-bookmark" class="btn-toggle-bookmark">
              ${isBookmarked ? "★ Hapus Bookmark" : "☆ Simpan Bookmark"}
            </button>
            ${story.lat && story.lon
        ? `<button id="btn-view-map" class="btn-view-map">Lihat di Map</button>`
        : ""
      }
          </div>
        </div>
      </article>
    `;

    document
      .getElementById("btn-notify-me")
      ?.addEventListener("click", () => this.notifyMe());
    document
      .getElementById("btn-toggle-bookmark")
      ?.addEventListener("click", () => this.toggleBookmark());

    if (story.lat && story.lon) this._setupMap(story);
  }

  _updateBookmarkButton() {
    const btn = document.getElementById("btn-toggle-bookmark");
    if (!btn) return;

    Database.getSavedStory(this.story.id).then((story) => {
      btn.textContent = story ? "★ Hapus Bookmark" : "☆ Simpan Bookmark";
    });
  }

  _setupMap(story) {
    const baseLayers = {
      OpenStreetMap: L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        { maxZoom: 19, attribution: "&copy; OpenStreetMap contributors" }
      ),
      Satelit: L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        { attribution: "Tiles © Esri" }
      ),
    };

    this.map = L.map("story-map-container", {
      center: [story.lat, story.lon],
      zoom: 13,
      layers: [baseLayers["OpenStreetMap"]],
      scrollWheelZoom: false,
    });
    L.control.layers(baseLayers).addTo(this.map);

    const btnMap = document.getElementById("btn-view-map");
    let storyMarker = null;

    if (btnMap) {
      btnMap.addEventListener("click", () => {
        this.mapContainer.style.display = "block";

        setTimeout(() => {
          this.map.invalidateSize();
          this.map.setView([story.lat, story.lon], 13);
        }, 150);

        this.mapContainer.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

        if (!storyMarker) {
          const icon = L.icon({
            iconUrl: story.photoUrl,
            iconSize: [50, 50],
            iconAnchor: [25, 50],
            popupAnchor: [0, -45],
            className: "story-map__icon",
          });

          storyMarker = L.marker([story.lat, story.lon], { icon }).addTo(
            this.map
          ).bindPopup(`
            <div style="text-align:center; max-width:220px;">
              <img src="${story.photoUrl}" alt="Foto cerita oleh ${story.name
            }" style="width:100%; border-radius:8px; margin-bottom:6px;" />
              <h4 style="margin:4px 0 6px;">${story.name}</h4>
              <p style="font-size:0.95rem; margin:0 0 6px;">${story.description
            }</p>
              <small>📍 ${story.lat.toFixed(6)}, ${story.lon.toFixed(6)}</small>
            </div>
          `);

          setTimeout(() => storyMarker.openPopup(), 350);
        }

        this._displayCoordinates(story);
        btnMap.style.display = "none";
      });
    }
  }

  _displayCoordinates(story) {
    const coordDisplayId = "story-coord-display";
    let coordDisplay = document.getElementById(coordDisplayId);
    if (!coordDisplay) {
      coordDisplay = document.createElement("p");
      coordDisplay.id = coordDisplayId;
      coordDisplay.style.margin = "10px 0";
      coordDisplay.style.fontWeight = "bold";
      this.mapContainer.prepend(coordDisplay);
    }
    coordDisplay.textContent = `📍 Latitude: ${story.lat.toFixed(
      6
    )}, Longitude: ${story.lon.toFixed(6)}`;
  }
}
