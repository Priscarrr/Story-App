export default class BookmarkPresenter {
  #view;
  #model;

  constructor({ view, model }) {
    this.#view = view;
    this.#model = model;
  }

  async loadBookmarkedStories() {
    this.#view.showLoading();
    try {
      const stories = await this.#model.getAllSavedStories();
      this.#view.displayBookmarkedStories(stories);
    } catch (error) {
      console.error("Error loading bookmarks:", error);
      this.#view.showError("Gagal memuat cerita tersimpan.");
    }
  }

  async addStory(story) {
    try {
      await this.#model.putSavedStory(story);
      await this.loadBookmarkedStories();

      window.dispatchEvent(new Event("BOOKMARK_ADDED"));
    } catch (error) {
      console.error("Error adding story:", error);
      this.#view.showError("Gagal menambahkan cerita ke bookmark.");
    }
  }

  async removeStory(id) {
    try {
      await this.#model.removeSavedStory(id);
      await this.loadBookmarkedStories();

      window.dispatchEvent(new Event("BOOKMARK_REMOVED"));
    } catch (error) {
      console.error("Error removing story:", error);
      this.#view.showError("Gagal menghapus cerita.");
    }
  }

  async toggleBookmark(story) {
    try {
      const existing = await this.#model.getSavedStory(story.id);
      if (existing) {
        await this.removeStory(story.id);
      } else {
        await this.addStory(story);
      }
    } catch (error) {
      console.error("Error toggling bookmark:", error);
      this.#view.showError("Gagal mengubah status bookmark.");
    }
  }
}
