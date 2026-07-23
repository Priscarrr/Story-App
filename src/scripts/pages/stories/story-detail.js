import StoryDetailPresenter from "./story-detail-presenter";
import "leaflet/dist/leaflet.css";

export default class StoryDetail {
  constructor() {
    this.presenter = null;
  }

  async render() {
    return `
      <section class="story-detail container">
        <div id="story-detail-container" class="story-detail__wrapper">
          <p>Memuat detail cerita...</p>
        </div>

        <div id="story-map-container" style="height: 400px; width: 100%; display:none;"></div>
      </section>
    `;
  }

  async afterRender() {
    this.presenter = new StoryDetailPresenter();
    await this.presenter.init();

    const notifyBtn = document.getElementById("btn-notify-me");
    if (notifyBtn) {
      notifyBtn.addEventListener("click", () => {
        this.presenter.notifyMe(this.presenter.storyId);
      });
    }
  }
}
