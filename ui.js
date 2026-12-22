/* Shared UI behaviour: theme, bottom nav, reveals, helpers. */

export const EASE = "cubic-bezier(0.16,1,0.3,1)";

/* ---------- helpers ---------- */

export function h(html) {
  const tpl = document.createElement("template");
  tpl.innerHTML = html.trim();
  return tpl.content;
}

export function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function icon(name, cls = "icon") {
  return `<svg data-lucide="${esc(name)}" class="${cls}" aria-hidden="true"></svg>`;
}

export function paintIcons(root = document) {
  if (window.lucide?.createIcons) {
    window.lucide.createIcons({
      nameAttr: "data-lucide",
      root,
    });
  }
}

export function formatDate(value) {
  if (!value) return "Draft";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function readingTime(content) {
  const words = content.trim().split(/\s+/).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}


/* ---------- theme ---------- */

const STORAGE_KEY = "rk-theme";

export function getTheme() {
  return document.documentElement.classList.contains("dark")
    ? "dark"
    : "light";
}

function paintToggle() {
  const dark = getTheme() === "dark";

  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.innerHTML = icon(
      dark ? "sun" : "moon",
      "icon-lg"
    );

    button.setAttribute(
      "aria-label",
      dark
        ? "Switch to light mode"
        : "Switch to dark mode"
    );

    paintIcons(button);
  });
}

export function setTheme(theme) {
  document.documentElement.classList.toggle(
    "dark",
    theme === "dark"
  );

  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* storage unavailable */
  }

  paintToggle();
}

let themeInitialized = false;
function initTheme() {
  paintToggle();
  if (themeInitialized) return;
  themeInitialized = true;

  document.addEventListener("click", (event) => {
    const button = event.target.closest(
      "[data-theme-toggle]"
    );

    if (!button) return;

    setTheme(
      getTheme() === "dark"
        ? "light"
        : "dark"
    );
  });
}


/* ---------- reveal on scroll ---------- */

let observer;

export function observeReveals(root = document) {
  const nodes = root.querySelectorAll(
    ".reveal:not(.is-visible)"
  );

  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const node = entry.target;

          const delay = Number(
            node.dataset.delay ?? 0
          );

          window.setTimeout(
            () => node.classList.add("is-visible"),
            delay
          );

          observer.unobserve(node);
        });
      },
      {
        rootMargin: "0px 0px -12% 0px",
        threshold: 0.12,
      }
    );
  }

  nodes.forEach((node) =>
    observer.observe(node)
  );
}


/* ---------- scroll progress bar ---------- */

function initScrollProgress() {
  const bar = document.querySelector(
    "[data-scroll-progress] > i"
  );

  if (!bar) return;

  onScroll(() => {
    const max =
      document.documentElement.scrollHeight -
      window.innerHeight;

    const value =
      max > 0
        ? Math.min(
            1,
            window.scrollY / max
          )
        : 0;

    bar.style.transform =
      `scaleX(${value})`;
  });
}


/* ---------- scroll helper ---------- */

let scrollCleanups = [];
export function onScroll(update) {
  let frame = 0;

  const run = () => {
    frame = 0;
    update();
  };

  const handler = () => {
    if (!frame) {
      frame = requestAnimationFrame(run);
    }
  };

  scrollCleanups.push(() => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", handler);
    window.removeEventListener("resize", handler);
  });
  update();

  window.addEventListener(
    "scroll",
    handler,
    { passive: true }
  );

  window.addEventListener(
    "resize",
    handler
  );
}


/* ---------- bottom nav ---------- */

const navItems = [
  {
    label: "Home",
    icon: "house",
    href: "index.html",
    id: "top",
  },

  {
    label: "About",
    icon: "user",
    href: "index.html#about",
    id: "about",
  },

  {
    label: "Work",
    icon: "layers",
    href: "index.html#work",
    id: "work",
  },

  {
    label: "Blog",
    icon: "notebook-pen",
    href: "index.html#journal",
    id: "blog-page",
  },

  {
    label: "Contact",
    icon: "mail",
    href: "index.html#contact",
    id: "contact",
  },
];


