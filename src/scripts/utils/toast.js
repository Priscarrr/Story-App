let loadingDiv = null;

export function showToast(message, options = {}) {
  const { duration = 1500, bgColor = "#4caf50", textColor = "white" } = options;

  const msgDiv = document.createElement("div");
  msgDiv.textContent = message;
  msgDiv.style.position = "fixed";
  msgDiv.style.top = "20px";
  msgDiv.style.left = "50%";
  msgDiv.style.transform = "translateX(-50%)";
  msgDiv.style.backgroundColor = bgColor;
  msgDiv.style.color = textColor;
  msgDiv.style.padding = "10px 20px";
  msgDiv.style.borderRadius = "8px";
  msgDiv.style.boxShadow = "0 4px 8px rgba(0,0,0,0.2)";
  msgDiv.style.zIndex = "9999";
  msgDiv.style.fontSize = "16px";
  msgDiv.style.fontFamily = "sans-serif";
  document.body.appendChild(msgDiv);

  setTimeout(() => msgDiv.remove(), duration);
}

export function showLoadingToast(message = "Memuat...") {
  if (loadingDiv) loadingDiv.remove();

  loadingDiv = document.createElement("div");
  loadingDiv.textContent = message;
  loadingDiv.style.position = "fixed";
  loadingDiv.style.top = "20px";
  loadingDiv.style.left = "50%";
  loadingDiv.style.transform = "translateX(-50%)";
  loadingDiv.style.backgroundColor = "#555";
  loadingDiv.style.color = "white";
  loadingDiv.style.padding = "10px 20px";
  loadingDiv.style.borderRadius = "8px";
  loadingDiv.style.boxShadow = "0 4px 8px rgba(0,0,0,0.2)";
  loadingDiv.style.zIndex = "9999";
  loadingDiv.style.fontSize = "16px";
  loadingDiv.style.fontFamily = "sans-serif";
  document.body.appendChild(loadingDiv);
}

export function hideLoadingToast() {
  if (loadingDiv) {
    loadingDiv.remove();
    loadingDiv = null;
  }
}
