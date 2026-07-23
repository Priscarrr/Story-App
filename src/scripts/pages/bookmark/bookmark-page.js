import Database from "../../utils/database";

export default class BookmarkPage {
  constructor() {
    this.container = null;
    this._handleClick = null;
  }

  async render() {
    return `
      <div class="container">
        <section class="bookmark-header">
          <h1>Bookmark Cerita</h1>
        </section>
        <section id="bookmark-container" class="stories-container" aria-live="polite">
          <p>Memuat bookmark...</p>
        </section>
      </div>
    `;
  }

  async afterRender() {
    this.container = document.querySelector("#bookmark-container");

    this._handleClick = (e) => {
      const article = e.target.closest(".story-item");
      if (!article) return;

      const id = article.dataset.id;

      if (e.target.classList.contains("btn-view-detail")) {
        window.location.hash = `#/stories/${id}`;
      }

      if (e.target.classList.contains("btn-remove-bookmark")) {
        Database.removeSavedStory(id).then(() => this._loadBookmarks());
      }
    };

    this.container.addEventListener("click", this._handleClick);

    window.addEventListener("BOOKMARK_ADDED", () => this._loadBookmarks());

    await this._loadBookmarks();
  }

  async _loadBookmarks() {
    const bookmarks = await Database.getAllSavedStories();

    if (!bookmarks.length) {
      this.container.innerHTML = "<p>Tidak ada bookmark.</p>";
      return;
    }

    this.container.innerHTML = bookmarks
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
                <button class="btn-view-detail">Lihat Detail</button>
                <button class="btn-remove-bookmark">Hapus Bookmark</button>
              </div>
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
  }
}