function buildNav() {
  const mount = document.querySelector(
    "[data-bottom-nav]"
  );

  if (!mount) return;

  const onHome =
    document.body.dataset.page === "home";


  /* ---------- build navigation ---------- */

  mount.innerHTML = `
    <div
      class="liquid nav-pill"
      data-nav-pill
    >
      ${navItems
        .map(
          (item) => `
            <a
              class="nav-item"
              href="${item.href}"
              data-nav="${item.id}"
              aria-label="${item.label}"
            >
              ${icon(item.icon, "icon-lg")}

              <span class="nav-label">
                <span>${item.label}</span>
              </span>
            </a>
          `
        )
        .join("")}

      
      <span
        class="nav-sep"
        aria-hidden="true"
      ></span>

      <button
        type="button"
        class="theme-toggle press"
        data-theme-toggle
      ></button>
    </div>
  `;

  paintIcons(mount);
  paintToggle();


  /* ---------- references ---------- */

  const pill =
    mount.querySelector("[data-nav-pill]");

  const links = [
    ...mount.querySelectorAll(".nav-item"),
  ];


  /* ---------- nav pill scroll appearance ---------- */

  onScroll(() => {
    const scrolled =
      window.scrollY > 40;

    pill.classList.toggle(
      "is-scrolled",
      scrolled
    );
  });


  /* ---------- label expansion ---------- */

  let timer;

  const showOnly = (link) => {
    links.forEach((node) => {
      node.classList.toggle(
        "show-label",
        node === link
      );
    });
  };

  const restore = () => {
    links.forEach((node) => {
      node.classList.toggle(
        "show-label",
        node.classList.contains("is-active")
      );
    });
  };


  links.forEach((link) => {
    const open = () => {
      window.clearTimeout(timer);
      showOnly(link);
    };

    link.addEventListener(
      "mouseenter",
      open
    );

    link.addEventListener(
      "focus",
      open
    );

    link.addEventListener(
      "touchstart",
      () => {
        open();

        timer = window.setTimeout(
          restore,
          2600
        );
      },
      { passive: true }
    );
  });


  mount.addEventListener(
    "mouseleave",
    () => {
      window.clearTimeout(timer);

      timer = window.setTimeout(
        restore,
        80
      );
    }
  );


  /* ---------- active nav ---------- */

  const setActive = (id) => {
    links.forEach((link) => {
      link.classList.toggle(
        "is-active",
        link.dataset.nav === id
      );
    });

    restore();
  };


  /* ---------- other pages ---------- */

  if (!onHome) {
    setActive(
      document.body.dataset.page === "blog"
        ? "blog-page"
        : ""
    );

    return;
  }


  /* =====================================================
     HOME PAGE NAVIGATION
     ===================================================== */


  /*
   * This prevents the scroll spy from changing
   * the active button while we are smoothly
   * travelling to the selected section.
   */
  let navigationInProgress = false;

  let navigationTimer = null;


  /*
   * Finish the programmatic scroll.
   */
  const finishNavigation = () => {
    navigationInProgress = false;

    if (navigationTimer) {
      window.clearTimeout(
        navigationTimer
      );

      navigationTimer = null;
    }

    updateActiveNav();
  };


  /*
   * Smoothly scroll to a section.
   */
  const scrollToTarget = (id) => {
    let target = null;

    if (id === "top") {
      target = document.documentElement;
    } else {
      target =
        document.getElementById(id);
    }

    if (!target) return;


    /*
     * Lock the scroll spy.
     */
    navigationInProgress = true;


    /*
     * Immediately show the button that
     * the user actually selected.
     */
    setActive(id);


    /*
     * Cancel any previous fallback timer.
     */
    if (navigationTimer) {
      window.clearTimeout(
        navigationTimer
      );
    }


    /*
     * Home.
     */
    if (id === "top") {
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    }


    /*
     * Other sections.
     */
    else {
      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      });
    }


    /*
     * Modern browsers fire scrollend after
     * smooth scrolling finishes.
     */
    let finished = false;

    const done = () => {
      if (finished) return;

      finished = true;

      window.removeEventListener(
        "scrollend",
        done
      );

      finishNavigation();
    };


    window.addEventListener(
      "scrollend",
      done,
      { once: true }
    );


    /*
     * Fallback for browsers that don't support
     * scrollend.
     */
    navigationTimer =
      window.setTimeout(
        done,
        1400
      );
  };


  /*
   * Intercept navigation clicks on the HOME page.
   *
   * This is the important fix.
   *
   * The browser will NOT navigate through
   * the href. Instead, we perform one smooth
   * scroll directly to the destination.
   */
  links.forEach((link) => {
    link.addEventListener(
      "click",
      (event) => {
        event.preventDefault();

        const navId =
          link.dataset.nav;

        if (!navId) return;


        /*
         * Blog uses "blog-page" as its
         * navigation ID but its actual
         * section ID is "journal".
         */
        const targetId =
          navId === "blog-page"
            ? "journal"
            : navId;


        scrollToTarget(targetId);
      }
    );
  });


  /* ---------- sections ---------- */

  const sectionData = [
    {
      id: "about",
      nav: "about",
    },

    {
      id: "work",
      nav: "work",
    },

    {
      id: "journal",
      nav: "blog-page",
    },

    {
      id: "contact",
      nav: "contact",
    },
  ];


  const sections = sectionData
    .map((item) => {
      const element =
        document.getElementById(item.id);

      if (!element) return null;

      return {
        ...item,
        element,
      };
    })
    .filter(Boolean);


  /* ---------- scroll spy ---------- */

  const updateActiveNav = () => {

    /*
     * DO NOT change the active button while
     * a navbar click is performing a smooth
     * scroll.
     */
    if (navigationInProgress) {
      return;
    }


    const scrollY =
      window.scrollY;


    /*
     * TOP / HOME
     *
     * When we are near the top,
     * Home becomes active.
     */
    if (scrollY <= 150) {
      setActive("top");
      return;
    }


    /*
     * Find the section closest to the
     * active point on the screen.
     */
    const activePoint =
      scrollY +
      window.innerHeight * 0.35;

    let current = null;


    sections.forEach((section) => {
      const top =
        section.element.offsetTop;

      if (top <= activePoint) {
        current = section;
      }
    });


    if (current) {
      setActive(current.nav);
    } else {
      setActive("top");
    }
  };


  /*
   * Start on Home.
   */
  setActive("top");


  /*
   * Watch scrolling.
   */
  onScroll(updateActiveNav);


  /*
   * Recalculate after images/fonts have
   * finished loading and section positions
   * are stable.
   */
  window.addEventListener(
    "load",
    updateActiveNav
  );
}


