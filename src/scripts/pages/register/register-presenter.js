import { register } from "../../data/api";
import { showToast } from "../../utils/toast.js";
import { navigateTo } from "../../utils/navigate.js";

export default class RegisterPresenter {
  constructor() {
    this.form = null;
    this.message = null;
    this.btn = null;
    this.originalText = "";
  }

  init() {
    this.form = document.querySelector("#register-form");
    this.message = document.querySelector("#register-message");
    this.btn = this.form.querySelector("#registerBtn");
    this.originalText = this.btn.textContent;

    this.form.addEventListener("submit", (e) => this._handleSubmit(e));
  }

  async _handleSubmit(e) {
    e.preventDefault();
    this.message.textContent = "";

    const name = this.form.name.value.trim();
    const email = this.form.email.value.trim();
    const password = this.form.password.value.trim();

    if (name.length < 4) return this._showError("Nama minimal 4 karakter.");
    if (!/^\S+@\S+\.\S+$/.test(email))
      return this._showError("Email tidak valid.");
    if (password.length < 8)
      return this._showError("Password minimal 8 karakter.");

    this.btn.disabled = true;
    this.btn.textContent = "Sedang mendaftar...";

    try {
      const result = await register(name, email, password);

      if (result.error) {
        this._showError("Gagal daftar: " + result.message);
        return;
      }

      showToast("Berhasil daftar! Silakan login.", {
        bgColor: "green",
        duration: 2500,
      });

      this.btn.textContent = "Berhasil daftar";

      setTimeout(() => {
        navigateTo("/login", { transition: false });
      }, 600);
    } catch (err) {
      console.error("Register error:", err);
      this._showError("Terjadi kesalahan jaringan.", "orange");
    } finally {
      this.btn.disabled = false;
      this.btn.textContent = this.originalText;
    }
  }

  _showError(text, color = "red") {
    this.message.textContent = text;
    this.message.style.color = color;
    this.btn.disabled = false;
    this.btn.textContent = this.originalText;
  }
}
