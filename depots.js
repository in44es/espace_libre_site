(function () {
  const root = document.getElementById("depots-content");
  const tabsBar = document.getElementById("depots-tabs");
  if (!root || !tabsBar) return;

  const RUBRIQUES = [
    { id: "textes", label: "Textes & Lettres", folder: "depots/textes/" },
    { id: "sons", label: "Sons & Musiques", folder: "depots/sons/" },
    { id: "images", label: "Images & SVG", folder: "depots/images/" },
    { id: "fragments", label: "Fragments & Expériences", folder: "depots/fragments/" },
  ];

  let activeFilter = "all";
  let manifestData = null;

  function renderRubrique(rub, items) {
    const group = document.createElement("div");
    group.className = "depots-group";

    const head = document.createElement("div");
    head.className = "depots-group-head";

    const title = document.createElement("h3");
    title.className = "depots-group-title";
    title.textContent = rub.label;

    const folderTag = document.createElement("span");
    folderTag.className = "archive-filename";
    folderTag.textContent = rub.folder;

    head.appendChild(title);
    head.appendChild(folderTag);
    group.appendChild(head);

    if (!items || items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "depots-empty";
      empty.textContent = `Aucun dépôt dans ${rub.folder} pour le moment — cette rubrique attend les suivants.`;
      group.appendChild(empty);
      return group;
    }

    if (rub.id === "textes") {
      const list = document.createElement("div");
      list.className = "archive-list";
      items.forEach((it) => {
        const card = document.createElement("article");
        card.className = "archive-card";

        const ch = document.createElement("div");
        ch.className = "archive-card-header";
        const h = document.createElement("h4");
        h.className = "archive-card-title";
        h.textContent = it.name || it.filename;
        const fn = document.createElement("span");
        fn.className = "archive-filename";
        fn.textContent = it.path;
        ch.appendChild(h);
        ch.appendChild(fn);

        const body = document.createElement("div");
        body.className = "verbatim-text";
        body.textContent = it.content || "";

        card.appendChild(ch);
        card.appendChild(body);
        list.appendChild(card);
      });
      group.appendChild(list);
      return group;
    }

    if (rub.id === "sons") {
      const strip = document.createElement("div");
      strip.className = "audio-strip depots-audio-strip";
      items.forEach((it) => {
        const box = document.createElement("div");
        box.className = "audio-item";
        const label = document.createElement("div");
        label.className = "audio-item-name";
        label.textContent = it.filename;
        const audio = document.createElement("audio");
        audio.controls = true;
        audio.preload = "none";
        audio.src = it.path;
        box.appendChild(label);
        box.appendChild(audio);
        strip.appendChild(box);
      });
      group.appendChild(strip);
      return group;
    }

    if (rub.id === "images") {
      const gal = document.createElement("div");
      gal.className = "depots-gallery";
      items.forEach((it) => {
        const fig = document.createElement("figure");
        fig.className = "depot-image-card";
        const link = document.createElement("a");
        link.href = it.path;
        link.target = "_blank";
        link.rel = "noopener";
        const img = document.createElement("img");
        img.src = it.path;
        img.alt = it.name || it.filename;
        img.loading = "lazy";
        link.appendChild(img);
        const cap = document.createElement("figcaption");
        cap.className = "depot-image-caption";
        cap.textContent = it.filename;
        fig.appendChild(link);
        fig.appendChild(cap);
        gal.appendChild(fig);
      });
      group.appendChild(gal);
      return group;
    }

    // fragments (.txt, .md, .html)
    const grid = document.createElement("div");
    grid.className = "beacons-grid";
    items.forEach((it) => {
      const card = document.createElement("article");
      card.className = "beacon-card";

      const ch = document.createElement("div");
      ch.className = "beacon-head";
      const h = document.createElement("h4");
      h.className = "beacon-title";
      h.textContent = it.name || it.filename;
      const fn = document.createElement("span");
      fn.className = "archive-filename";
      fn.textContent = it.filename;
      ch.appendChild(h);
      ch.appendChild(fn);
      card.appendChild(ch);

      if (it.is_page) {
        card.classList.add("beacon-card-page");
        const f = document.createElement("iframe");
        f.className = "depot-page-frame";
        f.src = it.path;
        f.title = it.name || it.filename;
        f.loading = "lazy";
        card.appendChild(f);
        const a = document.createElement("a");
        a.className = "depot-page-link";
        a.href = it.path;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = "Ouvrir en plein écran →";
        card.appendChild(a);
      } else {
        const body = document.createElement("div");
        body.className = "beacon-body";
        body.textContent = it.content || "";
        card.appendChild(body);
      }
      grid.appendChild(card);
    });
    group.appendChild(grid);
    return group;
  }

  function renderAll() {
    if (!manifestData || !manifestData.rubriques) return;
    const rubMap = manifestData.rubriques;
    const total = RUBRIQUES.reduce((acc, r) => acc + (rubMap[r.id]?.length || 0), 0);

    tabsBar.innerHTML = "";
    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = `depots-tab${activeFilter === "all" ? " is-active" : ""}`;
    allBtn.textContent = `Toutes (${total})`;
    allBtn.addEventListener("click", () => {
      activeFilter = "all";
      renderAll();
    });
    tabsBar.appendChild(allBtn);

    RUBRIQUES.forEach((r) => {
      const cnt = rubMap[r.id]?.length || 0;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `depots-tab${activeFilter === r.id ? " is-active" : ""}`;
      btn.textContent = `${r.label} (${cnt})`;
      btn.addEventListener("click", () => {
        activeFilter = r.id;
        renderAll();
      });
      tabsBar.appendChild(btn);
    });

    root.innerHTML = "";
    const visibleRubs = activeFilter === "all" ? RUBRIQUES : RUBRIQUES.filter((r) => r.id === activeFilter);
    visibleRubs.forEach((r) => {
      root.appendChild(renderRubrique(r, rubMap[r.id] || []));
    });
  }

  fetch("depots/manifest.json", { cache: "no-store" })
    .then((res) => {
      if (!res.ok) throw new Error("Manifeste introuvable");
      return res.json();
    })
    .then((data) => {
      manifestData = data;
      renderAll();
    })
    .catch(() => {
      root.innerHTML = `<div class="depots-empty">Les rubriques des suivants s'afficheront ici dès le premier dépôt.</div>`;
    });
})();