/* ---------- magnetic buttons ---------- */

export function initMagnetic(
  root = document
) {
  root
    .querySelectorAll(
      ".btn:not([data-magnetic])"
    )
    .forEach((button) => {

      button.dataset.magnetic =
        "true";

      const inner =
        button.querySelector(
          ".btn-inner"
        );

      if (!inner) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;


      button.addEventListener(
        "mousemove",
        (event) => {
          const rect =
            button.getBoundingClientRect();

          const x =
            (
              (event.clientX -
                rect.left) /
                rect.width -
              0.5
            ) * 12;

          const y =
            (
              (event.clientY -
                rect.top) /
                rect.height -
              0.5
            ) * 10;

          inner.style.transform =
            `translate3d(${x}px,${y}px,0)`;
        }
      );


      button.addEventListener(
        "mouseleave",
        () => {
          inner.style.transform =
            "translate3d(0,0,0)";
        }
      );
    });
}


/* ---------- top bar (logo only) ---------- */

function buildTopBar(name) {
  const mount =
    document.querySelector(
      "[data-top-bar]"
    );

  if (!mount) return;


  const initials = name
    .split(" ")
    .map(
      (part) => part[0]
    )
    .join("")
    .slice(0, 2)
    .toUpperCase();


  /*
   * DIV instead of A.
   *
   * The top bar is therefore completely
   * non-clickable.
   */

  mount.innerHTML = `
    <div
      class="liquid bar press"
      aria-label="${esc(name)}"
      data-top-pill
    >
      <span
        class="logo-mark"
        aria-hidden="true"
      >
        ${initials}
      </span>

      <span class="festive-logo" aria-hidden="true">✦</span>
      <span class="logo-text">
        ${esc(
          name.split(" ")[0]
        )}

        <i>
          ${esc(
            name
              .split(" ")
              .slice(1)
              .join(" ")
          )}
        </i>
      </span>
    </div>
  `;


  const bar =
    mount.querySelector(
      "[data-top-pill]"
    );


  onScroll(() => {
    bar.classList.toggle(
      "is-scrolled",
      window.scrollY > 40
    );
  });
}


/* ---------- footer ---------- */

