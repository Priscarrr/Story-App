import L from "leaflet";
import Camera from "../../utils/camera.js";
import { showToast } from "../../utils/toast.js";
import { Auth } from "../../utils/auth.js";
import { addStory } from "../../data/api.js";
import Database from "../../utils/database.js";

export default class AddStoryPresenter {
  #camera;
  #isCameraOpen = false;

  async init() {
    this.#initMap();
    await this.#setupCameraButtons();
    this.#setupFormSubmit();
  }

  #setupCamera() {
    if (this.#camera) return;

    const video = document.getElementById("camera-video");
    const canvas = document.getElementById("camera-canvas");
    const select = document.getElementById("camera-select");

    this.#camera = new Camera({ video, canvas, cameraSelect: select });

    select.addEventListener("change", async (event) => {
      const isFront = event.target.value === "front";
      this.#camera.stop();
      await this.#camera.launch(isFront);
    });
  }

  async #setupCameraButtons() {
    const btnToggle = document.getElementById("camera-toggle-btn");
    const photoInput = document.getElementById("photo");

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.id = "camera-cancel-btn";
    cancelBtn.textContent = "❌ Batal Kamera";
    cancelBtn.style.display = "none";
    btnToggle.insertAdjacentElement("afterend", cancelBtn);

    btnToggle.addEventListener("click", async () => {
      this.#setupCamera();

      if (!this.#isCameraOpen) {
        try {
          await this.#camera.launch();
          this.#isCameraOpen = true;
          btnToggle.textContent = "📸 Ambil Foto";
          cancelBtn.style.display = "inline-block";
        } catch (err) {
          alert("Gagal mengakses kamera");
          console.error(err);
        }
      } else {
        const dataUrl = await this.#camera.takePicture();
        if (dataUrl) {
          const blob = await fetch(dataUrl).then((res) => res.blob());
          const file = new File([blob], "camera_photo.jpg", {
            type: "image/jpeg",
          });
          const dt = new DataTransfer();
          dt.items.add(file);
          photoInput.files = dt.files;
        }

        this.#camera.stop();
        this.#isCameraOpen = false;
        btnToggle.textContent = "📷 Buka Kamera";
        cancelBtn.style.display = "none";
      }
    });

    cancelBtn.addEventListener("click", () => {
      if (this.#camera && this.#isCameraOpen) {
        this.#camera.stop();
        this.#isCameraOpen = false;
        btnToggle.textContent = "📷 Buka Kamera";
        cancelBtn.style.display = "none";
        showToast("Kamera dimatikan", { bgColor: "orange" });
      }
    });

    window.addEventListener("hashchange", () => {
      if (this.#camera && this.#isCameraOpen) {
        this.#camera.stop();
        this.#isCameraOpen = false;
        cancelBtn.style.display = "none";
      }
    });
  }

  #initMap() {
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: new URL(
        "leaflet/dist/images/marker-icon-2x.png",
        import.meta.url
      ).href,
      iconUrl: new URL("leaflet/dist/images/marker-icon.png", import.meta.url)
        .href,
      shadowUrl: null,
    });

    const map = L.map("map").setView([-6.2, 106.816666], 11);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap",
    }).addTo(map);

    const marker = L.marker([-6.2, 106.816666], { draggable: true }).addTo(map);
    const latInput = document.getElementById("lat");
    const lonInput = document.getElementById("lon");

    const updateInputs = (latlng) => {
      latInput.value = latlng.lat.toFixed(6);
      lonInput.value = latlng.lng.toFixed(6);
    };

    updateInputs(marker.getLatLng());
    marker.on("dragend", () => updateInputs(marker.getLatLng()));
    map.on("click", (e) => {
      marker.setLatLng(e.latlng);
      updateInputs(e.latlng);
    });

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        map.setView([lat, lon], 14);
        marker.setLatLng([lat, lon]);
        updateInputs({ lat, lng: lon });
      });
    }
  }

  #setupFormSubmit() {
    const form = document.getElementById("addStoryForm");
    const statusMessage = document.getElementById("statusMessage");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const description = form.description.value.trim();
      const photoFiles = document.getElementById("photo").files;

      if (!description) {
        statusMessage.textContent = "Deskripsi cerita tidak boleh kosong.";
        statusMessage.style.color = "orange";
        return;
      }

      if (!photoFiles || photoFiles.length === 0) {
        statusMessage.textContent = "Silakan pilih atau ambil foto cerita.";
        statusMessage.style.color = "orange";
        return;
      }

      const user = JSON.parse(localStorage.getItem("user")) || {};
      if (!user.token) {
        showToast("Anda belum login.", { bgColor: "orange" });
        return;
      }

      try {

        const result = await addStory({
          description,
          photo: photoFiles[0],
          lat: form.lat.value,
          lon: form.lon.value,
        });

        if (result.error) {
          showToast("Gagal: " + result.message, { bgColor: "red" });
        } else {
          showToast("Cerita berhasil dikirim!", { bgColor: "green" });

          if ("serviceWorker" in navigator) {
            const registration =
              await navigator.serviceWorker.getRegistration();
            if (registration?.active) {
              registration.active.postMessage({
                type: "NEW_STORY",
                story: {
                  id: result.id,
                  description,
                  name: user.name,
                  photoUrl: result.photoUrl,
                },
              });
            }
          }

          setTimeout(() => {
            window.location.hash = "/";
          }, 1500);
        }
      } catch (err) {
        console.warn("Gagal kirim online, simpan ke pending stories:", err);

        const pendingStory = {
          id: Date.now(),
          description,
          photo: photoFiles[0],
          lat: form.lat.value,
          lon: form.lon.value,
          token: user.token,
        };

        await Database.putPendingStory(pendingStory);
        showToast("Tidak ada koneksi. Cerita disimpan offline.", {
          bgColor: "orange",
        });

        if ("serviceWorker" in navigator && "SyncManager" in window) {
          const registration = await navigator.serviceWorker.ready;
          await registration.sync.register("sync-pending-stories");
          console.log("✅ Background sync terdaftar: sync-pending-stories");
        } else {
          console.warn("⚠️ Browser tidak mendukung Background Sync.");
        }
      }
    });
  }
}
