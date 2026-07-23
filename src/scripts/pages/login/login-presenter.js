import { login } from "../../data/api";
import { showToast } from "../../utils/toast.js";
import { Auth } from "../../utils/auth.js";

export default class LoginPresenter {
  constructor() {
    this.form = null;
    this.message = null;
    this.btn = null;
    this.originalText = "";
  }

  init() {
    this.form = document.querySelector("#login-form");
    this.message = document.querySelector("#login-message");
    this.btn = this.form.querySelector(".btn-login");
    this.originalText = this.btn.textContent;

    this.form.addEventListener("submit", (e) => this._handleSubmit(e));
  }

  async _handleSubmit(event) {
    event.preventDefault();
    this.message.textContent = "";

    const email = this.form.email.value.trim();
    const password = this.form.password.value.trim();

    this.btn.disabled = true;
    this.btn.textContent = "Sedang masuk...";

    try {
      const result = await login(email, password);

      if (result.error) {
        this._showError(result.message);
        return;
      }

      if (!result.loginResult?.token) {
        this._showError("Respons server tidak valid.");
        return;
      }

      const { userId, name, token } = result.loginResult;
      Auth.saveUser({ userId, name, token });

      showToast(`Berhasil login sebagai ${name}`, {
        bgColor: "green",
        duration: 2000,
      });

      this.btn.textContent = "Berhasil login";

      setTimeout(() => {
        window.location.hash = "/";
      }, 400);
    } catch (err) {
      console.error("Login error:", err);
      this._showError("Terjadi kesalahan jaringan", "orange");
    } finally {
      if (!Auth.isLoggedIn()) {
        this.btn.disabled = false;
        this.btn.textContent = this.originalText;
      }
    }
  }

  _showError(message, color = "red") {
    this.message.textContent = "Login gagal: " + message;
    this.message.style.color = color;
    this.btn.disabled = false;
    this.btn.textContent = this.originalText;
  }
}