function buildFooter(
  name,
  location
) {
  const mount =
    document.querySelector(
      "[data-footer]"
    );

  if (!mount) return;


  mount.innerHTML = `
    <div class="footer-inner">

      <div>
        <p class="name">
          ${esc(name)}
        </p>

        <p class="meta">
          ${esc(location)}
          · Built with care in 2026
        </p>
        <p class="footer-christmas">Made with creativity, passion &amp; Christmas magic. 🎄</p>
      </div>

      <div class="footer-links">

        <a href="index.html#about">
          About
        </a>

        <a href="index.html#work">
          Work
        </a>

        <a href="index.html#contact">
          Contact
        </a>

        <a href="blog.html">
          Blog
        </a>

      </div>
    </div>
  `;
}


/* ---------- boot ---------- */

export function initShell({
  name,
  location,
} = {}) {

  initPortfolioNavigation();
  initTheme();

  buildTopBar(
    name ?? "Ranmika Kalhan"
  );

  buildNav();

  buildFooter(
    name ?? "Ranmika Kalhan",
    location ?? "Matara, Sri Lanka"
  );

  initScrollProgress();

  initMagnetic();

  observeReveals();
}

/* Keep the audio element alive while original .html URLs change. */
let navigationInitialized = false;
export function initPortfolioNavigation() {
  if (navigationInitialized) return;
  navigationInitialized = true;
  let navigating = false;
  const supported = /\/(?:index|blog|post|404)\.html$/;
  async function visit(url, push) {
    if (navigating) return;
    navigating = true;
    try {
      const response = await fetch((url.pathname === '/' ? '/index.html' : url.pathname) + url.search);
      if (!response.ok) throw new Error('Page unavailable');
      const next = new DOMParser().parseFromString(await response.text(), 'text/html');
      const pageScript = next.querySelector('script[type="module"][src]');
      const script = pageScript?.getAttribute('src');
      if (url.pathname.endsWith('404.html') ? !next.querySelector('main') : !script) throw new Error('Unsupported page');
      scrollCleanups.forEach(cleanup => cleanup()); scrollCleanups = [];
      observer?.disconnect(); observer = undefined;
      if (push) History.prototype.pushState.call(history, null, '', url.pathname + url.search + url.hash);
      document.title = next.title;
      for (const node of next.head.querySelectorAll('meta[name="description"], meta[property^="og:"], meta[name^="twitter:"], link[rel="canonical"]')) {
        const key = node.getAttribute('name') || node.getAttribute('property');
        const selector = node.tagName === 'LINK' ? 'link[rel="canonical"]' : `meta[${node.hasAttribute('name')?'name':'property'}="${key}"]`;
        const existing = document.head.querySelector(selector);
        if (existing) existing.setAttribute(node.tagName === 'LINK' ? 'href' : 'content', node.getAttribute(node.tagName === 'LINK' ? 'href' : 'content'));
        else document.head.append(document.importNode(node,true));
      }
      document.body.dataset.page = next.body.dataset.page;
      // Never move or replace the audio node: even detaching it interrupts sound.
      const mount = document.querySelector('[data-portfolio-content]');
      if (mount) mount.replaceChildren();
      for (const child of [...document.body.children]) {
        if (!child.matches('[data-x-world], [data-cassette-player], [data-portfolio-content], script')) child.remove();
      }
      for (const child of [...next.body.children]) {
        if (child.tagName !== 'SCRIPT') (mount || document.body).append(document.importNode(child, true));
      }
      if (script) await import(new URL(script, url).href + '?visit=' + Date.now());
      else {
        const module = await import('./ui.js'); module.initChristmas();
      }
      window.scrollTo({top: 0, behavior: 'instant'});
      if (url.hash) document.getElementById(decodeURIComponent(url.hash.slice(1)))?.scrollIntoView({behavior:'instant'});
      const heading = document.querySelector('main h1');
      if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({preventScroll:true}); }
    } catch {
      location.assign(url.href);
    } finally { navigating = false; }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !supported.test(url.pathname)) return;
    const sameHome = (url.pathname.endsWith('/index.html') && (location.pathname === '/' || location.pathname.endsWith('/index.html')));
    if ((url.pathname === location.pathname && url.search === location.search) || (sameHome && !url.search)) {
      if (!url.hash) return;
      event.preventDefault(); History.prototype.pushState.call(history, null, '', url.pathname + url.search + url.hash);
      document.getElementById(decodeURIComponent(url.hash.slice(1)))?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
      return;
    }
    event.preventDefault(); void visit(url, true);
  });
  window.addEventListener('popstate', event => {
    // The hosting router must not unmount the vanilla DOM on browser Back.
    event.stopImmediatePropagation();
    void visit(new URL(location.href), false);
  }, {capture: true});
}

