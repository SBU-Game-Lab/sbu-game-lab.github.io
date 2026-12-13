import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { channels, copy, games, events, competitions } from "./content.mjs";

function renderSite() {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const canonical = "https://sbu-game-lab.github.io/";
  const e = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
  const hasDemo = id => existsSync(join(root, "runtime", id, "index.html"));
  const homePath = lang => lang === "en" ? "en/" : "";
  const playPath = (lang, id) => `${homePath(lang)}play/${id}/`;
  const opposite = lang => lang === "fa" ? "en" : "fa";
  const fa = lang => lang === "fa";

  function img(base, file, alt, attrs = "") {
    return `<img src="${base}assets/images/${file}" alt="${e(alt)}"${attrs ? ` ${attrs}` : ""}>`;
  }

  function logo(base, name) {
    return `<span class="brand-mark" aria-hidden="true">${img(base, "logo.png", "", 'width="46" height="46"')}</span><span>${e(name)}</span>`;
  }

  function header(lang, base, slug = "") {
    const t = copy[lang], other = opposite(lang);
    const home = base + (homePath(lang) || "./");
    const alt = base + (slug ? playPath(other, slug) : (homePath(other) || "./"));
    const nav = t.nav.map(([id, name]) => `<a href="${slug ? home : ""}#${id}">${e(name)}</a>`).join("");
    return `<a class="skip" href="#content">${e(t.skip)}</a>
<header class="site-header">
  <div class="shell header-inner">
    <a class="brand" href="${home}" aria-label="${e(t.brand)}">${logo(base, t.brand)}</a>
    ${slug ? "" : `<nav class="site-nav" aria-label="${fa(lang) ? "بخش‌های سایت" : "Site sections"}">${nav}</nav>`}
    <a class="language" data-language href="${alt}" hreflang="${other}" lang="${other}" dir="${fa(other) ? "rtl" : "ltr"}">${e(t.switch)}</a>
  </div>
</header>`;
  }

  function footer(lang, base) {
    const t = copy[lang], home = base + (homePath(lang) || "./");
    return `<footer class="site-footer">
  <div class="shell footer-inner">
    <div><a class="brand" href="${home}">${logo(base, t.brand)}</a><p>${e(t.footer)}</p></div>
    <div class="footer-links">
      <a href="${channels.telegram}" target="_blank" rel="noopener">${e(t.telegram)}</a>
      <a href="${channels.tournaments}" target="_blank" rel="noopener">${e(t.tournamentChannel)}</a>
      <a href="${channels.github}" target="_blank" rel="noopener">${e(t.source)}</a>
    </div>
  </div>
</footer>`;
  }

  function page(lang, base, title, description, body, slug = "") {
    const current = slug ? playPath(lang, slug) : homePath(lang);
    const faUrl = slug ? playPath("fa", slug) : "";
    const enUrl = slug ? playPath("en", slug) : "en/";
    return `<!doctype html>
<html lang="${lang}" dir="${fa(lang) ? "rtl" : "ltr"}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#11101f">
  <title>${e(title)}</title>
  <meta name="description" content="${e(description)}">
  <link rel="canonical" href="${canonical}${current}">
  <link rel="alternate" hreflang="fa" href="${canonical}${faUrl}">
  <link rel="alternate" hreflang="en" href="${canonical}${enUrl}">
  <link rel="alternate" hreflang="x-default" href="${canonical}${faUrl}">
  <meta property="og:title" content="${e(title)}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:image" content="${canonical}assets/images/logo.png">
  <meta property="og:url" content="${canonical}${current}">
  <link rel="icon" type="image/png" href="${base}assets/images/logo.png">
  <link rel="stylesheet" href="${base}assets/fonts/fonts.css">
  <link rel="stylesheet" href="${base}assets/site.css">
  <script defer src="${base}assets/site.js"></script>
</head>
<body${slug ? ' class="player-page"' : ""}>
${header(lang, base, slug)}
${body}
${footer(lang, base)}
</body>
</html>
`;
  }

  function cta(href, label, style = "") {
    return `<a class="action ${style}" href="${href}">${e(label)}</a>`;
  }

  function heading(id, title, extra = "") {
    return `<div class="section-heading"><h2 id="${id}-heading">${e(title)}</h2>${extra}</div>`;
  }

  function lightboxLink(lang, base, file, alt, gallery, className = "") {
    return `<a class="image-link ${className}" data-gallery="${gallery}" data-caption="${e(alt)}" href="${base}assets/images/${file}" aria-label="${e(copy[lang].poster + " · " + alt)}">${img(base, file, alt, 'loading="lazy" decoding="async"')}</a>`;
  }

  function gameImages(lang, game, base, attrs = "") {
    return game.images.map((file, i) => {
      const scenes = fa(lang) ? ["آشپزخانه", "چایخانه", "شب یلدا"] : ["Kitchen", "Teahouse", "Yalda Night"];
      return img(base, file, game.images.length > 1 ? `${game.title} · ${scenes[i]}` : game.title, attrs);
    }).join("");
  }

  function landing(lang) {
    const base = lang === "en" ? "../" : "./";
    const t = copy[lang];
    const arena = games[0];
    const shot = img(base, arena.images[0], fa(lang) ? "نمای گیم‌پلی Arena کنار دریاچه" : "Arena gameplay by the lake", 'width="1449" height="814" fetchpriority="high"');
    const cards = games.map(game => {
      const item = game[lang], play = hasDemo(game.id);
      const artwork = gameImages(lang, game, base, 'loading="lazy" decoding="async"');
      const artClass = game.images.length > 1 ? " media-strip" : "";
      const github = `<a class="action action-secondary" href="${game.source}" target="_blank" rel="noopener" aria-label="${e(game.title + " · " + t.source)}">${e(t.source)}</a>`;
      const buttons = play ? cta(`${base}${playPath(lang, game.id)}`, t.play, "action-primary") + github : github;
      return `<article class="game-card" id="${game.id}">
  <div class="game-art${artClass}">${artwork}</div>
  <div class="game-body">
    <p class="meta">${e(item.genre)}</p>
    <h3 lang="en" dir="ltr">${e(game.title)}</h3>
    <p class="summary">${e(item.description)}</p>
    <div class="card-actions">${buttons}</div>
  </div>
</article>`;
    }).join("\n");
    const eventCards = events.map(event => {
      const item = event[lang];
      return `<article class="event-card">
  ${lightboxLink(lang, base, event.image, item.title, "events", "event-poster")}
  <div class="event-body">
    <time datetime="${event.date}">${e(item.month)}</time>
    <h3>${e(item.title)}</h3>
    <p class="summary">${e(item.description)}</p>
  </div>
</article>`;
    }).join("\n");
    const cs = competitions.cs2[lang], dota = competitions.dota[lang];
    const csPhotos = competitions.cs2.photos.map((photo, i) => lightboxLink(lang, base, photo.file, photo[lang], "cs2", i === 0 ? "cs2-main" : "cs2-photo"));
    const dialog = `<dialog class="lightbox" id="lightbox" aria-label="${e(t.poster)}">
  <div class="lightbox-bar"><p id="photo-caption"></p><button class="action action-secondary" type="button" data-lightbox-close>${e(t.close)}</button></div>
  <img id="photo-full" alt="">
  <div class="lightbox-nav"><button class="action action-secondary" type="button" data-photo-step="-1">${e(t.previous)}</button><button class="action action-secondary" type="button" data-photo-step="1">${e(t.next)}</button></div>
</dialog>`;
    const body = `<main id="content">
  <section class="hero" aria-labelledby="hero-title">
    <div class="shell hero-grid">
      <div class="hero-copy">
        <p class="eyebrow">${e(t.university)}</p>
        <h1 id="hero-title">${e(t.hero[0])}<span>${e(t.hero[1])}</span></h1>
        <p class="intro">${e(t.intro)}</p>
        <div class="hero-actions">${cta("#games", t.explore, "action-primary")}${cta("#events", t.browseEvents, "action-secondary")}</div>
      </div>
      <figure class="hero-visual">
        <div class="hero-frame">
          <div class="hero-picture">${shot}</div>
          <figcaption class="hero-caption">
            <div><span class="meta">${e(t.featured)}</span><strong lang="en" dir="ltr">Arena</strong></div>
            ${cta(`${base}${playPath(lang, arena.id)}`, t.play, "action-secondary")}
          </figcaption>
        </div>
      </figure>
    </div>
  </section>
  <section class="shell section" id="games" aria-labelledby="games-heading">
    ${heading("games", t.games)}
    <div class="games-grid">${cards}</div>
  </section>
  <section class="shell section" id="jam" aria-labelledby="jam-heading">
    <div class="jam-feature">
      <div class="jam-copy">
        <p class="eyebrow">${e(t.jamDate)}</p>
        <h2 id="jam-heading">${e(t.jam)}</h2>
        <p>${e(t.jamSummary)}</p>
        <ul class="jam-schedule">${t.jamSchedule.map(step => `<li>${e(step)}</li>`).join("")}</ul>
        <div class="jam-follow"><p>${e(t.jamGame)}</p>${cta("#arena", t.jamLink, "action-secondary")}</div>
      </div>
      ${lightboxLink(lang, base, "game-jam.png", t.jam, "jam", "jam-poster")}
    </div>
  </section>
  <section class="shell section" id="events" aria-labelledby="events-heading">
    ${heading("events", t.events)}
    <div class="events-grid">${eventCards}</div>
  </section>
  <section class="shell section tournaments-section" id="tournaments" aria-labelledby="tournaments-heading">
    ${heading("tournaments", t.tournaments, `<a class="section-link" href="${channels.tournaments}" target="_blank" rel="noopener">${e(t.tournamentChannel)}</a>`)}
    <div class="tournaments-grid">
      <article class="tournament-card">
        <div class="cs2-gallery">${csPhotos[0]}<div class="cs2-thumbs">${csPhotos.slice(1).join("")}</div></div>
        <div class="tournament-body"><div class="event-meta"><time datetime="${competitions.cs2.date}">${e(cs.month)}</time><span>${e(cs.format)}</span></div><h3>${e(cs.title)}</h3><p class="summary">${e(cs.description)}</p></div>
      </article>
      <article class="tournament-card">
        ${lightboxLink(lang, base, "dota.png", dota.title, "dota", "dota-poster")}
        <div class="tournament-body"><div class="event-meta"><time datetime="${competitions.dota.date}">${e(dota.month)}</time><span>${e(dota.format)}</span></div><h3>${e(dota.title)}</h3><p class="summary">${e(dota.description)}</p></div>
      </article>
    </div>
  </section>
</main>
${dialog}`;
    return page(lang, base, `${t.brand} | ${t.university}`, t.description, body);
  }

  function player(lang, game) {
    const base = lang === "fa" ? "../../" : "../../../";
    const t = copy[lang], item = game[lang];
    const path = `${base}runtime/${game.id}/`;
    const home = base + (homePath(lang) || "./");
    const artwork = gameImages(lang, game, base, 'decoding="async" fetchpriority="high"');
    const size = item.size ? `<p class="player-info"><strong>${e(t.loadSize)}</strong> ${e(item.size)}</p>` : "";
    const body = `<main id="content" class="shell player-main">
  <a class="section-link back-link" href="${home}#games">${e(t.back)}</a>
  <div class="player-title"><div><p class="eyebrow">${e(t.runtimeTitle)}</p><h1 lang="en" dir="ltr">${e(game.title)}</h1></div><p>${e(item.description)}</p></div>
  <div class="player-stage" id="player-stage" data-player aria-label="${e(game.title)}">
    <div class="player-launch" data-launch>
      <div class="player-poster${game.images.length > 1 ? " media-strip" : ""}" aria-hidden="true">${artwork}</div>
      <div class="launch-copy"><button type="button" class="action action-primary" data-start data-url="${path}" data-title="${e(game.title)}">${e(t.load)}</button>${size}
        <noscript><a class="action action-secondary" href="${path}">${e(t.newTab)}</a></noscript>
      </div>
    </div>
    <div data-game-stage></div>
  </div>
  <div class="player-tools"><p data-game-status role="status" data-loading="${e(t.gameStarting)}" data-loaded="${e(t.gameLoaded)}"></p>
    <div class="card-actions">
      <button type="button" class="action action-secondary" data-fullscreen hidden>${e(t.full)}</button>
      <a class="action action-secondary" href="${path}" target="_blank" rel="noopener">${e(t.newTab)}</a>
      <a class="action action-secondary" href="${game.source}" target="_blank" rel="noopener">${e(t.source)}</a>
    </div>
  </div>
  <section class="player-controls" aria-labelledby="controls"><h2 id="controls">${e(t.keyboard)}</h2><p>${e(item.controls)}</p></section>
</main>`;
    return page(lang, base, `${game.title} | ${t.brand}`, item.description, body, game.id);
  }

  function writePage(relative, html) {
    const dir = join(root, relative);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), html);
  }

  for (const lang of ["fa", "en"]) {
    writePage(homePath(lang), landing(lang));
    for (const game of games.filter(game => hasDemo(game.id))) writePage(playPath(lang, game.id), player(lang, game));
  }
}

renderSite();
