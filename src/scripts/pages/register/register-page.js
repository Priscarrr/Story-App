import RegisterPresenter from "./register-presenter";

export default class RegisterPage {
  constructor() {
    this.presenter = null;
  }

  async render() {
    return `
      <section class="register-container" aria-labelledby="register-title">
        <h1 id="register-title">Daftar Akun Baru</h1>
        <form id="register-form" class="register-form" novalidate aria-describedby="register-message">
          <div class="form-group">
            <label for="name">Nama Lengkap</label>
            <input type="text" id="name" name="name" placeholder="Masukkan nama lengkap" required autocomplete="name" aria-required="true"/>
          </div>

          <div class="form-group">
            <label for="email">Email</label>
            <input type="email" id="email" name="email" placeholder="Masukkan email aktif" required autocomplete="email" aria-required="true"/>
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" name="password" placeholder="Minimal 8 karakter" required minlength="8" autocomplete="new-password" aria-required="true"/>
          </div>

          <button type="submit" id="registerBtn" class="btn-register">Daftar</button>
          <p id="register-message" role="status" aria-live="polite"></p>
          <p class="redirect-text">Sudah punya akun? <a href="#/login" class="login-link">Masuk di sini</a></p>
        </form>
      </section>
    `;
  }

  async afterRender() {
    this.presenter = new RegisterPresenter();
    this.presenter.init();
  }
}