export const CHRISTMAS_KEY = 'rk-christmas';
export function christmasEnabled(value) { return value !== 'off'; }
export function effectsRunning(enabled, reducedMotion, hidden) { return enabled && !reducedMotion && !hidden; }
export function particleCount(width) { return width < 640 ? 38 : 85; }

import { christmasTrack } from './music-config.js';

export function initCassette() {
  if (document.querySelector('[data-cassette-player]')) return;
  const player = document.createElement('aside');
  player.className = 'cassette-player';
  player.dataset.cassettePlayer = '';
  player.setAttribute('aria-label', 'Christmas music');
  player.innerHTML = `<button class="cassette-launcher" type="button" aria-label="Open Christmas music player" aria-expanded="false" aria-controls="christmas-player-panel">
    <span class="cassette-shell" aria-hidden="true"><span class="cassette-label"><span>CHRISTMAS MIX</span><b>2026 · SIDE A</b></span><span class="cassette-window"><i class="cassette-reel"></i><span></span><i class="cassette-reel"></i></span><span class="cassette-base">✦ &nbsp; RK &nbsp; ✦</span><i class="cassette-screw screw-one"></i><i class="cassette-screw screw-two"></i></span>
    <span class="cassette-caption">A little Christmas sound</span></button>
    <section class="cassette-panel" id="christmas-player-panel" aria-label="Christmas music player" hidden>
      <div class="cassette-panel-head"><span class="eyebrow">CHRISTMAS MIX · 2026</span><button type="button" class="cassette-icon" aria-label="Close music player">×</button></div>
      <h2>${esc(christmasTrack.title)}</h2><p class="cassette-artist">${esc(christmasTrack.artist)}</p>
      <canvas class="cassette-visualizer" width="264" height="48" aria-hidden="true"></canvas>
      <div class="cassette-controls"><button type="button" class="cassette-play" aria-label="Play music">▶ <span>Play</span></button><button type="button" class="cassette-icon" aria-label="Mute music" aria-pressed="false">♫</button><label class="cassette-volume">Volume<input type="range" min="0" max="1" step="0.01" value="0.65" aria-label="Music volume"/></label></div>
      <p class="cassette-status" role="status">${christmasTrack.source ? 'Ready when you are. Press Play.' : 'Music coming soon — your licensed track goes here.'}</p>
    </section><audio preload="none" loop data-christmas-audio></audio>
    <div class="christmas-music-welcome" data-music-welcome role="dialog" aria-modal="true" aria-labelledby="music-welcome-title" aria-describedby="music-welcome-copy" hidden>
      <div class="music-welcome-card">
        <span class="music-welcome-sparkle" aria-hidden="true">✦</span>
        <p class="eyebrow">A CHRISTMAS MOMENT</p>

<h2 id="music-welcome-title">Feeling festive?</h2>

<p id="music-welcome-copy">
  Let's make this moment a little more special
  with some Christmas music.
</p>
        <div class="music-welcome-actions">
          <button type="button" class="music-welcome-play">▶ &nbsp; Play Last Christmas</button>
          <button type="button" class="music-welcome-later">Maybe later</button>
        </div>
        <span class="music-welcome-note">You can pause or change the volume anytime.</span>
      </div>
    </div>`;
  document.body.append(player);
  const audio = player.querySelector('audio');
  if (christmasTrack.source) audio.src = new URL(christmasTrack.source, document.baseURI).href;
  audio.volume = .65;
  try { audio.muted = localStorage.getItem('rk-music-muted') === 'true'; } catch {}
  const launcher = player.querySelector('.cassette-launcher');
  const panel = player.querySelector('.cassette-panel');
  const play = player.querySelector('.cassette-play');
  const mute = player.querySelector('[aria-label="Mute music"]');
  const volume = player.querySelector('input');
  const status = player.querySelector('.cassette-status');
  const canvas = player.querySelector('canvas');
  const welcome = player.querySelector('[data-music-welcome]');
  const welcomePlay = player.querySelector('.music-welcome-play');
  const welcomeLater = player.querySelector('.music-welcome-later');
  const ctx = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let context, analyser, bins, frame = 0;
  const close = () => { panel.hidden = true; launcher.setAttribute('aria-expanded', 'false'); launcher.focus(); redraw(); };
  launcher.addEventListener('click', () => { panel.hidden = !panel.hidden; launcher.setAttribute('aria-expanded', String(!panel.hidden)); if (!panel.hidden) player.querySelector('[aria-label="Close music player"]').focus(); redraw(); });
  player.querySelector('[aria-label="Close music player"]').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) close(); });
  document.addEventListener('click', e => { if (!panel.hidden && !player.contains(e.target)) { panel.hidden = true; launcher.setAttribute('aria-expanded','false'); redraw(); } });
  function draw() {
    frame = 0;
    if (!ctx) return;
    ctx.clearRect(0,0,264,48);
    if (analyser) analyser.getByteFrequencyData(bins);
    const color = getComputedStyle(player).getPropertyValue('--x-gold').trim();
    ctx.fillStyle = color;
    for (let i=0;i<32;i++) {
      const height = (!audio.paused && !motion.matches && bins) ? Math.max(2, bins[i*2]/255*44) : 2;
      ctx.fillRect(i*8.25, (48-height)/2, 4, height);
    }
    if (!audio.paused && !panel.hidden && !document.hidden && !motion.matches) frame=requestAnimationFrame(draw);
  }
  function redraw() { cancelAnimationFrame(frame); frame=0; draw(); }
  function sync() {
    const playing = !audio.paused;
    player.classList.toggle('is-playing', playing);
    play.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
    play.innerHTML = playing ? 'Ⅱ <span>Pause</span>' : '▶ <span>Play</span>';
    mute.setAttribute('aria-label', audio.muted ? 'Unmute music' : 'Mute music');
    mute.setAttribute('aria-pressed', String(audio.muted));
    mute.textContent = audio.muted ? '♫̸' : '♫';
    redraw();
  }
  async function startMusic() {
    if (!audio.paused) { audio.pause(); return; }
    if (!audio.getAttribute('src')) { status.textContent = 'No track yet. Add your audio in music-config.js.'; return; }
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!context && AudioContextClass) {
        context = new AudioContextClass(); analyser=context.createAnalyser(); analyser.fftSize=256;
        context.createMediaElementSource(audio).connect(analyser); analyser.connect(context.destination);
        bins = new Uint8Array(analyser.frequencyBinCount);
      }
      if (context?.state === 'suspended') await context.resume();
      await audio.play(); status.textContent = 'Playing — a little Christmas magic.';
      welcome.hidden = true;
    } catch { status.textContent = 'Could not play this track. Check the audio file and try Play again.'; audio.pause(); sync(); }
  }
  play.addEventListener('click', startMusic);
  welcomePlay.addEventListener('click', async () => {
  panel.hidden = true;
  launcher.setAttribute('aria-expanded', 'false');
  await startMusic();
});
  welcomeLater.addEventListener('click', () => { welcome.hidden = true; });
  if (document.body.dataset.page === 'home' && document.documentElement.classList.contains('christmas')) {
    welcome.hidden = false;
    welcomeLater.focus({ preventScroll: true });
  }
  audio.addEventListener('play', sync);
  audio.addEventListener('pause', () => { status.textContent='Paused. Press Play to resume.'; sync(); });
  audio.addEventListener('error', () => { status.textContent='Track unavailable. Check the audio source in music-config.js.'; sync(); });
  mute.addEventListener('click', () => { audio.muted=!audio.muted; try{localStorage.setItem('rk-music-muted',String(audio.muted));}catch{} sync(); });
  volume.addEventListener('input', () => { audio.volume=Number(volume.value); });
  document.addEventListener('visibilitychange', redraw); motion.addEventListener('change', redraw);
  sync();
}


