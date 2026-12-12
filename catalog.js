(function () {
  "use strict";

  const CATALOG = window.CATALOG_CONFIG;
  if (!CATALOG || !Array.isArray(CATALOG.themes)) return;

  const $ = (id) => document.getElementById(id);

  // Hydrate studio identity
  const setText = (id, val) => {
    const el = $(id);
    if (el) el.textContent = val;
  };
  setText("studioName", CATALOG.studioName);
  setText("studioTagline", CATALOG.studioTagline);
  setText("footerStudio", CATALOG.studioName);

  /* ========================================================================
     1. RENDER 4-PACKAGE CATALOG CARDS
     ======================================================================== */
  function renderCatalog() {
    const grid = $("catalogGrid");
    if (!grid) return;
    grid.innerHTML = "";

    CATALOG.themes.forEach((t) => {
      const card = document.createElement("article");
      card.className =
        "pkg-card" +
        (t.featured ? " is-featured" : "") +
        (t.id === "agung" ? " is-dark" : "");

      // Thumbnail + badge (clean, no confusing unlabeled dots on photo)
      const thumb = document.createElement("div");
      thumb.className = "pkg-thumb";

      const img = document.createElement("img");
      img.src = t.previewImage;
      img.alt = `Pratinjau tema ${t.name}`;
      img.loading = "lazy";

      const badge = document.createElement("span");
      badge.className = "pkg-badge";
      badge.textContent = t.badge;

      thumb.append(img, badge);

      // Card body
      const body = document.createElement("div");
      body.className = "pkg-body";

      const tier = document.createElement("span");
      tier.className = "pkg-tier";
      tier.textContent = t.tier;

      const name = document.createElement("h3");
      name.className = "pkg-name";
      name.textContent = t.name;

      const price = document.createElement("div");
      price.className = "pkg-price";
      price.textContent = t.priceDisplay;

      // Clear labeled color palette strip inside card body
      const paletteRow = document.createElement("div");
      paletteRow.className = "pkg-palette";
      const dotsWrap = document.createElement("span");
      dotsWrap.className = "pkg-palette-dots";
      (t.swatches || []).forEach((hex) => {
        const dot = document.createElement("i");
        dot.style.background = hex;
        dotsWrap.appendChild(dot);
      });
      const paletteText = document.createElement("span");
      paletteText.className = "pkg-palette-label";
      paletteText.textContent = t.colorLabel || "";
      paletteRow.append(dotsWrap, paletteText);

      const summary = document.createElement("p");
      summary.className = "pkg-summary";
      summary.textContent = t.summary;

      const ul = document.createElement("ul");
      ul.className = "pkg-list";
      (t.highlights || []).forEach((h) => {
        const li = document.createElement("li");
        li.textContent = h;
        ul.appendChild(li);
      });

      const actions = document.createElement("div");
      actions.className = "pkg-actions";

      const demoLink = document.createElement("a");
      demoLink.className = "pkg-btn demo";
      demoLink.href = `undangan.html?theme=${encodeURIComponent(t.id)}&preview=1&to=Bli%20Made%20%26%20Keluarga`;
      demoLink.textContent = "Lihat Demo";

      const chooseBtn = document.createElement("button");
      chooseBtn.type = "button";
      chooseBtn.className = "pkg-btn choose";
      chooseBtn.textContent = "Pilih Paket";
      chooseBtn.addEventListener("click", () => openOrderModal(t.id));

      actions.append(demoLink, chooseBtn);
      body.append(tier, name, price, paletteRow, summary, ul, actions);
      card.append(thumb, body);
      grid.appendChild(card);
    });
  }

  /* ========================================================================
     2. RENDER FEATURE COMPARISON TABLE
     ======================================================================== */
  function renderComparison() {
    const tbody = $("compareBody");
    if (!tbody) return;

    const rows = [
      { label: "Cover + Nama Tamu Dinamis (?to=)", fn: () => true },
      { label: "Kutipan Rg Veda & Profil Mempelai", fn: () => true },
      { label: "Hitung Mundur & Google Maps", fn: () => true },
      { label: "Musik Latar Gamelan / MP3 Custom", fn: (f) => f.music },
      { label: "Multi Jadwal (Pawiwahan + Resepsi) & .ics", fn: (f) => f.multiEvent && f.calendarICS },
      { label: "Galeri Foto & Lightbox Zoom", fn: (f) => (f.lightbox ? `${f.galleryLimit} Foto + Zoom` : `${f.galleryLimit} Foto`) },
      { label: "Amplop Digital (Salin Rekening)", fn: (f) => f.gift },
      { label: "Ukiran Patra Punggel & Kori Agung Penuh", fn: (f) => f.ukiranFull },
      { label: "Desktop Split-Screen Showcase", fn: (f) => f.splitScreen },
      { label: "RSVP, Statistik Hadir & Buku Ucapan", fn: (f) => f.rsvp },
      { label: "Generator Link Tamu + Pesan WA", fn: (f) => f.shareGenerator },
      { label: "Kisah Cinta (Love Story Timeline)", fn: (f) => f.loveStory },
      { label: "Live Streaming & Info Dress Code", fn: (f) => f.liveStream },
    ];

    tbody.innerHTML = "";
    rows.forEach((row) => {
      const tr = document.createElement("tr");
      const tdLabel = document.createElement("td");
      tdLabel.textContent = row.label;
      tr.appendChild(tdLabel);

      CATALOG.themes.forEach((t) => {
        const td = document.createElement("td");
        if (t.featured) td.className = "col-featured";
        const val = row.fn(t.features);
        if (typeof val === "string") {
          td.textContent = val;
        } else if (val) {
          const span = document.createElement("span");
          span.className = "chk-yes";
          span.textContent = "✓";
          td.appendChild(span);
        } else {
          const span = document.createElement("span");
          span.className = "chk-no";
          span.textContent = "—";
          td.appendChild(span);
        }
        tr.appendChild(td);
      });

      tbody.appendChild(tr);
    });
  }

  /* ========================================================================
     3. ORDER MODAL & WHATSAPP CHECKOUT
     ======================================================================== */
  const modal = $("orderModal");
  const selectTheme = $("orderTheme");
  const priceDisplay = $("orderPriceDisplay");
  const orderForm = $("orderForm");
  const orderError = $("orderError");

  function populateThemeSelect() {
    if (!selectTheme) return;
    selectTheme.innerHTML = "";
    CATALOG.themes.forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = `${t.name} (${t.tier}) — ${t.priceDisplay}`;
      selectTheme.appendChild(opt);
    });
  }

  function updateModalPrice() {
    const chosen = CATALOG.themes.find((t) => t.id === selectTheme.value) || CATALOG.themes[0];
    if (priceDisplay && chosen) {
      priceDisplay.textContent = chosen.priceDisplay;
    }
  }

  function openOrderModal(themeId) {
    if (!modal) return;
    if (themeId && selectTheme) {
      selectTheme.value = themeId;
    }
    updateModalPrice();
    if (orderError) orderError.hidden = true;
    modal.hidden = false;
    const groomInput = $("orderGroom");
    if (groomInput) groomInput.focus();
  }

  function closeOrderModal() {
    if (modal) modal.hidden = true;
  }

  function buildOrderMessage() {
    const chosen = CATALOG.themes.find((t) => t.id === selectTheme.value) || CATALOG.themes[0];
    const groom = $("orderGroom").value.trim();
    const bride = $("orderBride").value.trim();
    const dateVal = $("orderDate").value;
    const note = $("orderNote").value.trim();

    if (!groom || !bride || !dateVal) {
      if (orderError) {
        orderError.textContent = "Mohon lengkapi nama kedua mempelai dan tanggal acara.";
        orderError.hidden = false;
      }
      return null;
    }

    if (orderError) orderError.hidden = true;

    const lines = [
      `Om Swastyastu ${CATALOG.studioName},`,
      `Saya ingin memesan undangan digital Pawiwahan:`,
      ``,
      `• *Paket:* ${chosen.name} (${chosen.tier})`,
      `• *Harga:* ${chosen.priceDisplay}`,
      `• *Mempelai:* ${groom} & ${bride}`,
      `• *Tanggal Acara:* ${dateVal}`,
    ];
    if (note) lines.push(`• *Catatan:* ${note}`);
    lines.push(``, `Mohon info langkah selanjutnya. Suksma!`);
    return lines.join("\n");
  }

  function initOrderModal() {
    populateThemeSelect();

    if (selectTheme) {
      selectTheme.addEventListener("change", updateModalPrice);
    }

    const headerCta = $("btnHeaderOrder");
    if (headerCta) {
      headerCta.addEventListener("click", () => openOrderModal("utama"));
    }

    const closeBtn = $("closeOrderModal");
    if (closeBtn) closeBtn.addEventListener("click", closeOrderModal);

    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeOrderModal();
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && !modal.hidden) closeOrderModal();
    });

    if (orderForm) {
      orderForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const msg = buildOrderMessage();
        if (!msg) return;
        const waUrl = `https://wa.me/${CATALOG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
        window.open(waUrl, "_blank", "noopener,noreferrer");
        showToast("Membuka WhatsApp pemesanan...");
      });
    }

    const copyBtn = $("btnCopyOrder");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const msg = buildOrderMessage();
        if (!msg) return;
        try {
          await navigator.clipboard.writeText(msg);
          showToast("Ringkasan pesanan disalin");
        } catch (_) {
          showToast("Gagal menyalin otomatis");
        }
      });
    }

    // Auto-open modal if returning from preview bar (?select=...)
    const params = new URLSearchParams(window.location.search);
    const preselect = params.get("select");
    if (preselect && CATALOG.themes.some((t) => t.id === preselect)) {
      openOrderModal(preselect);
    }
  }

  /* ========================================================================
     TOAST
     ======================================================================== */
  let toastTimer = null;
  function showToast(msg) {
    const t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-visible"), 2600);
  }

  /* ========================================================================
     BOOT
     ======================================================================== */
  renderCatalog();
  renderComparison();
  initOrderModal();
})();
