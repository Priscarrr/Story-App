export default class Camera {
  #width = 320;
  #height = 0;

  #videoElement = null;
  #canvasElement = null;

  #cheeseButtonElement = null;
  #cheeseButtonHandler = null;

  #currentStream = null;
  #streaming = false;

  static isMediaDevicesAvailable() {
    return (
      "mediaDevices" in navigator && "getUserMedia" in navigator.mediaDevices
    );
  }

  static addNewStream(stream) {
    if (!Array.isArray(window.currentStreams)) {
      window.currentStreams = [stream];
      return;
    }
    window.currentStreams = [...window.currentStreams, stream];
  }

  static stopAllStreams() {
    if (!Array.isArray(window.currentStreams)) {
      window.currentStreams = [];
      return;
    }
    const activeStreams = window.currentStreams.filter(
      (stream) => stream.active
    );
    activeStreams.forEach((stream) => {
      stream.getTracks().forEach((track) => track.stop());
    });
  }

  constructor({ video, canvas, options = {} }) {
    this.#videoElement = video;
    this.#canvasElement = canvas;

    if (Object.hasOwn(options, "width")) this.#width = options.width;
    if (Object.hasOwn(options, "height")) this.#height = options.height;

    this._initialListener();
  }

  _initialListener() {
    this.#videoElement.addEventListener("canplay", () => {
      if (this.#streaming) return;

      this.#height =
        this.#videoElement.videoHeight /
        (this.#videoElement.videoWidth / this.#width);

      this.#canvasElement.setAttribute("width", this.#width);
      this.#canvasElement.setAttribute("height", this.#height);

      this.#streaming = true;
    });
  }

  async launch(frontCamera = true) {
    if (!Camera.isMediaDevicesAvailable()) {
      alert(
        "Browser Anda tidak mendukung kamera atau harus diakses melalui HTTPS."
      );
      return;
    }

    try {
      this.#currentStream = await this._getCameraStream(frontCamera);

      if (!this.#currentStream) return;

      this.#videoElement.srcObject = this.#currentStream;
      this.#videoElement.play();

      Camera.addNewStream(this.#currentStream);
      this._clearCanvas();
    } catch (err) {
      console.error("Gagal membuka kamera:", err);
      alert("Gagal mengakses kamera. Periksa izin atau browser Anda.");
    }
  }

  stop() {
    if (this.#videoElement) {
      this.#videoElement.pause();
      this.#videoElement.removeAttribute("src");
      this.#videoElement.load();
      this.#streaming = false;
    }
    Camera.stopAllStreams();
  }

  async _getCameraStream(isFrontCamera = true) {
    try {
      return await navigator.mediaDevices.getUserMedia({
        video: { facingMode: isFrontCamera ? "user" : "environment" },
      });
    } catch (error) {
      console.error("Error akses kamera:", error);
      window.alert(error.message);
      return null;
    }
  }

  _clearCanvas() {
    const context = this.#canvasElement.getContext("2d");
    context.fillStyle = "#AAA";
    context.fillRect(
      0,
      0,
      this.#canvasElement.width,
      this.#canvasElement.height
    );
  }

  async takePicture() {
    if (!(this.#width && this.#height)) return null;

    const context = this.#canvasElement.getContext("2d");
    this.#canvasElement.width = this.#width;
    this.#canvasElement.height = this.#height;
    context.drawImage(this.#videoElement, 0, 0, this.#width, this.#height);

    return this.#canvasElement.toDataURL("image/png");
  }

  addCheeseButtonListener(selector, callback) {
    this.#cheeseButtonElement = document.querySelector(selector);
    this.#cheeseButtonHandler = callback;

    this.#cheeseButtonElement.addEventListener(
      "click",
      this.#cheeseButtonHandler
    );
  }
}