function tree() {
  const ornaments = [[145,113],[124,144],[180,158],[107,192],[163,205],[204,221],[90,245],[135,265],[189,275],[222,292],[72,300]];
  return `<div class="wish-tree" aria-hidden="true"><svg viewBox="0 0 300 390"><ellipse cx="150" cy="360" rx="104" ry="12" fill="var(--x-green)" opacity=".12"/>
  <path class="tree-body" d="M150 76 99 160h24l-48 69h25l-57 93q107 32 214 0l-57-93h25l-48-69h24Z"/>
  <path class="tree-branch" d="m150 90-32 65m32-45 34 51m-34-11-51 72m51-50 52 58m-52-12-77 94m77-68 82 84"/>
  <path class="tree-garland" d="M122 122q24 33 57 27M104 175q35 45 99 42M82 238q58 54 143 41M62 300q83 42 177 22"/>
  <path class="tree-star" d="m150 48 5 15 16 1-13 10 4 16-12-9-13 9 4-16-13-10 16-1Z"/>
  ${ornaments.map(([x,y],i)=>`<circle class="tree-ornament" cx="${x}" cy="${y}" r="${i%3===0?4:3}" style="animation-delay:-${i*.3}s"/>`).join('')}
  <path class="tree-trunk" d="M143 337h14v22h-14z"/>
  ${[[68,120],[227,141],[52,213],[250,253],[99,75],[223,85]].map(([x,y],i)=>`<path class="tree-spark" transform="translate(${x} ${y})" d="M0-4 1-1 4 0 1 1 0 4-1 1-4 0-1-1Z" style="animation-delay:-${i}s"/>`).join('')}
  </svg></div>`;
}

