"use strict";
(() => {
  const { catalog, categories, trace, defaults, names, edges, points } = Algo;
  const $ = (id) => document.getElementById(id),
    all = (q) => Array.from(document.querySelectorAll(q));
  const paths = {
    chart: "M4 20V9M10 20V4M16 20V12M22 20V7",
    split: "M3 4h18v16H3zM12 4v16",
    cap: "M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7",
    moon: "M21 13a9 9 0 1 1-10-10 8 8 0 0 0 10 10Z",
    sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M19 5l-1 1M6 18l-1 1",
    keys: "M2 5h20v14H2zM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8",
    help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17h.1",
    shuffle:
      "M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3M14 9q2-3 4-3h3m-3-3 3 3-3 3",
    edit: "M14 5l5 5M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1z",
    code: "M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16",
    pulse: "M2 12h5l3-9 4 18 3-9h5",
    copy: "M9 9h12v12H9zM15 5V3H3v12h2",
    reset: "M3 11a9 9 0 1 1 2 7M3 4v7h7",
    prev: "M5 5v14M19 5 9 12l10 7z",
    next: "M19 5v14M5 5l10 7-10 7z",
    play: "M6 4l13 8-13 8Z",
    pause: "M6 5h4v14H6zM14 5h4v14h-4z",
    speed: "M3 18a10 10 0 1 1 18 0H3M12 14l5-6",
    menu: "M3 6h18M3 12h18M3 18h18",
    close: "M5 5l14 14M5 19 19 5",
    info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5M12 8h.1",
    bubble:
      "M10 15a4 4 0 1 1-8 0 4 4 0 1 1 8 0M20 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0M20 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
    merge: "M4 20v-4c0-5 8-4 8-10v-3m-4 4 4-4 4 4M20 20v-4q0-3-4-4",
    quick: "M14 2 4 14h7l-1 8 10-12h-7z",
    binary: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
    bfs: "M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4",
    dfs: "M4 4v16h13M4 7h9v7h7M17 11l3 3-3 3M14 17l3 3-3 3",
    dijkstra:
      "M8 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M16 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M8 6h9a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h9",
    astar: "M12 2l3 7 7 .5-5.4 5 1.7 7L12 18l-6.3 3.5 1.7-7-5.4-5L9 9z",
    mst: "M4 4h5v5H4zM15 3h5v5h-5zM9 16h5v5H9zM7 9l4 7M18 8l-5 8",
    fib: "M3 4v16h18M7 16q8 0 12-12",
    bag: "M5 21V9q0-5 7-5t7 5v12zM9 4V2h6v2M8 21v-8h8v8M8 16h8",
  };
  function icon(key, n = 18) {
    return (
      '<svg width="' +
      n +
      '" height="' +
      n +
      '" viewBox="0 0 24 24" stroke="currentColor" fill="' +
      (["play", "pause"].includes(key) ? "currentColor" : "none") +
      '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
      paths[key] +
      '"/></svg>'
    );
  }
  all("[data-icon]").forEach((b) =>
    b.insertAdjacentHTML("afterbegin", icon(b.dataset.icon)),
  );
  const options = Object.keys(catalog),
    families = [
      ["bubble", "merge", "quick"],
      ["bfs", "dfs"],
      ["dijkstra", "astar"],
    ];
  const family = (id) => families.find((f) => f.includes(id));
  let id = "bubble",
    other = "merge",
    mode = "viz",
    data = defaults(),
    timer = null,
    pos = 0,
    traces = [],
    last = 0;
  const group = () => catalog[id][0],
    cmp = () => mode === "compare";
  function topics() {
    $("list").innerHTML = categories
      .map((section, i) => {
        const items = options.filter(
          (k) => catalog[k][0] === i && (!cmp() || family(k)),
        );
        return items.length
          ? "<h3>" +
              section +
              "</h3>" +
              items
                .map(
                  (k) =>
                    '<button data-id="' +
                    k +
                    '" class="' +
                    (id === k ? "on" : "") +
                    '" aria-pressed="' +
                    (id === k) +
                    '">' +
                    icon(k) +
                    catalog[k][1] +
                    "</button>",
                )
                .join("")
          : "";
      })
      .join("");
    all("[data-id]").forEach(
      (b) =>
        (b.onclick = () => {
          id = b.dataset.id;
          menu(false);
          if (mode === "quiz") {
            quizIndex = options.indexOf(id);
            score = 0;
            answered = 0;
          }
          build();
        }),
    );
  }
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1040 && !$("shade").hidden) menu(false);
  });
  function menu(open) {
    document.querySelector("aside").classList.toggle("open", open);
    $("shade").hidden = !open;
    if (open) stop();
  }
  $("menu").onclick = () => menu(true);
  $("shade").onclick = () => menu(false);
  all("[data-mode]").forEach(
    (b) =>
      (b.onclick = () => {
        mode = b.dataset.mode;
        if (mode === "quiz") {
          quizIndex = options.indexOf(id);
          score = 0;
          answered = 0;
        }
        build();
      }),
  );
  function code() {
    $("code").innerHTML = catalog[id][5]
      .split("\n")
      .map(
        (line, i) =>
          "<div><i>" +
          (i + 1) +
          "</i>" +
          line
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(
              /\b(for|to|down|if|while|else|return|break|not|in|and|or|false|true)\b/g,
              "<b>$1</b>",
            ) +
          "</div>",
      )
      .join("");
  }
  function board(k, i) {
    const title = cmp()
      ? '<select aria-label="Algoritma ' +
        (i + 1) +
        '">' +
        family(k)
          .map(
            (x) =>
              '<option value="' +
              x +
              '" ' +
              (x === k ? "selected" : "") +
              ">" +
              catalog[x][1] +
              "</option>",
          )
          .join("") +
        "</select>"
      : '<div class="legend"><span><i></i>' +
        (group() === 2 ? "Simpul" : id === "bag" ? "Tabel" : "Data") +
        '</span><span><i class="hot"></i>' +
        (group() === 0 ? "Diproses" : "Aktif") +
        '</span><span><i class="done"></i>' +
        (group() === 0 ? "Terurut" : group() === 2 ? "Dikunjungi" : "Hasil") +
        "</span></div>";
    return (
      '<article class="board"><div class="cardtitle">' +
      title +
      '<span class="meta"></span></div><div class="scene"></div><div class="explainer">' +
      icon("info", 19) +
      '<span></span></div><div class="extra"></div></article>'
    );
  }
  function build() {
    stop();
    pos = 0;
    if (cmp() && !family(id)) id = "bubble";
    if (cmp() && (id === other || !family(id).includes(other)))
      other = family(id).find((k) => k !== id);
    topics();
    all("[data-mode]").forEach((b) => {
      b.classList.toggle("on", mode === b.dataset.mode);
      b.setAttribute("aria-pressed", mode === b.dataset.mode);
    });
    $("lab").hidden = mode === "quiz";
    $("quiz").hidden = mode !== "quiz";
    document.querySelector(".actions").hidden = mode === "quiz";
    $("lab").classList.toggle("compare", cmp());
    $("tag").textContent = categories[group()];
    $("name").textContent = cmp() ? "Bandingkan algoritma" : catalog[id][1];
    $("desc").textContent = cmp()
      ? "Input sama, satu kontrol waktu. Jumlah langkah mengikuti animasi, bukan durasi komputasi."
      : catalog[id][2];
    if (mode === "quiz") {
      renderQuiz();
      return;
    }
    const ids = cmp() ? [id, other] : [id];
    traces = ids.map((k) => trace(k, data));
    last = Math.max(...traces.map((t) => t.length)) - 1;
    $("seek").max = last;
    $("boards").innerHTML = ids.map(board).join("");
    all("#boards select").forEach(
      (b, i) =>
        (b.onchange = () => {
          const value = b.value;
          if (i) {
            if (value === id) id = other;
            other = value;
          } else {
            if (value === other) other = id;
            id = value;
          }
          build();
        }),
    );
    code();
    render();
  }
  function drawBars(el, f) {
    const max = id === "fib" ? Math.max(...f.a) : 100;
    if (el.querySelectorAll(".bar").length !== f.a.length)
      el.innerHTML =
        '<div class="bars ' +
        (f.a.length > 13 ? "dense" : "") +
        '">' +
        f.a
          .map(
            (_, i) => '<div class="bar"><b></b><small>' + i + "</small></div>",
          )
          .join("") +
        "</div>";
    el.querySelectorAll(".bar").forEach((bar, i) => {
      bar.style.height = Math.max(1, (100 * f.a[i]) / max) + "%";
      bar.className =
        "bar " +
        (f.active.includes(i)
          ? "active"
          : f.fixed.includes(i)
            ? "done"
            : f.range && (i < f.range[0] || i > f.range[1])
              ? "muted"
              : "");
      bar.firstChild.textContent = f.a[i];
    });
  }
  function graph(el, f, k) {
    const weighted = !["bfs", "dfs"].includes(k);
    let links = "",
      labels = "";
    edges.forEach(([u, v], i) => {
      const [x, y] = points[u],
        [a, b] = points[v],
        chosen = f.chosen.includes(i);
      links +=
        '<path d="M' +
        x +
        " " +
        y +
        "L" +
        a +
        " " +
        b +
        '" stroke="var(--' +
        (f.edge === i ? "accent" : chosen ? "brand" : "rule") +
        ')" stroke-width="' +
        (chosen ? 5 : 3) +
        '"/>';
      if (weighted)
        labels +=
          '<g transform="translate(' +
          (x + a) / 2 +
          " " +
          (y + b) / 2 +
          ')"><rect x="-14" y="-10" width="28" height="20" rx="6" fill="var(--paper)"/><text y="6" fill="var(--ink)">' +
          data.weights[i] +
          "</text></g>";
    });
    el.innerHTML =
      '<svg class="graph" viewBox="0 0 570 310" text-anchor="middle" role="img" aria-label="Graf delapan simpul">' +
      links +
      labels +
      points
        .map(
          ([x, y], i) =>
            '<circle cx="' +
            x +
            '" cy="' +
            y +
            '" r="21" fill="var(--' +
            (f.active.includes(i)
              ? "accent"
              : f.fixed.includes(i)
                ? "fixed"
                : "bar") +
            ')"/><text x="' +
            x +
            '" y="' +
            (y + 6) +
            '" fill="#0b2330">' +
            names[i] +
            "</text>",
        )
        .join("") +
      "</svg>";
  }
  function table(el, f) {
    el.innerHTML =
      '<div class="table"><table><tr><th>kg / nilai</th>' +
      Array.from(
        { length: data.capacity + 1 },
        (_, i) => "<th>" + i + "</th>",
      ).join("") +
      "</tr>" +
      [null, ...data.items]
        .map(
          (item, i) =>
            "<tr><th>" +
            (item ? item.join("/") : "–") +
            "</th>" +
            Array.from(
              { length: data.capacity + 1 },
              (_, c) =>
                '<td class="' +
                (i === f.row && c === f.col
                  ? f.result !== undefined
                    ? "current result"
                    : "current"
                  : f.table[i]?.[c] !== undefined
                    ? "filled"
                    : "") +
                '">' +
                (f.table[i]?.[c] ?? "·") +
                "</td>",
            ).join("") +
            "</tr>",
        )
        .join("") +
      "</table></div>";
    const cell = el.querySelector(".current"),
      panel = el.firstChild;
    panel.scrollLeft =
      cell.offsetLeft - panel.offsetLeft - panel.clientWidth / 2;
    panel.scrollTop = cell.offsetTop - panel.offsetTop - panel.clientHeight / 2;
  }
  function render() {
    const percent = Math.round((pos / last) * 100);
    $("seek").value = pos;
    $("percent").textContent = percent + "%";
    $("count").textContent = "Langkah " + (pos + 1) + " / " + (last + 1);
    $("prev").disabled = pos === 0;
    $("next").disabled = pos === last;
    all(".board").forEach((card, i) => {
      const k = i ? other : id,
        steps = traces[i],
        f = steps[Math.min(pos, steps.length - 1)],
        el = card.querySelector(".scene");
      const isGraph = group() === 2;
      card.querySelector(".meta").textContent = cmp()
        ? Math.min(pos + 1, steps.length) + " / " + steps.length
        : isGraph
          ? id === "mst"
            ? "14 sisi"
            : names[data.start] +
              (family(id).includes("astar")
                ? " → " + names[data.goal]
                : " · awal")
          : id === "binary"
            ? "Target " + data.target
            : id === "bag"
              ? "Kapasitas " + data.capacity
              : id === "fib"
                ? "n = " + data.n
                : data.a.length + " elemen";
      if (isGraph) graph(el, f, k);
      else if (id === "bag") table(el, f);
      else drawBars(el, f);
      card.querySelector(".explainer span").textContent = f.msg;
      const checkLabel = isGraph ? "Sisi diperiksa" : "Perbandingan",
        writeLabel = isGraph
          ? id === "mst"
            ? "Sisi dipilih"
            : "Simpul dikunjungi"
          : "Penulisan";
      const rows = [
        ["Waktu terburuk", catalog[k][3]],
        ["Ruang tambahan", catalog[k][4]],
        [checkLabel, f.checks],
        [writeLabel, f.writes],
      ];
      const html = rows
        .map(
          ([label, val]) =>
            '<div class="row"><span>' +
            label +
            "</span><b>" +
            val +
            "</b></div>",
        )
        .join("");
      if (cmp()) card.querySelector(".extra").innerHTML = html;
      else {
        $("stats").innerHTML = html;
        all("#code div").forEach((line, i) =>
          line.classList.toggle("active", i + 1 === f.line),
        );
      }
    });
  }
  function player() {
    $("play").innerHTML = icon(timer === null ? "play" : "pause", 22);
    $("play").title = timer === null ? "Putar (Spasi)" : "Jeda (Spasi)";
    $("play").setAttribute("aria-label", timer === null ? "Putar" : "Jeda");
  }
  function stop() {
    clearTimeout(timer);
    timer = null;
    player();
  }
  function move(n) {
    stop();
    pos = Math.max(0, Math.min(last, n));
    render();
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(
      () => {
        pos++;
        render();
        if (pos >= last) stop();
        else schedule();
      },
      750 / Number($("speed").value),
    );
  }
  function toggle() {
    if (timer !== null) {
      stop();
      return;
    }
    if (pos >= last) move(0);
    schedule();
    player();
  }
  $("play").onclick = toggle;
  $("prev").onclick = () => move(pos - 1);
  $("next").onclick = () => move(pos + 1);
  $("reset").onclick = () => move(0);
  $("seek").oninput = (e) => move(Number(e.target.value));
  $("speed").onchange = () => {
    if (timer !== null) schedule();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  $("theme").onclick = () => {
    const dark = document.body.classList.toggle("dark");
    $("theme").innerHTML = icon(dark ? "sun" : "moon");
    $("theme").title = dark ? "Tema terang" : "Tema gelap";
  };
  const rand = (n) => 1 + Math.floor(Math.random() * n);
  $("random").onclick = () => {
    if (group() < 2) {
      data.a = data.a.map(() => rand(99));
      data.target = data.a[rand(data.a.length) - 1];
    } else if (group() === 2) {
      data.weights = data.weights.map(() => rand(9));
      data.start = (data.start + rand(7)) % 8;
      data.goal = (data.start + rand(7)) % 8;
    } else if (id === "bag") {
      data.capacity = rand(10) + 2;
      data.items = data.items.map(() => [rand(6), rand(16)]);
    } else data.n = 2 + ((data.n - 2 + rand(12)) % 13);
    build();
  };
  let focusBefore;
  function dialog(title, html) {
    stop();
    menu(false);
    focusBefore = document.activeElement;
    $("dialogTitle").textContent = title;
    $("body").innerHTML = html;
    $("modal").hidden = false;
    ($("body").querySelector("input,textarea,select") || $("close")).focus();
  }
  function close() {
    $("modal").hidden = true;
    focusBefore?.focus();
  }
  $("close").onclick = close;
  $("modal").onclick = (e) => {
    if (e.target === $("modal")) close();
  };
  $("keys").onclick = () =>
    dialog(
      "Pintasan keyboard",
      "<p>Spasi · Putar atau jeda</p><p>← / → · Mundur atau maju satu langkah</p><p>R · Kembali ke awal</p><p>Esc · Tutup jendela atau menu</p>",
    );
  $("help").onclick = () =>
    dialog(
      "Panduan singkat",
      "<h3>Visualisasi</h3><p>Pilih algoritma dari menu. Tekan Putar atau gunakan panah untuk meninjau tiap langkah. Indeks dimulai dari nol. Warna jingga menandai elemen aktif, termasuk saat ditukar.</p><h3>Bandingkan</h3><p>Pilih dua pengurutan, dua penelusuran graf, atau dua pencarian rute. Keduanya memakai data yang sama. Setiap langkah menggambarkan satu peristiwa visual.</p><h3>Statistik</h3><p>Penulisan menghitung penyimpanan nilai ke array utama atau sel tabel setelah inisialisasi. Satu pertukaran menulis dua nilai. Pencarian biner menghitung pemeriksaan titik tengah. Biaya persiapan data dan animasi tidak termasuk dalam kompleksitas.</p><h3>Latihan</h3><p>Pilih topik awal, lalu jawab sebelas pertanyaan. Memilih topik baru di menu akan mengulang skor.</p>",
    );
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(catalog[id][5]);
      $("toast").textContent = "Pseudocode disalin";
      $("toast").hidden = false;
      setTimeout(() => ($("toast").hidden = true), 2000);
    } catch {
      dialog(
        "Salin dengan Ctrl+C",
        '<textarea class="field" rows="11" readonly></textarea>',
      );
      const box = $("body").querySelector("textarea");
      box.value = catalog[id][5];
      box.select();
    }
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!$("modal").hidden) close();
      else menu(false);
      return;
    }
    if (!$("modal").hidden) {
      if (e.key === "Tab") {
        const a = all(
          "#modal button,#modal input,#modal select,#modal textarea",
        );
        if (e.shiftKey && e.target === a[0]) {
          e.preventDefault();
          a[a.length - 1].focus();
        } else if (!e.shiftKey && e.target === a[a.length - 1]) {
          e.preventDefault();
          a[0].focus();
        }
      }
      return;
    }
    if (
      !$("shade").hidden ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      mode === "quiz" ||
      /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)
    )
      return;
    if (
      e.key === " " &&
      e.target.tagName === "BUTTON" &&
      e.target.matches(":focus-visible")
    )
      return;
    const action = {
      " ": toggle,
      ArrowRight: () => move(pos + 1),
      ArrowLeft: () => move(pos - 1),
      r: () => move(0),
    }[e.key];
    if (action) {
      e.preventDefault();
      action();
    }
  });
  const field = (key, label, val) =>
    "<label>" +
    label +
    '<input class="field" id="' +
    key +
    '" value="' +
    val +
    '" maxlength="110" required></label>';
  const vertex = (key, label, v) =>
    "<label>" +
    label +
    '<select class="field" id="' +
    key +
    '">' +
    [...names]
      .map(
        (n, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === v ? "selected" : "") +
          ">" +
          n +
          "</option>",
      )
      .join("") +
    "</select></label>";
  $("edit").onclick = () => {
    let html = "";
    if (group() < 2) {
      html =
        field("array", "Data angka", data.a.join(", ")) +
        "<p>Masukkan 2–18 bilangan bulat (1–99) dipisahkan koma." +
        (id === "binary" ? " Data diurutkan sebelum pencarian." : "") +
        "</p>";
      if (id === "binary") html += field("target", "Target", data.target);
    } else if (group() === 2) {
      if (id !== "mst") html += vertex("start", "Simpul awal", data.start);
      if (["dijkstra", "astar"].includes(id))
        html += vertex("goal", "Simpul tujuan", data.goal);
      if (!["bfs", "dfs"].includes(id))
        html +=
          '<p>Bobot sisi (1–99)</p><div class="weights">' +
          edges
            .map(([u, v], i) =>
              field("w" + i, names[u] + "–" + names[v], data.weights[i]),
            )
            .join("") +
          "</div>";
    } else if (id === "fib") html = field("n", "Indeks n (2–14)", data.n);
    else
      html =
        field("capacity", "Kapasitas tas (1–12 kg)", data.capacity) +
        field(
          "items",
          "Barang (berat:nilai)",
          data.items.map((p) => p.join(":")).join(", "),
        ) +
        "<p>Pisahkan 1–6 barang dengan koma. Berat 1–12 kg dan nilai 1–99.</p>";
    dialog(
      "Ubah data",
      '<form id="form">' +
        html +
        '<div role="alert" id="error"></div><button class="primary">Terapkan</button></form>',
    );
    $("form").onsubmit = (e) => {
      e.preventDefault();
      const draft = { ...data };
      const parse = (s) => (/^\d+$/.test(s.trim()) ? Number(s) : NaN);
      if ($("array")) draft.a = $("array").value.split(",").map(parse);
      for (const key of ["target", "start", "goal", "capacity", "n"])
        if ($(key)) draft[key] = parse($(key).value);
      if ($("w0")) draft.weights = edges.map((_, i) => parse($("w" + i).value));
      if ($("items"))
        draft.items = $("items")
          .value.split(",")
          .map((s) => s.split(":").map(parse));
      try {
        Algo.validate(id, draft);
      } catch (err) {
        $("error").textContent = err.message;
        return;
      }
      data = draft;
      close();
      build();
    };
  };
  const questions = [
    [
      "Pada data [7, 2, 4], bagaimana hasil setelah satu putaran penuh dari kiri ke kanan?",
      ["[2, 7, 4]", "[2, 4, 7]", "[7, 4, 2]"],
      1,
      "7 bertukar dengan 2, lalu dengan 4 hingga mencapai posisi terakhir.",
    ],
    [
      "Dua bagian terurut [2, 8] dan [3, 5] digabung. Nilai kedua yang ditulis?",
      ["8", "5", "3"],
      2,
      "Setelah 2, bandingkan 8 dengan 3. Nilai 3 lebih kecil.",
    ],
    [
      "Dengan pivot terakhir pada [9, 1, 5], di indeks mana pivot berada setelah partisi?",
      ["1", "0", "2"],
      0,
      "Hanya 1 yang lebih kecil dari 5. Pivot berada di tengah.",
    ],
    [
      "Saat mencari 9 pada [1, 3, 5, 7, 9], nilai tengahnya 5. Rentang berikutnya?",
      ["[1, 3]", "[7, 9]", "[3, 5, 7]"],
      1,
      "Karena 9 lebih besar dari 5, buang 5 dan seluruh bagian kirinya.",
    ],
    [
      "Struktur apa yang menjaga agar simpul dikunjungi per tingkat?",
      ["Stack", "Antrean FIFO", "Heap maksimum"],
      1,
      "Antrean memproses simpul yang ditemukan lebih dulu.",
    ],
    [
      "Saat cabang tidak memiliki tetangga yang belum dikunjungi, apa yang dilakukan DFS?",
      [
        "Kembali ke simpul sebelumnya",
        "Menghapus graf",
        "Mengulangi dari awal",
      ],
      0,
      "DFS kembali melalui tumpukan pemanggilan untuk meneruskan cabang lain.",
    ],
    [
      "Biaya ke B adalah 4. Sisi B–C berbobot 3. Jika biaya lama ke C adalah 9, berapa biaya baru?",
      ["3", "9", "7"],
      2,
      "Rute melalui B berbiaya 4 + 3 = 7, lebih murah dari 9.",
    ],
    [
      "Jika g = 6 dan h = 4, berapa skor prioritas A*?",
      ["2", "10", "24"],
      1,
      "Skor f = g + h menggabungkan biaya saat ini dan perkiraan sisa.",
    ],
    [
      "Untuk graf terhubung dengan 8 simpul, berapa sisi pada pohon merentang minimum?",
      ["7", "8", "14"],
      0,
      "Setiap pohon dengan V simpul memiliki V − 1 sisi.",
    ],
    [
      "Jika F(0) = 0 dan F(1) = 1, berapa F(7)?",
      ["8", "21", "13"],
      2,
      "F(7) = F(6) + F(5) = 8 + 5.",
    ],
    [
      "Tas berkapasitas 4 kg. Barang (berat, nilai) adalah (2, 3) dan (3, 5). Nilai maksimum?",
      ["6", "5", "8"],
      1,
      "Gabungannya terlalu berat dan setiap barang hanya boleh diambil sekali.",
    ],
  ];
  let quizIndex = 0,
    answered = 0,
    score = 0;
  function renderQuiz() {
    const [q, answers, correct, explanation] = questions[quizIndex];
    $("name").textContent = "Latihan";
    $("desc").textContent = "Pilih jawaban dan periksa alasan di baliknya.";
    $("tag").textContent = catalog[id][1];
    $("quiz").innerHTML =
      '<article><div class="row">Soal ' +
      (answered + 1) +
      " / " +
      questions.length +
      '<b id="score">Benar ' +
      score +
      "</b></div><h2>" +
      q +
      "</h2>" +
      answers
        .map(
          (a, i) =>
            '<button class="choice">' +
            String.fromCharCode(65 + i) +
            ". " +
            a +
            "</button>",
        )
        .join("") +
      '<p role="status" id="feedback"></p><button hidden class="primary" id="advance">Soal berikutnya</button></article>';
    all(".choice").forEach(
      (b, i) =>
        (b.onclick = () => {
          const win = i === correct;
          if (win) score++;
          answered++;
          all(".choice").forEach((opt, j) => {
            opt.disabled = true;
            opt.style.opacity = 1;
            if (j === correct) opt.classList.add("good");
          });
          if (!win) b.classList.add("bad");
          $("feedback").textContent =
            (win ? "Benar! " : "Belum tepat. ") + explanation;
          $("score").textContent = "Benar " + score + " / " + answered;
          const done = answered === questions.length;
          $("advance").hidden = false;
          if (done) $("advance").textContent = "Ulangi latihan";
          $("advance").onclick = () => {
            if (done) {
              score = 0;
              answered = 0;
            }
            quizIndex = (quizIndex + 1) % questions.length;
            id = options[quizIndex];
            build();
          };
        }),
    );
  }
  build();
})();
