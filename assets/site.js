"use strict";

const languageLink = document.querySelector("[data-language]");
languageLink?.addEventListener("click", () => {
  if (!location.hash) return;
  const destination = new URL(languageLink.href);
  destination.hash = location.hash;
  languageLink.href = destination.href;
});

const lightbox = document.querySelector("#lightbox");
if (lightbox && typeof lightbox.showModal === "function") {
  const fullImage = lightbox.querySelector("#photo-full");
  const caption = lightbox.querySelector("#photo-caption");
  const closeButton = lightbox.querySelector("[data-lightbox-close]");
  const arrows = [...lightbox.querySelectorAll("[data-photo-step]")];
  const images = [...document.querySelectorAll("[data-gallery]")];
  let collection = [];
  let activeImage = 0;
  let trigger;

  function displayImage(index) {
    activeImage = (index + collection.length) % collection.length;
    const source = collection[activeImage];
    fullImage.src = source.href;
    fullImage.alt = source.dataset.caption;
    caption.textContent = source.dataset.caption;
    for (const button of arrows) button.hidden = collection.length <= 1;
  }

  for (const image of images) {
    image.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      trigger = image;
      collection = images.filter(candidate => candidate.dataset.gallery === image.dataset.gallery);
      displayImage(collection.indexOf(image));
      lightbox.showModal();
      closeButton.focus();
    });
  }

  closeButton.addEventListener("click", () => lightbox.close());
  for (const button of arrows) {
    button.addEventListener("click", () => displayImage(activeImage + Number(button.dataset.photoStep)));
  }
  lightbox.addEventListener("keydown", event => {
    if (collection.length <= 1) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      const readingOrder = document.documentElement.dir === "rtl" ? -1 : 1;
      displayImage(activeImage + (event.key === "ArrowRight" ? readingOrder : -readingOrder));
    }
  });
  lightbox.addEventListener("click", event => {
    if (event.target !== lightbox) return;
    const bounds = lightbox.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) lightbox.close();
  });
  lightbox.addEventListener("close", () => {
    fullImage.removeAttribute("src");
    trigger?.focus();
  });
}

const player = document.querySelector("[data-player]");
if (player) {
  const launch = player.querySelector("[data-launch]");
  const display = player.querySelector("[data-game-stage]");
  const start = player.querySelector("[data-start]");
  const fullscreen = document.querySelector("[data-fullscreen]");
  const status = document.querySelector("[data-game-status]");

  start.addEventListener("click", () => {
    const frame = document.createElement("iframe");
    frame.src = start.dataset.url;
    frame.title = start.dataset.title;
    frame.allow = "fullscreen; gamepad; autoplay";
    frame.allowFullscreen = true;
    frame.addEventListener("load", () => {
      status.textContent = status.dataset.loaded;
      frame.focus();
    }, { once: true });
    status.textContent = status.dataset.loading;
    launch.hidden = true;
    display.append(frame);
    fullscreen.hidden = !document.fullscreenEnabled;
  }, { once: true });

  fullscreen.addEventListener("click", async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await player.requestFullscreen();
    display.querySelector("iframe")?.focus();
  });
}