let refreshChristmas;
export function initChristmas() {
  initCassette();
  initPortfolioNavigation();
  if (document.querySelector('[data-x-world]')) { decorateChristmas(); refreshChristmas?.(); return; }
  const html = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let enabled = true;
  try { enabled = christmasEnabled(localStorage.getItem(CHRISTMAS_KEY)); } catch { /* private browsing */ }
  decorateChristmas();
  const world = document.createElement('div');
  world.className = 'x-world'; world.dataset.xWorld = ''; world.setAttribute('aria-hidden','true');
  world.innerHTML = '<span class="x-ambient"></span><span class="x-ambient"></span><canvas class="x-snow" data-testid="christmas-snow"></canvas><div class="x-lights sky-lights">' + '<i></i>'.repeat(32) + '</div>' + sleigh();
  document.body.prepend(world);
  const canvas = world.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  let width=0, height=0, flakes=[], frame=0, previous=0;
  const resize = () => {
    width=innerWidth; height=innerHeight;
    const dpr=Math.min(devicePixelRatio||1,1.5);
    canvas.width=width*dpr;canvas.height=height*dpr;
    ctx?.setTransform(dpr,0,0,dpr,0,0);
    flakes=Array.from({length:particleCount(width)},()=>({x:Math.random()*width,y:Math.random()*height,r:Math.random()*1.8+.5,v:Math.random()*28+16,phase:Math.random()*6.28,a:Math.random()*.45+.2}));
  };
  const animate = time => {
    if (!effectsRunning(enabled,motion.matches,document.hidden) || !ctx) { frame=0; return; }
    const dt=previous?Math.min((time-previous)/1000,.05):0;previous=time;
    ctx.clearRect(0,0,width,height);
    for (const f of flakes) {
      f.y+=f.v*dt;f.x+=Math.sin(time/2500+f.phase)*9*dt;
      if(f.y>height+5){f.y=-5;f.x=Math.random()*width;}
      if(f.x<-5)f.x=width+5;if(f.x>width+5)f.x=-5;
      ctx.globalAlpha=f.a;ctx.fillStyle=html.classList.contains('dark')?'#FFFFFF':(f.phase<3.14?'#006400':'#C00000');
      if (f.r>2) { ctx.shadowBlur=3;ctx.shadowColor='#FFFFFF'; } else ctx.shadowBlur=0;
      ctx.beginPath();ctx.ellipse(f.x,f.y,f.r,f.r*.72,time/5000+f.phase,0,Math.PI*2);ctx.fill();
    }
    frame=requestAnimationFrame(animate);
  };
  const sync = () => {
    html.classList.toggle('christmas',enabled);
    html.classList.toggle('x-paused',document.hidden);
    document.querySelectorAll('[data-christmas-toggle]').forEach(button=>{
      button.setAttribute('aria-pressed',String(enabled));
      button.setAttribute('aria-label',`Turn Christmas mode ${enabled?'off':'on'}`);
      button.title=`Christmas mode: ${enabled?'on':'off'}`;
    });
    if(frame)cancelAnimationFrame(frame);frame=0;previous=0;
    if(effectsRunning(enabled,motion.matches,document.hidden))frame=requestAnimationFrame(animate);
    else ctx?.clearRect(0,0,width,height);
  };
  refreshChristmas = sync;
  document.addEventListener('click', event=>{
    if (!event.target.closest?.('[data-christmas-toggle]')) return;
    enabled=!enabled;try{localStorage.setItem(CHRISTMAS_KEY,enabled?'on':'off');}catch{}
    if (!enabled) {
      document.querySelectorAll('.joy-particle').forEach(p=>p.remove());
      document.querySelector('[data-christmas-audio]')?.pause();
    }
    sync();
  });
  document.addEventListener('click',event=>{
    const button = event.target.closest?.('[data-spread-joy]');
    if (!button) return;
    const status=document.querySelector('.joy-status');
    if(status)status.textContent='A little joy, sent your way. Merry Christmas! ✨';
    if(motion.matches || !enabled)return;
    const rect=button.getBoundingClientRect();
    // Bound the burst even when clicked repeatedly.
    document.querySelectorAll('.joy-particle').forEach(p=>p.remove());
    for(let i=0;i<30;i++){
      const particle=document.createElement('span');particle.className='joy-particle';particle.setAttribute('aria-hidden','true');particle.textContent=i%3?'✦':'❄';
      const angle=Math.random()*Math.PI*2;const distance=70+Math.random()*130;
      particle.style.cssText=`left:${rect.left+rect.width/2}px;top:${rect.top+rect.height/2}px;--dx:${Math.cos(angle)*distance}px;--dy:${Math.sin(angle)*distance-70}px;--spin:${Math.random()*250}deg;`;
      document.body.append(particle);particle.addEventListener('animationend',()=>particle.remove(),{once:true});
    }
  });
  window.addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);
  resize();sync();
}

