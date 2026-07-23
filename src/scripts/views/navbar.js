export default function updateNavbar() {
  const navList = document.querySelector("#nav-list");
  if (!navList) return;

  const userData = JSON.parse(localStorage.getItem("user"));
  const isLoginPage = window.location.hash === "#/login";

  navList.replaceChildren();

  const renderLoggedOut = () => {
    if (!isLoginPage) {
      navList.innerHTML = `
        <li id="push-notification-tools"></li>
        <li><a href="#/login">Login</a></li>
        <li><a href="#/register">Daftar</a></li>
      `;
    } else {
      navList.innerHTML = `
        <li><a href="#/login">Login</a></li>
        <li><a href="#/register">Daftar</a></li>
      `;
    }
  };

  const renderLoggedIn = () => {
    navList.innerHTML = `
      <li><a href="#/">Beranda</a></li>
      <li><a href="#/bookmarks" id="bookmarkNavBtn">🔖 Bookmark</a></li>
      ${isLoginPage ? "" : '<li id="push-notification-tools"></li>'
      }  <!-- Menyembunyikan tombol subscribe jika di halaman login -->
      <li><span class="user-name">👤 ${userData.name}</span></li>
      <li><a href="#" id="logoutBtn">Logout</a></li>
    `;

    const logoutBtn = navList.querySelector("#logoutBtn");
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("user");

      const goToLogin = () => {
        window.location.hash = "/login";
      };

      if (document.startViewTransition) {
        document.startViewTransition(goToLogin);
      } else {
        goToLogin();
      }

      setTimeout(updateNavbar, 300);
    });

    const bookmarkNavBtn = navList.querySelector("#bookmarkNavBtn");
    bookmarkNavBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.location.hash = "/bookmark";
    });
  };

  if (userData && userData.token) {
    renderLoggedIn();
  } else {
    renderLoggedOut();
  }
}
