import LoginPresenter from "./login-presenter";

export default class LoginPage {
  constructor() {
    this.presenter = null;
  }

  async render() {
    return `
      <section class="login-container" aria-labelledby="login-title">
        <h1 id="login-title">Masuk ke Aplikasi</h1>
        <form id="login-form" class="login-form" novalidate aria-describedby="login-message">
          <div class="form-group">
            <label for="email">Email</label>
            <input type="email" id="email" name="email" placeholder="Masukkan email" required autocomplete="email" aria-required="true"/>
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" name="password" placeholder="Masukkan password" required minlength="8" autocomplete="current-password" aria-required="true"/>
          </div>

          <button type="submit" id="loginBtn" class="btn-login" aria-label="Masuk ke aplikasi">Masuk</button>
          <p id="login-message" role="status" aria-live="polite"></p>
        </form>

        <p class="register-redirect">
          Belum punya akun? 
          <a href="#/register" aria-label="Daftar akun baru">Daftar di sini</a>
        </p>
      </section>
    `;
  }

  async afterRender() {
    this.presenter = new LoginPresenter();
    this.presenter.init();
  }
}