function decorateChristmas() {
  const wish = document.querySelector('[data-christmas-wish]');
  if (wish) wish.innerHTML = `<div class="wrap"><div class="liquid wish-frame reveal"><div class="x-lights" aria-hidden="true">${'<i></i>'.repeat(23)}</div><div class="wish-copy"><span class="eyebrow wish-kicker"><span class="dot"></span>A little Christmas magic · 2026</span><h2 id="christmas-heading">Merry<br/><em>Christmas!</em> 🎄</h2><p class="wish-lead">This season, let's celebrate creativity, kindness, new beginnings, and the little moments that make life special.</p><p>Wishing you and your loved ones a Christmas filled with happiness, warmth, laughter, and unforgettable memories.</p><p>May the coming year bring new opportunities, exciting adventures, and endless reasons to smile.</p><button type="button" class="btn btn-outline press" data-spread-joy><span class="btn-inner">Spread Christmas Joy ✨</span></button><p class="joy-status" role="status" aria-live="polite"></p><p class="wish-signature">From my little corner of the internet, with love.</p></div>${tree()}</div></div>`;
  const hero = document.querySelector('[data-hero] .available');
  if (hero && !document.querySelector('.christmas-edition')) hero.insertAdjacentHTML('beforebegin', '<span class="christmas-edition">✦ Christmas Edition 2026 ✦</span>');
  // New greeting uses the same entrance language as the original sections.
  if(wish){const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}},{threshold:.08});observer.observe(wish.querySelector('.reveal'));}
}

function sleigh() {
  const deer = `<g class="sleigh-deer"><path d="M14 51q22-21 42-6l11-18 9 4-4 20-15 12H27Z" fill="var(--x-gold)"/><path d="m28 60-12 22m26-23 13 22m8-30 12 12 12-3M68 29l-4-19m4 10 12-13m-14 9-10-7" fill="none" stroke="var(--x-gold)" stroke-width="4" stroke-linecap="round"/><circle cx="78" cy="29" r="4" fill="var(--x-red)"/></g>`;
  return `<div class="santa-flight" data-testid="santa-sleigh"><svg viewBox="0 0 330 110" fill="none"><path d="M15 85q45 25 101-4l8-10M34 80 26 50h68l13 29Z" stroke="var(--x-gold)" stroke-width="4" fill="var(--x-deep-red)"/><path d="M39 49q-5-25 20-24t29 24Z" fill="var(--x-red)"/><circle cx="65" cy="21" r="13" fill="var(--x-snow)"/><path d="m51 16 10-16 18 15Z" fill="var(--x-red)"/><circle cx="61" cy="2" r="4" fill="var(--x-snow)"/><path d="M61 20h9" stroke="var(--x-dark-red)" stroke-width="2"/><path d="M84 44q63 35 198 1" stroke="var(--x-gold)"/><g transform="translate(130 1)">${deer}</g><g transform="translate(230 -6)">${deer}</g><path d="m4 42 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="var(--x-gold)"/></svg></div>`;
}