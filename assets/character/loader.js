(() => {
  const root = document.documentElement;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const started = performance.now();
  const maxWait = 1850;
  let loader;
  let app;
  let minimumTimer;
  let fadeTimer;
  let finished = false;
  let fading = false;

  function release() {
    if (finished) return;
    finished = true;
    clearTimeout(deadline);
    clearTimeout(minimumTimer);
    clearTimeout(fadeTimer);
    root.classList.remove("is-v3-loading");
    loader?.remove();
    if (app) app.inert = false;
  }

  function fade() {
    if (finished || fading) return;
    fading = true;
    clearTimeout(deadline);
    loader?.classList.add("is-dismissing");
    fadeTimer = setTimeout(release, reducedMotion.matches ? 0 : 180);
  }

  async function prepare() {
    if (finished) return;
    loader = document.querySelector(".v3-loader");
    app = document.querySelector(".transition-wrapper");
    if (!loader || !app) {
      release();
      return;
    }
    app.inert = true;
    const images = [...loader.querySelectorAll("img")];
    const portrait = document.querySelector(".hero-portrait > image");
    if (portrait) {
      const image = new Image();
      image.src = portrait.getAttribute("href");
      images.push(image);
    }
    await Promise.allSettled([document.fonts.ready, ...images.map((image) => image.decode())]);
    if (finished || fading) return;
    minimumTimer = setTimeout(fade, Math.max(0, 610 - (performance.now() - started)));
  }

  root.classList.add("is-v3-loading");
  const deadline = setTimeout(fade, maxWait);
  document.addEventListener("DOMContentLoaded", prepare, { once: true });
  window.addEventListener("pagehide", release, { once: true });
})();
