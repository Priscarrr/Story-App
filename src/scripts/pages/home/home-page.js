import HomePresenter from "./home-presenter";

export default class HomePage {
  async render() {
    return `
      <div class="container">
        <section class="home-header">
          <h1>Daftar Cerita</h1>
          <button id="addStoryBtn" class="btn-add-story">+ Tambah Cerita Baru</button>
        </section>

        <section class="story-filter">
          <label for="provinceFilter">Filter Provinsi:</label>
          <select id="provinceFilter">
            <option value="all">Semua Provinsi</option>
            <option value="DKI Jakarta">DKI Jakarta</option>
            <option value="Jawa Barat">Jawa Barat</option>
            <option value="Jawa Tengah">Jawa Tengah</option>
            <option value="DI Yogyakarta">DI Yogyakarta</option>
            <option value="Jawa Timur">Jawa Timur</option>
            <option value="Bali">Bali</option>
            <option value="Sulawesi Utara">Sulawesi Utara</option>
            <option value="Kalimantan Timur">Kalimantan Timur</option>
            <option value="Papua">Papua</option>
          </select>
        </section>

        <section id="map" class="story-map" tabindex="0"></section>
        <section id="stories-container" class="stories-container" aria-live="polite">
          <p>Memuat cerita...</p>
        </section>
      </div>
    `;
  }

  async afterRender() {

    this.presenter = new HomePresenter({
      container: document.querySelector("#stories-container"),
      mapContainer: document.querySelector("#map"),
      provinceFilter: document.querySelector("#provinceFilter"),
      addStoryButton: document.querySelector("#addStoryBtn"),
    });

    await this.presenter.init();
  }
}
