import HomePage from "../pages/home/home-page.js";
import LoginPage from "../pages/login/login-page.js";
import RegisterPage from "../pages/register/register-page.js";
import AddStoryPage from "../pages/add-story/add-story-page.js";
import StoryDetailPage from "../pages/stories/story-detail.js";
import BookmarkPage from "../pages/bookmark/bookmark-page.js";

const routes = {
  "/": new HomePage(),
  "/login": new LoginPage(),
  "/register": new RegisterPage(),
  "/add-story": new AddStoryPage(),
  "/stories/:id": new StoryDetailPage(),
  "/bookmark": new BookmarkPage(),
};

export default routes;
