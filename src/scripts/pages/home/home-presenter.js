import { getData } from "../../data/api";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

export default class HomePresenter {
  constructor({ container, mapContainer, provinceFilter, addStoryButton }) {
    this.container = container;
    this.mapContainer = mapContainer;
    this.provinceFilter = provinceFilter;
    this.addStoryButton = addStoryButton;
    this.map = null;
    this.markers = {};
    this.activeMarker = null;
    this.stories = [];

    this.provinces = {
      Aceh: {
        center: [4.6951, 96.7494],
        bounds: [
          [2.5, 94.9],
          [6.5, 98.5],
        ],
      },
      "Sumatera Utara": {
        center: [2.1154, 99.5451],
        bounds: [
          [0.5, 97.0],
          [3.7, 100.3],
        ],
      },
      "Sumatera Barat": {
        center: [-0.7399, 100.8],
        bounds: [
          [-2.0, 99.2],
          [0.8, 101.5],
        ],
      },
      Riau: {
        center: [0.5, 101.5],
        bounds: [
          [-1.5, 100.0],
          [2.5, 103.0],
        ],
      },
      Jambi: {
        center: [-1.6, 103.6],
        bounds: [
          [-2.6, 102.5],
          [-0.6, 104.5],
        ],
      },
      "Sumatera Selatan": {
        center: [-3.3194, 104.9146],
        bounds: [
          [-4.5, 103.0],
          [-2.0, 106.0],
        ],
      },
      Bengkulu: {
        center: [-3.8, 102.3],
        bounds: [
          [-5.0, 101.5],
          [-2.5, 103.3],
        ],
      },
      Lampung: {
        center: [-5.45, 105.27],
        bounds: [
          [-6.3, 104.5],
          [-4.5, 106.5],
        ],
      },
      "DKI Jakarta": {
        center: [-6.2088, 106.8456],
        bounds: [
          [-6.4, 106.6],
          [-6.0, 107.0],
        ],
      },
      "Jawa Barat": {
        center: [-6.9147, 107.6098],
        bounds: [
          [-7.9, 106.0],
          [-5.9, 108.9],
        ],
      },
      "Jawa Tengah": {
        center: [-7.15, 110.14],
        bounds: [
          [-7.8, 108.5],
          [-6.0, 111.9],
        ],
      },
      "DI Yogyakarta": {
        center: [-7.7956, 110.3695],
        bounds: [
          [-7.95, 110.2],
          [-7.5, 110.6],
        ],
      },
      "Jawa Timur": {
        center: [-7.2504, 112.7688],
        bounds: [
          [-8.5, 111.0],
          [-6.8, 114.4],
        ],
      },
      Bali: {
        center: [-8.4095, 115.1889],
        bounds: [
          [-8.9, 114.3],
          [-8.0, 115.7],
        ],
      },
      "Kalimantan Barat": {
        center: [0.0, 110.0],
        bounds: [
          [-1.5, 108.0],
          [2.0, 112.0],
        ],
      },
      "Kalimantan Tengah": {
        center: [-1.5, 113.0],
        bounds: [
          [-3.0, 111.0],
          [1.0, 115.0],
        ],
      },
      "Kalimantan Selatan": {
        center: [-3.0, 115.0],
        bounds: [
          [-4.0, 114.0],
          [-2.0, 116.0],
        ],
      },
      "Kalimantan Timur": {
        center: [-0.5, 117.1],
        bounds: [
          [-1.5, 115.0],
          [2.0, 118.5],
        ],
      },
      "Sulawesi Utara": {
        center: [1.452, 124.8422],
        bounds: [
          [0.5, 123.0],
          [2.2, 125.5],
        ],
      },
      "Sulawesi Selatan": {
        center: [-3.668, 119.974],
        bounds: [
          [-5.0, 118.0],
          [-2.0, 121.0],
        ],
      },
      Papua: {
        center: [-4.269, 138.08],
        bounds: [
          [-9.0, 136.0],
          [-1.0, 141.0],
        ],
      },
    };
  }

  async init() {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      window.location.hash = "/login";
      return;
    }

