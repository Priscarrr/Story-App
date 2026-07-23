export const Auth = {
  saveUser({ userId, name, token }) {
    if (!userId || !token) {
      console.warn("Auth.saveUser: data user tidak lengkap");
      return;
    }
    const user = { userId, name, token };
    localStorage.setItem("user", JSON.stringify(user));
  },

  getUser() {
    try {
      const data = localStorage.getItem("user");
      return data ? JSON.parse(data) : null;
    } catch (err) {
      console.error("Auth.getUser: gagal parse data user", err);
      return null;
    }
  },

  getToken() {
    const user = this.getUser();
    return user?.token || null;
  },

  getAccessToken() {
    return this.getToken();
  },

  isLoggedIn() {
    const user = this.getUser();
    return Boolean(user && user.token);
  },

  logout() {
    localStorage.removeItem("user");

    if (document.startViewTransition) {
      document.startViewTransition(() => {
        window.location.hash = "/login";
      });
    } else {
      window.location.hash = "/login";
    }
  },
};
