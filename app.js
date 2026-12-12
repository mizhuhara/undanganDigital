(function () {
  "use strict";

  const CFG = window.INVITATION_CONFIG;
  if (!CFG) return;

  const CATALOG = window.CATALOG_CONFIG;
  const URL_PARAMS = new URLSearchParams(window.location.search);
  const ACTIVE_THEME = (() => {
    const req = (URL_PARAMS.get("theme") || "utama").toLowerCase();
    const list = (CATALOG && CATALOG.themes) || [];
    return (
      list.find((t) => t.id === req) ||
      list.find((t) => t.id === "utama") || {
        id: "utama",
        name: "Utama Sanctuary",
        priceDisplay: "Rp 249.000",
        features: {
          splitScreen: true,
          music: true,
          multiEvent: true,
          calendarICS: true,
          galleryLimit: 6,
          lightbox: true,
          gift: true,
          rsvp: true,
          loveStory: false,
          liveStream: false,
          shareGenerator: true,
          floatingNav: true,
          ukiranFull: true,
        },
      }
    );
  })();
  const FEAT = ACTIVE_THEME.features;

  const STORAGE_KEY = `pawiwahan_wishes_${ACTIVE_THEME.id}_v1`;

  // Helper DOM shortcuts
  const $ = (id) => document.getElementById(id);
  const setText = (id, text) => {
    const el = $(id);
    if (el) el.textContent = text;
  };
  const setAttr = (id, attr, val) => {
    const el = $(id);
    if (el) el.setAttribute(attr, val);
  };

  function applyThemeAndPreviewBar() {
    document.body.classList.add(`theme-${ACTIVE_THEME.id}`);
    if (!FEAT.splitScreen) {
      document.body.classList.add("layout-centered");
    }

    // Hide/show tier-gated sections
    const setHidden = (id, shouldHide) => {
      const el = $(id);
      if (el) el.hidden = shouldHide;
    };
    setHidden("sec-gift", !FEAT.gift);
    setHidden("sec-rsvp", !FEAT.rsvp);
    setHidden("sec-story", !FEAT.loveStory);
    setHidden("sec-stream", !FEAT.liveStream);
    setHidden("btnOpenShareModal", !FEAT.shareGenerator);

    // Hide corresponding floating nav links for gated sections
    document.querySelectorAll(".floating-nav a").forEach((a) => {
      const href = a.getAttribute("href");
      if (href === "#sec-gift" && !FEAT.gift) a.hidden = true;
      if (href === "#sec-rsvp" && !FEAT.rsvp) a.hidden = true;
    });

    // Live Preview Switcher Bar when opened with ?preview=1
    const isPreview = URL_PARAMS.get("preview") === "1";
    const bar = $("previewBar");
    if (isPreview && bar && CATALOG && CATALOG.themes) {
      bar.hidden = false;
      document.body.classList.add("has-preview-bar");

      const pillsWrap = $("previewPills");
      if (pillsWrap) {
        pillsWrap.innerHTML = "";
        CATALOG.themes.forEach((t) => {
          const a = document.createElement("a");
          a.className = "preview-pill" + (t.id === ACTIVE_THEME.id ? " is-active" : "");
          const nextParams = new URLSearchParams(window.location.search);
          nextParams.set("theme", t.id);
          nextParams.set("preview", "1");
          a.href = `undangan.html?${nextParams.toString()}`;
          a.textContent = `${t.name.split(" ")[0]} · ${t.priceDisplay}`;
          pillsWrap.appendChild(a);
        });
      }

      const orderBtn = $("previewOrderBtn");
      if (orderBtn) {
        orderBtn.href = `index.html?select=${encodeURIComponent(ACTIVE_THEME.id)}#katalog`;
      }
    }
  }

  function renderLoveStoryAndStream() {
    if (FEAT.loveStory && Array.isArray(CFG.loveStory)) {
      const wrap = $("storyTimeline");
      if (wrap) {
        wrap.innerHTML = "";
        CFG.loveStory.forEach((item) => {
          const node = document.createElement("article");
          node.className = "story-node reveal";
          const yr = document.createElement("span");
          yr.className = "story-year";
          yr.textContent = item.year;
          const h3 = document.createElement("h3");
          h3.textContent = item.title;
          const p = document.createElement("p");
          p.textContent = item.text;
          node.append(yr, h3, p);
          wrap.appendChild(node);
        });
      }
    }

    if (FEAT.liveStream && CFG.liveStream) {
      setText("streamPlatform", CFG.liveStream.platform);
      setText("streamTime", CFG.liveStream.time);
      setText("streamNote", CFG.liveStream.note);
      setAttr("streamUrl", "href", CFG.liveStream.url);
      setText("streamDressCode", CFG.liveStream.dressCode);
    }
  }

  /* ========================================================================
     1. HYDRATE CONTENT FROM CONFIG & ?to= GUEST PARAMETER
     ======================================================================== */
  function hydrateContent() {
    const { couple, groom, bride, verse, media, footer } = CFG;
    const coupleLabel = `${couple.groomShort} & ${couple.brideShort}`;

    document.title = `Pawiwahan — ${coupleLabel} (${ACTIVE_THEME.name})`;

    // Desktop left showcase
    setAttr("leftPanelImg", "src", media.leftPanel);
    setText("leftDate", couple.dateDisplay);
    setText("leftCoupleTitle", coupleLabel);
    setText("leftQuote", `“${couple.leftQuote}”`);

    // Cover screen
    setAttr("coverPreviewImg", "src", media.coverPreview);
    setText("coverCoupleNames", coupleLabel);
    setText("coverDate", couple.dateDisplay);

    const params = new URLSearchParams(window.location.search);
    const rawGuest = (params.get("to") || params.get("kepada") || "").trim();
    const guestName = rawGuest ? rawGuest.slice(0, 80) : "Tamu Undangan";
    setText("guestName", guestName);

    // Pre-fill RSVP name if guest param exists
    if (rawGuest) {
      const nameInput = $("inputName");
      if (nameInput) nameInput.value = guestName;
    }

    // Hero
    setText("heroNames", coupleLabel);
    setText("heroDate", couple.dateDisplay);
    initHeroSlides(media.heroSlides);

    // Verse
    setText("verseSanskrit", `“${verse.sanskrit}”`);
    setText("verseTranslation", verse.translation);
    setText("verseSource", verse.source);

    // Groom
    setAttr("groomPhoto", "src", groom.photo);
    setText("groomNickname", groom.nickname);
    setText("groomFullName", groom.fullName);
    setText("groomOrder", groom.childOrder);
    setText("groomParents", groom.parents);
    setText("groomOrigin", groom.origin);
    setAttr("groomIg", "href", groom.instagram);
    setText("groomIgHandle", groom.instagramHandle);

    // Bride
    setAttr("bridePhoto", "src", bride.photo);
    setText("brideNickname", bride.nickname);
    setText("brideFullName", bride.fullName);
    setText("brideOrder", bride.childOrder);
    setText("brideParents", bride.parents);
    setText("brideOrigin", bride.origin);
    setAttr("brideIg", "href", bride.instagram);
    setText("brideIgHandle", bride.instagramHandle);

    // Events (1 event for Sari, all events for higher tiers)
    const backdrop = $("eventsBackdrop");
    if (backdrop) backdrop.style.backgroundImage = `url('${media.eventBackdrop}')`;
    const activeEvents = FEAT.multiEvent ? CFG.events : CFG.events.slice(0, 1);
    renderEvents(activeEvents);

    // Love Story & Live Stream (Agung tier)
    renderLoveStoryAndStream();

    // Countdown & strip
    setText("countdownDateLabel", couple.dateDisplay);
    const activeGallery = media.gallery.slice(0, FEAT.galleryLimit || media.gallery.length);
    renderPhotoStrip(activeGallery);

    // Gallery
    renderGallery(activeGallery);

    // Gifts
    if (FEAT.gift) {
      renderGifts(CFG.gifts, CFG.giftAddress);
    }

    // Closing & Footer
    setAttr("closingImg", "src", media.closingBackdrop);
    setText("footerNote", footer.note);
    setText("closingNames", coupleLabel);
    setText("footerBrand", footer.brand);
  }

  /* ========================================================================
     2. FALLING GOLDEN PETALS ON COVER SCREEN
     ======================================================================== */
  let petalsAnimId = null;

  function initPetals() {
    if (!FEAT.splitScreen) return; // Falling petals reserved for Utama & Agung luxury tiers
    const canvas = $("petalsCanvas");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = canvas.width = rect.width;
      height = canvas.height = rect.height;
    }

    resize();
    window.addEventListener("resize", resize);

    const petals = Array.from({ length: 18 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 4 + Math.random() * 5,
      speedY: 0.45 + Math.random() * 0.65,
      speedX: -0.3 + Math.random() * 0.6,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.025,
      opacity: 0.25 + Math.random() * 0.35,
    }));

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (const p of petals) {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.angle) * 0.25;
        p.angle += p.spin;

        if (p.y > height + 16) {
          p.y = -16;
          p.x = Math.random() * width;
        }
        if (p.x > width + 16) p.x = -16;
        if (p.x < -16) p.x = width + 16;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = `rgba(176, 141, 87, ${p.opacity})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.35, p.r * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      petalsAnimId = requestAnimationFrame(draw);
    }

    draw();
  }

  /* ========================================================================
     3. AUDIO CONTROLLER (CUSTOM MP3 OR BALINESE PELOG AMBIENT FALLBACK)
     ======================================================================== */
  class AmbientAudioController {
    constructor(mp3Url) {
      this.mp3Url = (mp3Url || "").trim();
      this.isPlaying = false;
      this.audioEl = null;
      this.ctx = null;
      this.timer = null;

      if (this.mp3Url) {
        this.audioEl = new Audio(this.mp3Url);
        this.audioEl.loop = true;
        this.audioEl.volume = 0.55;
      }
    }

    start() {
      if (this.isPlaying) return;
      this.isPlaying = true;
      this.updateFab(true);

      if (this.audioEl) {
        this.audioEl.play().catch(() => {
          // Browser blocked autoplay or missing file; fallback to Web Audio
          this.startSynth();
        });
      } else {
        this.startSynth();
      }
    }

    stop() {
      if (!this.isPlaying) return;
      this.isPlaying = false;
      this.updateFab(false);

      if (this.audioEl) {
        this.audioEl.pause();
      }
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      if (this.ctx && this.ctx.state === "running") {
        this.ctx.suspend().catch(() => {});
      }
    }

    toggle() {
      if (this.isPlaying) this.stop();
      else this.start();
    }

    startSynth() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }

      // Balinese Pelog-inspired soothing pentatonic frequencies (Hz)
      const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
      const pattern = [0, 2, 4, 3, 5, 4, 2, 1];
      let step = 0;

      const playNote = () => {
        if (!this.isPlaying || !this.ctx) return;
        const now = this.ctx.currentTime;
        const freq = scale[pattern[step % pattern.length]];
        step += 1;

        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);

        overtone.type = "triangle";
        overtone.frequency.setValueAtTime(freq * 2, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

        const overGain = this.ctx.createGain();
        overGain.gain.setValueAtTime(0.008, now);

        osc.connect(gain);
        overtone.connect(overGain);
        overGain.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        overtone.start(now);
        osc.stop(now + 2.5);
        overtone.stop(now + 2.5);
      };

      playNote();
      this.timer = setInterval(playNote, 1850);
    }

    updateFab(playing) {
      const fab = $("audioFab");
      if (!fab) return;
      fab.classList.toggle("is-playing", playing);
      fab.setAttribute("aria-pressed", String(playing));
      const onIcon = fab.querySelector(".icon-sound-on");
      const offIcon = fab.querySelector(".icon-sound-off");
      if (onIcon) onIcon.toggleAttribute("hidden", !playing);
      if (offIcon) offIcon.toggleAttribute("hidden", playing);
    }
  }

  const audioCtrl = new AmbientAudioController(CFG.musicUrl);

  /* ========================================================================
     4. COVER OPEN ACTION
     ======================================================================== */
  function initCoverOpen() {
    const btn = $("btnOpenInvitation");
    const cover = $("coverScreen");
    const fab = $("audioFab");
    const nav = $("floatingNav");

    if (!btn || !cover) return;

    btn.addEventListener("click", () => {
      cover.classList.add("is-opened");
      document.body.classList.remove("is-locked");

      if (fab && FEAT.music) fab.hidden = false;
      if (nav && FEAT.floatingNav) nav.hidden = false;

      if (FEAT.music) audioCtrl.start();

      // Stop cover petals animation after curtain lifts
      setTimeout(() => {
        if (petalsAnimId) cancelAnimationFrame(petalsAnimId);
        cover.hidden = true;
      }, 900);
    });

    if (fab) {
      fab.addEventListener("click", () => audioCtrl.toggle());
    }
  }

  /* ========================================================================
     5. HERO SLIDESHOW
     ======================================================================== */
  function initHeroSlides(slides) {
    const container = $("heroSlides");
    if (!container || !slides || !slides.length) return;

    const nodes = slides.map((url, idx) => {
      const div = document.createElement("div");
      div.className = "hero-slide" + (idx === 0 ? " is-active" : "");
      div.style.backgroundImage = `url('${url}')`;
      container.appendChild(div);
      return div;
    });

    if (nodes.length < 2) return;
    let current = 0;
    setInterval(() => {
      nodes[current].classList.remove("is-active");
      current = (current + 1) % nodes.length;
      nodes[current].classList.add("is-active");
    }, 5500);
  }

  /* ========================================================================
     6. EVENTS RENDERER & .ICS CALENDAR GENERATOR
     ======================================================================== */
  function downloadICS(ev) {
    const coupleLabel = `${CFG.couple.groomShort} & ${CFG.couple.brideShort}`;
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Pawiwahan Digital//ID",
      "BEGIN:VEVENT",
      `DTSTART:${ev.startISO}`,
      `DTEND:${ev.endISO}`,
      `SUMMARY:${ev.title} — ${coupleLabel}`,
      `LOCATION:${ev.venue}, ${ev.address}`,
      `DESCRIPTION:Undangan ${ev.title} ${coupleLabel}. Mohon doa restu.`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ev.title.toLowerCase().replace(/\s+/g, "-")}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("File kalender (.ics) diunduh");
  }

  function renderEvents(events) {
    const list = $("eventsList");
    if (!list) return;
    list.innerHTML = "";

    events.forEach((ev) => {
      const card = document.createElement("article");
      card.className = "event-card reveal";

      const dateCol = document.createElement("div");
      dateCol.className = "event-date-col";
      dateCol.innerHTML = `
        <span class="ev-dayname"></span>
        <span class="ev-day"></span>
        <span class="ev-month"></span>
        <span class="ev-year"></span>
      `;
      dateCol.querySelector(".ev-dayname").textContent = ev.dayName;
      dateCol.querySelector(".ev-day").textContent = ev.day;
      dateCol.querySelector(".ev-month").textContent = ev.month;
      dateCol.querySelector(".ev-year").textContent = ev.year;

      const detailCol = document.createElement("div");
      detailCol.className = "event-detail-col";

      const title = document.createElement("h3");
      title.className = "event-title";
      title.textContent = ev.title;

      const timeRow = document.createElement("div");
      timeRow.className = "event-meta-row";
      timeRow.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg><span></span>`;
      timeRow.querySelector("span").textContent = ev.time;

      const locRow = document.createElement("div");
      locRow.className = "event-meta-row";
      locRow.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg><span></span>`;
      locRow.querySelector("span").textContent = `${ev.venue} — ${ev.address}`;

      const actions = document.createElement("div");
      actions.className = "event-actions";

      const mapLink = document.createElement("a");
      mapLink.className = "btn-event-pill primary";
      mapLink.href = ev.mapsUrl;
      mapLink.target = "_blank";
      mapLink.rel = "noopener noreferrer";
      mapLink.textContent = "Petunjuk Arah →";

      actions.append(mapLink);
      if (FEAT.calendarICS) {
        const calBtn = document.createElement("button");
        calBtn.type = "button";
        calBtn.className = "btn-event-pill secondary";
        calBtn.textContent = "+ Kalender";
        calBtn.addEventListener("click", () => downloadICS(ev));
        actions.append(calBtn);
      }
      detailCol.append(title, timeRow, locRow, actions);
      card.append(dateCol, detailCol);
      list.appendChild(card);
    });
  }

  /* ========================================================================
     7. COUNTDOWN TIMER
     ======================================================================== */
  function initCountdown() {
    const target = new Date(CFG.couple.dateISO).getTime();

    function update() {
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      setText("cdDays", String(days).padStart(2, "0"));
      setText("cdHours", String(hours).padStart(2, "0"));
      setText("cdMinutes", String(mins).padStart(2, "0"));
      setText("cdSeconds", String(secs).padStart(2, "0"));
    }

    update();
    setInterval(update, 1000);
  }

  /* ========================================================================
     8. PHOTO STRIP, GALLERY & LIGHTBOX
     ======================================================================== */
  let lightboxIndex = 0;

  function renderPhotoStrip(gallery) {
    const strip = $("photoStrip");
    if (!strip) return;
    strip.innerHTML = "";

    gallery.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "strip-item";
      btn.setAttribute("aria-label", `Lihat foto: ${item.caption}`);
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.caption;
      img.loading = "lazy";
      btn.appendChild(img);
      if (FEAT.lightbox) {
        btn.addEventListener("click", () => openLightbox(idx));
      } else {
        btn.style.cursor = "default";
      }
      strip.appendChild(btn);
    });
  }

  function renderGallery(gallery) {
    const grid = $("galleryGrid");
    if (!grid) return;
    grid.innerHTML = "";

    gallery.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      // Make the 3rd and 6th photos span 2 columns when 6 photos are shown
      const isWide = gallery.length >= 6 && (idx === 2 || idx === 5);
      btn.className = "gallery-tile reveal" + (isWide ? " is-wide" : "");
      btn.setAttribute("aria-label", `Perbesar: ${item.caption}`);
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.caption;
      img.loading = "lazy";
      btn.appendChild(img);
      if (FEAT.lightbox) {
        btn.addEventListener("click", () => openLightbox(idx));
      } else {
        btn.style.cursor = "default";
      }
      grid.appendChild(btn);
    });
  }

  function openLightbox(idx) {
    const lb = $("lightbox");
    if (!lb) return;
    lightboxIndex = idx;
    updateLightbox();
    lb.hidden = false;
  }

  function closeLightbox() {
    const lb = $("lightbox");
    if (lb) lb.hidden = true;
  }

  function updateLightbox() {
    const gallery = CFG.media.gallery;
    const item = gallery[lightboxIndex];
    if (!item) return;
    setAttr("lbImage", "src", item.src);
    setAttr("lbImage", "alt", item.caption);
    setText("lbCaption", item.caption);
  }

  function initLightbox() {
    const lb = $("lightbox");
    if (!lb) return;

    $("lbClose").addEventListener("click", closeLightbox);
    $("lbPrev").addEventListener("click", () => {
      lightboxIndex = (lightboxIndex - 1 + CFG.media.gallery.length) % CFG.media.gallery.length;
      updateLightbox();
    });
    $("lbNext").addEventListener("click", () => {
      lightboxIndex = (lightboxIndex + 1) % CFG.media.gallery.length;
      updateLightbox();
    });

    lb.addEventListener("click", (e) => {
      if (e.target === lb) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") $("lbPrev").click();
      if (e.key === "ArrowRight") $("lbNext").click();
    });
  }

  /* ========================================================================
     9. AMPLOP DIGITAL (GIFT DRAWER + COPY TO CLIPBOARD)
     ======================================================================== */
  function renderGifts(gifts, giftAddress) {
    const cardsEl = $("bankCards");
    const addrEl = $("giftAddressCard");
    if (!cardsEl) return;

    cardsEl.innerHTML = "";
    gifts.forEach((g) => {
      const card = document.createElement("div");
      card.className = `bank-card theme-${g.theme || "gold"}`;

      card.innerHTML = `
        <div class="bank-card-top">
          <span class="bank-name"></span>
          <span class="bank-chip" aria-hidden="true"></span>
        </div>
        <div class="bank-number"></div>
        <div class="bank-card-foot">
          <span class="bank-holder"></span>
          <button type="button" class="btn-copy">Salin</button>
        </div>
      `;
      card.querySelector(".bank-name").textContent = g.bank;
      card.querySelector(".bank-number").textContent = g.accountNumber;
      card.querySelector(".bank-holder").textContent = `a.n. ${g.accountHolder}`;

      card.querySelector(".btn-copy").addEventListener("click", () => {
        copyText(g.accountNumber, `Nomor rekening ${g.bank} disalin`);
      });

      cardsEl.appendChild(card);
    });

    if (addrEl && giftAddress) {
      addrEl.innerHTML = `
        <h4></h4>
        <p></p>
        <button type="button" class="btn-copy">Salin Alamat</button>
      `;
      addrEl.querySelector("h4").textContent = giftAddress.label;
      addrEl.querySelector("p").textContent = `${giftAddress.recipient} — ${giftAddress.address}`;
      addrEl.querySelector(".btn-copy").addEventListener("click", () => {
        copyText(`${giftAddress.recipient}, ${giftAddress.address}`, "Alamat pengiriman kado disalin");
      });
    }

    const toggleBtn = $("btnToggleGift");
    const drawer = $("giftDrawer");
    if (toggleBtn && drawer) {
      toggleBtn.addEventListener("click", () => {
        const willOpen = drawer.hidden;
        drawer.hidden = !willOpen;
        toggleBtn.setAttribute("aria-expanded", String(willOpen));
        toggleBtn.querySelector("span").textContent = willOpen ? "Tutup Rekening" : "Kirim Hadiah";
      });
    }
  }

  /* ========================================================================
     10. RSVP & GUESTBOOK (LOCALSTORAGE + OPTIONAL API ENDPOINT)
     ======================================================================== */
  function loadWishes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {
      // ignore storage errors
    }
    return JSON.parse(JSON.stringify(CFG.initialWishes || []));
  }

  function saveWishes(wishes) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    } catch (_) {
      // ignore storage quota errors
    }
  }

  function formatRelativeTime(iso) {
    const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (diffSec < 60) return "Baru saja";
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins} menit lalu`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} jam lalu`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days} hari lalu`;
    return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  }

  let wishesState = loadWishes();

  function renderWishes() {
    const list = $("wishesList");
    const sortVal = $("sortWishes") ? $("sortWishes").value : "newest";
    if (!list) return;

    // Update live stats
    const attendingCount = wishesState.filter((w) => w.attendance === "hadir").length;
    const absentCount = wishesState.filter((w) => w.attendance === "tidak_hadir").length;
    setText("statAttending", String(attendingCount));
    setText("statAbsent", String(absentCount));
    setText("statTotal", String(wishesState.length));
    setText("guestbookCount", `${wishesState.length} Ucapan`);

    const sorted = [...wishesState].sort((a, b) => {
      const ta = new Date(a.createdAt).getTime();
      const tb = new Date(b.createdAt).getTime();
      return sortVal === "newest" ? tb - ta : ta - tb;
    });

    list.innerHTML = "";

    sorted.forEach((wish) => {
      const item = document.createElement("article");
      item.className = "wish-item";

      const head = document.createElement("div");
      head.className = "wish-head";

      const avatar = document.createElement("div");
      avatar.className = "wish-avatar";
      avatar.textContent = (wish.name || "?").trim().charAt(0).toUpperCase();

      const meta = document.createElement("div");
      meta.className = "wish-meta";

      const nameRow = document.createElement("div");
      nameRow.className = "wish-name";
      const nameSpan = document.createElement("span");
      nameSpan.textContent = wish.name;

      const badge = document.createElement("span");
      badge.className = `badge ${wish.attendance}`;
      badge.textContent =
        wish.attendance === "hadir"
          ? `Hadir${wish.guests ? ` (${wish.guests})` : ""}`
          : "Berhalangan";

      nameRow.append(nameSpan, badge);

      const time = document.createElement("div");
      time.className = "wish-time";
      time.textContent = formatRelativeTime(wish.createdAt);

      meta.append(nameRow, time);
      head.append(avatar, meta);

      const text = document.createElement("p");
      text.className = "wish-text";
      text.textContent = wish.message;

      const replyToggle = document.createElement("button");
      replyToggle.type = "button";
      replyToggle.className = "btn-reply-toggle";
      replyToggle.textContent = "Balas";

      item.append(head, text, replyToggle);

      // Existing replies
      if (Array.isArray(wish.replies) && wish.replies.length > 0) {
        const repliesBox = document.createElement("div");
        repliesBox.className = "wish-replies";
        wish.replies.forEach((r) => {
          const rEl = document.createElement("div");
          rEl.className = "reply-item";
          const rStrong = document.createElement("strong");
          rStrong.textContent = r.name;
          const rBody = document.createElement("p");
          rBody.textContent = r.message;
          rEl.append(rStrong, rBody);
          repliesBox.appendChild(rEl);
        });
        item.appendChild(repliesBox);
      }

      // Inline reply form
      replyToggle.addEventListener("click", () => {
        const existing = item.querySelector(".reply-form");
        if (existing) {
          existing.remove();
          return;
        }
        const rf = document.createElement("form");
        rf.className = "reply-form";
        rf.innerHTML = `
          <input type="text" placeholder="Nama Anda" maxlength="60" required />
          <textarea rows="2" placeholder="Tulis balasan..." maxlength="300" required></textarea>
          <button type="submit">Kirim Balasan</button>
        `;
        rf.addEventListener("submit", (e) => {
          e.preventDefault();
          const rName = rf.querySelector("input").value.trim();
          const rMsg = rf.querySelector("textarea").value.trim();
          if (!rName || !rMsg) return;

          const target = wishesState.find((w) => w.id === wish.id);
          if (target) {
            target.replies = target.replies || [];
            target.replies.push({
              id: "r-" + Date.now(),
              name: rName,
              message: rMsg,
              createdAt: new Date().toISOString(),
            });
            saveWishes(wishesState);
            renderWishes();
            showToast("Balasan terkirim");
          }
        });
        item.appendChild(rf);
      });

      list.appendChild(item);
    });
  }

  function initRSVP() {
    const form = $("rsvpForm");
    const sortSel = $("sortWishes");
    const guestGroup = $("guestCountGroup");
    const errorEl = $("formError");

    if (!form) return;

    // Toggle guest count visibility based on attendance
    form.querySelectorAll('input[name="attendance"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        if (guestGroup) {
          guestGroup.hidden = radio.value === "tidak_hadir" && radio.checked;
        }
      });
    });

    if (sortSel) {
      sortSel.addEventListener("change", renderWishes);
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (errorEl) errorEl.hidden = true;

      const name = $("inputName").value.trim();
      const message = $("inputMessage").value.trim();
      const attendanceRadio = form.querySelector('input[name="attendance"]:checked');
      const attendance = attendanceRadio ? attendanceRadio.value : "hadir";
      const guests = attendance === "hadir" ? Number($("inputGuests").value || 1) : 0;

      if (!name || !message) {
        if (errorEl) {
          errorEl.textContent = "Mohon lengkapi nama dan ucapan terlebih dahulu.";
          errorEl.hidden = false;
        }
        return;
      }

      const entry = {
        id: "w-" + Date.now(),
        name,
        attendance,
        guests,
        message,
        createdAt: new Date().toISOString(),
        replies: [],
      };

      wishesState.unshift(entry);
      saveWishes(wishesState);
      renderWishes();

      // Optional remote webhook sync if configured in config.js
      if (CFG.rsvpApiEndpoint) {
        try {
          await fetch(CFG.rsvpApiEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(entry),
          });
        } catch (_) {
          // Local copy already saved
        }
      }

      $("inputMessage").value = "";
      showToast("Suksma! Ucapan Anda telah tersimpan.");
    });

    renderWishes();
  }

  /* ========================================================================
     11. GUEST LINK GENERATOR MODAL
     ======================================================================== */
  function initShareModal() {
    const modal = $("shareModal");
    const openBtn = $("btnOpenShareModal");
    const closeBtn = $("closeShareModal");
    const input = $("shareGuestInput");
    const preview = $("shareUrlPreview");
    const copyLinkBtn = $("btnCopyGuestLink");
    const copyWaBtn = $("btnCopyWaText");

    if (!modal || !openBtn) return;

    function buildGuestUrl() {
      const base = window.location.origin + window.location.pathname;
      const next = new URLSearchParams();
      if (ACTIVE_THEME && ACTIVE_THEME.id && ACTIVE_THEME.id !== "utama") {
        next.set("theme", ACTIVE_THEME.id);
      }
      const name = input.value.trim();
      if (name) next.set("to", name);
      const qs = next.toString();
      return qs ? `${base}?${qs}` : base;
    }

    function updatePreview() {
      preview.textContent = buildGuestUrl();
    }

    openBtn.addEventListener("click", () => {
      updatePreview();
      modal.hidden = false;
      input.focus();
    });

    closeBtn.addEventListener("click", () => {
      modal.hidden = true;
    });

    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.hidden = true;
    });

    input.addEventListener("input", updatePreview);

    copyLinkBtn.addEventListener("click", () => {
      copyText(buildGuestUrl(), "Link undangan tamu disalin");
    });

    copyWaBtn.addEventListener("click", () => {
      const guest = input.value.trim() || "Bapak/Ibu/Saudara/i";
      const coupleLabel = `${CFG.couple.groomShort} & ${CFG.couple.brideShort}`;
      const url = buildGuestUrl();
      const waText = [
        `Om Swastyastu,`,
        `Kepada Yth. *${guest}*`,
        ``,
        `Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada Upacara Pawiwahan *${coupleLabel}*.`,
        ``,
        `Detail undangan digital:`,
        url,
        ``,
        `Atas kehadiran dan doa restunya, kami menghaturkan terima kasih.`,
        `Om Shanti, Shanti, Shanti Om.`,
      ].join("\n");
      copyText(waText, "Teks undangan WhatsApp disalin");
    });
  }

  /* ========================================================================
     12. SCROLL REVEAL & ACTIVE FLOATING NAV
     ======================================================================== */
  function initScrollReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    els.forEach((el) => observer.observe(el));

    // Highlight active section in floating nav
    const navLinks = document.querySelectorAll(".floating-nav a");
    const sections = Array.from(navLinks)
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = "#" + entry.target.id;
            navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === id));
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((s) => navObs.observe(s));
  }

  /* ========================================================================
     13. UTILITIES (CLIPBOARD & TOAST)
     ======================================================================== */
  let toastTimer = null;

  function showToast(msg) {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(successMsg);
    }
  }

  /* ========================================================================
     BOOT
     ======================================================================== */
  applyThemeAndPreviewBar();
  hydrateContent();
  initPetals();
  initCoverOpen();
  initCountdown();
  if (FEAT.lightbox) initLightbox();
  if (FEAT.rsvp) initRSVP();
  if (FEAT.shareGenerator) initShareModal();
  initScrollReveal();
})();
