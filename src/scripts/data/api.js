import CONFIG from "../config";
import { Auth } from "../utils/auth.js";

const ENDPOINTS = {
  STORIES: `${CONFIG.BASE_URL}/stories`,
  LOGIN: `${CONFIG.BASE_URL}/login`,
  REGISTER: `${CONFIG.BASE_URL}/register`,

  SUBSCRIBE: `${CONFIG.BASE_URL}/notifications/subscribe`,
  UNSUBSCRIBE: `${CONFIG.BASE_URL}/notifications/subscribe`,
};

export async function getData(page = 1, size = 10, location = 0) {
  const token = Auth.getToken();
  if (!token) return { error: true, message: "User belum login." };

  try {
    const response = await fetch(
      `${ENDPOINTS.STORIES}?page=${page}&size=${size}&location=${location}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const result = await response.json();
    console.log("HASIL API:", result);
    return result;
  } catch (err) {
    console.error("getData error:", err);
    return { error: true, message: "Terjadi kesalahan pada server kami" };
  }
}

export async function login(email, password) {
  try {
    const response = await fetch(ENDPOINTS.LOGIN, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Login gagal");
    return result;
  } catch (error) {
    return { error: true, message: error.message };
  }
}

export async function register(name, email, password) {
  try {
    const response = await fetch(ENDPOINTS.REGISTER, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Gagal register");
    return result;
  } catch (error) {
    return { error: true, message: error.message };
  }
}

export async function addStory({ description, photo, lat, lon }) {
  const token = Auth.getToken();
  if (!token) return { error: true, message: "Token tidak tersedia" };

  const formData = new FormData();
  formData.append("description", description);
  formData.append("photo", photo);
  if (lat) formData.append("lat", lat);
  if (lon) formData.append("lon", lon);

  try {
    const res = await fetch(ENDPOINTS.STORIES, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    const result = await res.json();
    if (!res.ok) throw new Error(result.message || "Gagal menambahkan story");
    return result;
  } catch (error) {
    console.warn("Offline, simpan ke pending:", error);

    await Database.putPendingStory({
      description,
      photo,
      lat,
      lon,
      date: Date.now(),
      token,
    });

    if ("serviceWorker" in navigator && "SyncManager" in window) {
      const reg = await navigator.serviceWorker.ready;
      await reg.sync.register("sync-pending-stories");
      console.log("[Sync] Background sync registered ✅");
    }

    return {
      offline: true,
      message: "Story disimpan offline dan akan dikirim saat online.",
    };
  }
}
export async function getStoryDetail(id) {
  const token = Auth.getToken();
  if (!token) return { error: true, message: "Token tidak tersedia" };

  try {
    const res = await fetch(`${ENDPOINTS.STORIES}/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return await res.json();
  } catch (err) {
    console.error("getStoryDetail error:", err);
    return { error: true, message: "Gagal mengambil detail story" };
  }
}

export async function subscribePushNotification({
  endpoint,
  keys: { p256dh, auth },
}) {
  const accessToken = Auth.getToken();
  if (!accessToken) throw new Error("Token tidak tersedia");

  const data = JSON.stringify({
    endpoint,
    keys: { p256dh, auth },
  });

  const fetchResponse = await fetch(ENDPOINTS.SUBSCRIBE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: data,
  });

  const json = await fetchResponse.json();
  return {
    ...json,
    ok: fetchResponse.ok,
  };
}

export async function unsubscribePushNotification({ endpoint }) {
  const accessToken = Auth.getToken();
  if (!accessToken) {
    console.error("Token tidak tersedia");
    throw new Error("Token tidak tersedia");
  }

  console.log("Menggunakan token:", accessToken);
  const data = JSON.stringify({ endpoint });

  try {
    const fetchResponse = await fetch(ENDPOINTS.UNSUBSCRIBE, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: data,
    });

    if (!fetchResponse.ok) {
      console.error("Gagal unsubscribe. Status:", fetchResponse.status);
      const errorResponse = await fetchResponse.json();
      console.error("Error response:", errorResponse);
      throw new Error("Gagal unsubscribe push notification");
    }

    const json = await fetchResponse.json();
    console.log("Unsubscribe berhasil:", json);
    return {
      ...json,
      ok: fetchResponse.ok,
    };
  } catch (error) {
    console.error("Terjadi kesalahan saat unsubscribe:", error);
    throw error;
  }
}
