import "leaflet/dist/leaflet.css";
import AddStoryPresenter from "./add-story-presenter.js";

export default class AddStoryPage {
  async render() {
    return `
      <main class="add-story-container">
        <h1>Tambah Cerita Baru</h1>
        <form id="addStoryForm" class="add-story-form">
          <label for="description">Deskripsi Cerita</label>
          <textarea id="description" name="description" rows="4" placeholder="Ceritakan pengalamanmu..." required></textarea>

          <label for="photo">Foto Cerita</label>
          <input type="file" id="photo" name="photo" accept="image/*" aria-label="Upload foto cerita" />

          <div id="camera-container" class="new-form__camera__container">
            <video id="camera-video" class="new-form__camera__video" autoplay playsinline></video>
            <canvas id="camera-canvas" style="display:none;"></canvas>
            <div class="new-form__camera__tools">
              <select id="camera-select">
                <option value="front">Kamera Depan</option>
                <option value="back">Kamera Belakang</option>
              </select>
              <button type="button" id="camera-toggle-btn">📷 Buka Kamera</button>
            </div>
          </div>

          <label>Lokasi</label>
          <div id="map" class="map" style="height:300px;"></div>

          <div class="coord-inputs">
            <input type="text" id="lat" name="lat" placeholder="Latitude" readonly />
            <input type="text" id="lon" name="lon" placeholder="Longitude" readonly />
          </div>

          <button type="submit" class="submit-btn">Kirim Cerita</button>
          <p id="statusMessage" class="status-message"></p>
        </form>
      </main>
    `;
  }

  async afterRender() {
    const presenter = new AddStoryPresenter();
    await presenter.init();
  }
}