    this.#setupAddStoryButton();
    await this.#loadStories();
    this.#populateProvinceFilter();
    this.#setupFilter();
    this.#setupStoryInteractions();
  }

  #setupAddStoryButton() {
    this.addStoryButton.addEventListener("click", () => {
      const navigate = () => (window.location.hash = "/add-story");
      if (document.startViewTransition) document.startViewTransition(navigate);
      else navigate();
    });
  }

  async #loadStories() {
    try {
      const data = await getData(1, 10, 0);
      if (data.error) {
        this.container.innerHTML = `<p>Gagal memuat cerita: ${data.message}</p>`;
        return;
      }

      this.stories = this.#processStories(data.listStory);
      this.#initMap();
      this.#renderMarkers(this.stories);
      this.#renderStories(this.stories);
    } catch (err) {
      console.error(err);
      this.container.innerHTML = `<p>Terjadi kesalahan saat memuat cerita.</p>`;
    }
  }

  #processStories(list) {
    const getProvince = (lat, lon) => {
      if (!lat || !lon) return "Laut";
      for (const [prov, { bounds }] of Object.entries(this.provinces)) {
        const [[minLat, minLon], [maxLat, maxLon]] = bounds;
        if (lat >= minLat && lat <= maxLat && lon >= minLon && lon <= maxLon)
          return prov;
      }
      return "Laut";
    };

    return list.map((story) => ({
      ...story,
      province: getProvince(story.lat, story.lon),
    }));
  }

  #initMap() {
    const baseLayers = {
      OpenStreetMap: L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        { attribution: "&copy; OpenStreetMap contributors" }
      ),
      Satelit: L.tileLayer(
        "https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}",
        {
          maxZoom: 20,
          subdomains: ["mt0", "mt1", "mt2", "mt3"],
          attribution: "&copy; Google Maps",
        }
      ),
    };

    this.map = L.map(this.mapContainer, {
      center: [-2.5, 118],
      zoom: 5,
      layers: [baseLayers.OpenStreetMap],
    });
    L.control.layers(baseLayers).addTo(this.map);
  }

  #populateProvinceFilter() {
    const select = this.provinceFilter;
    select
      .querySelectorAll("option:not([value='all'])")
      .forEach((opt) => opt.remove());
    Object.keys(this.provinces).forEach((prov) => {
      const opt = document.createElement("option");
      opt.value = prov;
      opt.textContent = prov;
      select.appendChild(opt);
    });
  }

  #renderMarkers(stories) {
    Object.values(this.markers).forEach((m) => this.map.removeLayer(m));
    this.markers = {};

    stories.forEach((story) => {
      if (!story.lat || !story.lon) return;

      const icon = L.icon({
        iconUrl: story.photoUrl,
        iconSize: [50, 50],
        iconAnchor: [25, 50],
        popupAnchor: [0, -45],
      });
      const marker = L.marker([story.lat, story.lon], { icon }).addTo(this.map);
      marker.bindPopup(`
        <div style="text-align:center;">
          <img src="${story.photoUrl}" alt="Foto cerita oleh ${story.name
        }" style="width:150px;border-radius:8px;margin-bottom:5px;">
          <h3>${story.name}</h3>
          <p>${story.description}</p>
          <p>📍 ${story.lat?.toFixed(3)}, ${story.lon?.toFixed(3)}</p>
        </div>
      `);
      this.markers[story.id] = marker;
    });
  }

  #renderStories(stories) {
    const bookmarks = JSON.parse(localStorage.getItem("bookmarks") || "[]");

    this.container.innerHTML = stories
      .map((story) => {
        const date = new Date(story.createdAt).toLocaleDateString("id-ID", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });

        return `
        <article class="story-item" data-id="${story.id}">
          <img src="${story.photoUrl}" alt="Foto cerita oleh ${story.name
          }" class="story-image" loading="lazy"/>
          <div class="story-info">
            <h2 class="story-author">${story.name}</h2>
            <p class="story-desc">${story.description}</p>
            <div class="story-meta">
              <span class="story-date">${date}</span>
              <span class="story-coords">📍 ${story.lat?.toFixed(
            3
          )}, ${story.lon?.toFixed(3)}</span>
            </div>
            <div class="story-actions">
              <button class="btn-detail-story" data-id="${story.id
          }">Lihat Detail</button>
          </div>
        </article>
      `;
      })
      .join("");

    this.container
      .querySelectorAll(".story-item")
      .forEach((item, i) =>
        setTimeout(() => item.classList.add("show"), i * 100)
      );

    this.#setupStoryInteractions();
  }

  #setupStoryInteractions() {
    this.container.querySelectorAll(".story-item").forEach((item) => {
      const id = item.dataset.id;
      const marker = this.markers[id];

      item.addEventListener("click", (e) => {
        if (e.target.classList.contains("btn-detail-story")) return;
        if (marker) {
          if (this.activeMarker) this.activeMarker.setZIndexOffset(0);
          this.activeMarker = marker;
          this.activeMarker.setZIndexOffset(1000);
          this.map.setView(marker.getLatLng(), 10, { animate: true });
          this.mapContainer.scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    this.container.querySelectorAll(".btn-detail-story").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.closest(".story-item").dataset.id;
        const navigate = () => (window.location.hash = `/stories/${id}`);
        if (document.startViewTransition)
          document.startViewTransition(navigate);
        else navigate();
      });
    });
  }

  #setupFilter() {
    this.provinceFilter.addEventListener("change", () => {
      const value = this.provinceFilter.value;
      const filtered =
        value === "all"
          ? this.stories
          : this.stories.filter((s) => s.province === value);
      this.#renderMarkers(filtered);
      this.#renderStories(filtered);

      if (value !== "all" && this.provinces[value]) {
        const { center } = this.provinces[value];
        this.map.setView(center, 7, { animate: true });
      } else {
        this.map.setView([-2.5, 118], 5, { animate: true });
      }
    });
  }
}
