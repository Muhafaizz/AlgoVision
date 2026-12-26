// Every trace is bounded by the input limits enforced by validate().
const Algo = (() => {
  const categories = ["Pengurutan", "Pencarian", "Graf", "Pemrograman dinamis"];
  const catalog = {
    bubble: [
      0,
      "Bubble Sort",
      "Bandingkan dua elemen bersebelahan dan tukar jika urutannya salah.",
      "O(n²)",
      "O(1)",
      `for end = n - 1 down to 1
  swapped = false
  for j = 0 to end - 1
    if A[j] > A[j + 1]
      swap(A[j], A[j + 1])
      swapped = true
  if not swapped: break
return A`,
    ],
    merge: [
      0,
      "Merge Sort",
      "Bagi data menjadi dua, urutkan tiap bagian, lalu gabungkan kembali.",
      "O(n log n)",
      "O(n)",
      `mergeSort(A, l, r)
  if l >= r: return
  m = floor((l + r) / 2)
  mergeSort(A, l, m)
  mergeSort(A, m + 1, r)
  L, R = copy halves
  while L or R:
    pick smaller front
    write next value to A
return sorted array`,
    ],
    quick: [
      0,
      "Quick Sort",
      "Pilih pivot terakhir, lalu pisahkan nilai yang lebih kecil dan lebih besar.",
      "O(n²)",
      "O(n)",
      `quickSort(A, l, r)
  if l >= r: return
  pivot = A[r], i = l
  for j = l to r - 1
    if A[j] <= pivot
      swap(A[i], A[j])
      i = i + 1
  swap(A[i], A[r])
  quickSort(A, l, i - 1)
  quickSort(A, i + 1, r)`,
    ],
    binary: [
      1,
      "Binary Search",
      "Cari target dengan mempersempit rentang data yang sudah diurutkan.",
      "O(log n)",
      "O(1)",
      `lo = 0, hi = n - 1
while lo <= hi:
  m = floor((lo + hi) / 2)
  if A[m] == target: return m
  if A[m] < target:
    lo = m + 1
  else: hi = m - 1
return -1`,
    ],
    bfs: [
      2,
      "Breadth-First Search",
      "Telusuri simpul per tingkat dengan antrean. Bobot sisi diabaikan.",
      "O(V + E)",
      "O(V)",
      `queue = [start]
mark(start)
while queue:
  u = queue.shift()
  visit(u)
  for v in neighbors(u):
    if not marked(v):
      mark(v)
      queue.push(v)`,
    ],
    dfs: [
      2,
      "Depth-First Search",
      "Telusuri satu cabang sedalam mungkin sebelum kembali. Bobot sisi diabaikan.",
      "O(V + E)",
      "O(V)",
      `dfs(u):
  mark(u)
  visit(u)
  for v in neighbors(u):
    if not marked(v):
      dfs(v)
dfs(start)`,
    ],
    dijkstra: [
      2,
      "Dijkstra",
      "Cari rute termurah dari simpul awal ke tujuan dengan bobot positif.",
      "O(V² + E)",
      "O(V)",
      `dist[start] = 0
while open:
  u = min(open, dist)
  close(u)
  if u == goal: return path
  for v in neighbors(u):
    d = dist[u] + w(u,v)
    if d < dist[v]:
      dist[v] = d
      parent[v] = u`,
    ],
    astar: [
      2,
      "A* Search",
      "Arahkan pencarian dengan perkiraan jarak minimum ke tujuan.",
      "O(V² + E)",
      "O(V)",
      `g[start] = 0
while open:
  u = min(open, g + h)
  close(u)
  if u == goal: return path
  for v in neighbors(u):
    d = g[u] + w(u,v)
    if d < g[v]:
      g[v] = d
      parent[v] = u`,
    ],
    mst: [
      2,
      "Kruskal MST",
      "Hubungkan semua simpul dengan bobot total minimum tanpa membentuk siklus.",
      "O(E log E)",
      "O(V + E)",
      `forest = makeSets(V)
sort edges by weight
for (u, v) in edges:
  if find(u) != find(v):
    union(u, v)
    tree.add(u, v)
  if size(tree) == V-1: break
return tree`,
    ],
    fib: [
      3,
      "Fibonacci",
      "Simpan hasil setiap submasalah untuk menghitung bilangan berikutnya.",
      "O(n)",
      "O(n)",
      `F[0] = 0
F[1] = 1
for i = 2 to n:
  F[i] = F[i-1] + F[i-2]
return F[n]`,
    ],
    bag: [
      3,
      "0/1 Knapsack",
      "Pilih kombinasi barang paling bernilai tanpa melebihi kapasitas tas.",
      "O(n × W)",
      "O(n × W)",
      `dp[0, *] = 0
for i = 1 to n:
  for c = 0 to W:
    best = dp[i-1,c]
    if weight[i] <= c:
      rest = c - weight[i]
      take = value[i]
      take += dp[i-1,rest]
      best = max(best,take)
    dp[i,c] = best
return dp[n,W]`,
    ],
  };
  const names = "ABCDEFGH",
    edges = [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 3],
      [1, 4],
      [2, 4],
      [2, 5],
      [3, 4],
      [3, 6],
      [4, 5],
      [4, 6],
      [4, 7],
      [5, 7],
      [6, 7],
    ];
  const points = [
    [48, 155],
    [173, 75],
    [173, 235],
    [333, 45],
    [333, 155],
    [333, 265],
    [516, 92],
    [516, 225],
  ];
  const defaults = () => ({
    a: [42, 78, 31, 58, 92, 49, 67, 23, 85, 54, 36, 72],
    target: 67,
    start: 0,
    goal: 7,
    weights: [3, 6, 2, 5, 3, 4, 7, 2, 6, 5, 4, 8, 2, 3],
    n: 10,
    capacity: 8,
    items: [
      [2, 3],
      [3, 4],
      [4, 6],
      [5, 8],
    ],
  });
  function validate(id, d) {
    const int = (v, max, min = 1) =>
      Number.isInteger(v) && v >= min && v <= max;
    if (!Object.hasOwnProperty.call(catalog, id))
      throw Error("Pilih algoritma yang tersedia.");
    const group = catalog[id][0];
    if (
      group < 2 &&
      (!Array.isArray(d.a) ||
        !int(d.a.length, 18, 2) ||
        !d.a.every((x) => int(x, 99)))
    )
      throw Error("Masukkan 2–18 bilangan bulat dari 1 sampai 99.");
    if (id === "binary" && !int(d.target, 99))
      throw Error("Target harus berupa bilangan bulat 1–99.");
    if (
      group === 2 &&
      (!int(d.start, 7, 0) ||
        !int(d.goal, 7, 0) ||
        !Array.isArray(d.weights) ||
        d.weights.length !== edges.length ||
        !d.weights.every((x) => int(x, 99)))
    )
      throw Error("Gunakan simpul A–H dan bobot 1–99.");
    if (id === "fib" && !int(d.n, 14, 2))
      throw Error("Gunakan n antara 2 dan 14.");
    if (
      id === "bag" &&
      (!int(d.capacity, 12) ||
        !Array.isArray(d.items) ||
        !int(d.items.length, 6) ||
        !d.items.every(
          (p) =>
            Array.isArray(p) &&
            p.length === 2 &&
            int(p[0], 12) &&
            int(p[1], 99),
        ))
    )
      throw Error(
        "Isi 1–6 barang (berat 1–12, nilai 1–99) dan kapasitas 1–12.",
      );
  }
  function trace(id, d) {
    validate(id, d);
    const frames = [],
      a = d.a.slice(),
      fixed = new Set();
    let checks = 0,
      writes = 0;
    function step(line, msg, active = [], extra = {}) {
      frames.push({
        line,
        msg,
        active,
        a: a.slice(),
        fixed: [...fixed],
        checks,
        writes,
        ...extra,
      });
    }
    function swap(i, j, line) {
      if (i === j) return;
      let msg = "Tukar " + a[i] + " dengan " + a[j] + ".";
      [a[i], a[j]] = [a[j], a[i]];
      writes += 2;
      step(line, msg, [i, j], { swap: true });
    }
    if (id === "bubble") {
      for (let end = a.length - 1; end > 0; end--) {
        let changed = false;
        for (let j = 0; j < end; j++) {
          checks++;
          const greater = a[j] > a[j + 1];
          step(
            4,
            "Bandingkan " +
              a[j] +
              " dan " +
              a[j + 1] +
              (greater
                ? ". Urutannya terbalik, keduanya perlu ditukar."
                : ". Urutannya sudah benar."),
            [j, j + 1],
          );
          if (greater) {
            swap(j, j + 1, 5);
            changed = true;
          }
        }
        fixed.add(end);
        step(
          7,
          changed
            ? a[end] + " sudah di posisi akhir."
            : "Tidak ada pertukaran. Hentikan lebih awal.",
        );
        if (!changed) break;
      }
    } else if (id === "quick") {
      function sort(l, r) {
        if (l > r) return;
        if (l === r) {
          fixed.add(l);
          return;
        }
        const pivot = a[r];
        let i = l;
        step(3, "Pilih " + pivot + " sebagai pivot.", [r]);
        for (let j = l; j < r; j++) {
          checks++;
          step(5, "Bandingkan " + a[j] + " dengan pivot " + pivot + ".", [
            j,
            r,
          ]);
          if (a[j] <= pivot) {
            swap(i, j, 6);
            i++;
          }
        }
        swap(i, r, 8);
        fixed.add(i);
        step(8, "Pivot " + pivot + " berada di indeks " + i + ".");
        sort(l, i - 1);
        sort(i + 1, r);
      }
      sort(0, a.length - 1);
    } else if (id === "merge") {
      function sort(l, r) {
        if (l >= r) return;
        const m = Math.floor((l + r) / 2);
        step(3, "Bagi rentang " + l + "–" + r + " setelah indeks " + m + ".", [
          l,
          r,
        ]);
        sort(l, m);
        sort(m + 1, r);
        const copy = a.slice(l, r + 1);
        let i = l,
          j = m + 1;
        for (let k = l; k <= r; k++) {
          if (i <= m && j <= r) {
            checks++;
            step(
              8,
              "Bandingkan " +
                copy[i - l] +
                " dan " +
                copy[j - l] +
                " dari salinan kiri dan kanan.",
              [i, j],
              { buffer: copy },
            );
          }
          a[k] =
            copy[
              (j > r || (i <= m && copy[i - l] <= copy[j - l]) ? i++ : j++) - l
            ];
          if (!l && r === a.length - 1) fixed.add(k);
          writes++;
          step(9, "Tulis " + a[k] + " ke indeks " + k + " dari salinan.", [k], {
            swap: true,
          });
        }
      }
      sort(0, a.length - 1);
    } else if (id === "binary") {
      a.sort((x, y) => x - y);
      let l = 0,
        r = a.length - 1;
      while (l <= r) {
        let m = Math.floor((l + r) / 2);
        checks++;
        step(
          4,
          "Cari " +
            d.target +
            ". Nilai tengah pada indeks " +
            m +
            " adalah " +
            a[m] +
            ".",
          [m],
          { range: [l, r] },
        );
        if (a[m] === d.target) {
          fixed.add(m);
          step(
            4,
            "Target " + d.target + " ditemukan di indeks " + m + ".",
            [],
            { result: m },
          );
          return frames;
        }
        const right = a[m] < d.target;
        if (right) l = m + 1;
        else r = m - 1;
        step(
          right ? 6 : 7,
          "Sisihkan bagian " + (right ? "kiri." : "kanan."),
          [],
          { range: [l, r] },
        );
      }
      step(8, "Target " + d.target + " tidak ditemukan.", [], { result: -1 });
    } else if (id === "fib") {
      a.length = 0;
      a.push(0, 1);
      step(2, "Mulai dari F(0) = 0 dan F(1) = 1.", [0, 1]);
      for (let i = 2; i <= d.n; i++) {
        a[i] = a[i - 1] + a[i - 2];
        writes++;
        step(
          4,
          "F(" + i + ") = " + a[i - 1] + " + " + a[i - 2] + " = " + a[i] + ".",
          [i - 2, i - 1],
        );
      }
      fixed.add(d.n);
      step(5, "Hasil F(" + d.n + ") = " + a[d.n] + ".", [], { result: a[d.n] });
    } else if (id === "bag") {
      const w = d.capacity,
        table = [Array(w + 1).fill(0)];
      const cells = (line, msg, row, col) =>
        step(line, msg, [], { row, col, table: table.map((r) => r.slice()) });
      cells(1, "Tanpa barang, nilai maksimum selalu nol.", 0, 0);
      for (const [weight, value] of d.items) {
        const i = table.length,
          prev = table[i - 1],
          row = [];
        table.push(row);
        for (let c = 0; c <= w; c++) {
          const take = weight <= c ? prev[c - weight] + value : -1;
          if (take >= 0) checks++;
          writes++;
          row[c] = Math.max(prev[c], take);
          cells(
            10,
            "Barang " +
              i +
              ", kapasitas " +
              c +
              ". " +
              (take < 0
                ? "Tidak muat."
                : "Pilih nilai terbesar antara " +
                  prev[c] +
                  " dan " +
                  take +
                  ".") +
              " Hasil " +
              row[c] +
              ".",
            i,
            c,
          );
        }
      }
      let c = w,
        picked = [];
      for (let i = d.items.length; i > 0; i--)
        if (table[i][c] !== table[i - 1][c]) {
          picked.unshift(i);
          c -= d.items[i - 1][0];
        }
      const result = table[d.items.length][w];
      step(
        11,
        "Nilai maksimum " +
          result +
          ". Barang terpilih " +
          (picked.join(", ") || "tidak ada") +
          ".",
        [],
        { table, result, picked, row: d.items.length, col: w },
      );
    } else {
      const adj = Array.from(names, () => []),
        chosen = [],
        order = [];
      edges.forEach(([u, v], i) => {
        adj[u].push([v, i]);
        adj[v].push([u, i]);
      });
      const s = d.start,
        t = d.goal;
      const visit = (u) => {
        fixed.add(u);
        order.push(u);
        writes++;
      };
      const show = (line, msg, active = [], props = {}) =>
        step(line, msg, active, {
          chosen: chosen.slice(),
          order: order.slice(),
          ...props,
        });
      if (id === "mst") {
        const parent = Array.from(names, (_, i) => i),
          rank = parent.map(() => 0);
        const find = (v) =>
          parent[v] === v ? v : (parent[v] = find(parent[v]));
        let cost = 0;
        show(2, "Urutkan sisi dari bobot terkecil.");
        for (const i of edges
          .map((_, i) => i)
          .sort((a, b) => d.weights[a] - d.weights[b])) {
          const [u, v] = edges[i];
          let x = find(u),
            y = find(v);
          checks++;
          show(
            4,
            "Periksa " +
              names[u] +
              "–" +
              names[v] +
              (x === y
                ? ". Lewati karena membentuk siklus."
                : ". Kedua komponen terpisah."),
            [u, v],
            { edge: i },
          );
          if (x === y) continue;
          if (rank[x] < rank[y]) [x, y] = [y, x];
          parent[y] = x;
          if (rank[x] === rank[y]) rank[x]++;
          chosen.push(i);
          fixed.add(u);
          fixed.add(v);
          writes++;
          cost += d.weights[i];
          show(
            6,
            "Ambil sisi berbobot " +
              d.weights[i] +
              ". Total sementara " +
              cost +
              ".",
          );
          if (chosen.length === 7) break;
        }
        show(8, "Pohon merentang minimum memiliki bobot " + cost + ".", [], {
          result: cost,
        });
      } else if (id === "dfs" || id === "bfs") {
        const dfs = id === "dfs",
          q = [s],
          marked = new Set(q);
        let head = 0;
        function walk(u) {
          visit(u);
          show(
            dfs ? 3 : 5,
            "Kunjungi " +
              names[u] +
              ". Urutan " +
              order.map((x) => names[x]).join(" → ") +
              ".",
            [u],
          );
          for (const [v, i] of adj[u]) {
            checks++;
            if (marked.has(v)) continue;
            marked.add(v);
            chosen.push(i);
            show(
              dfs ? 6 : 9,
              (dfs ? "Telusuri " : "Masukkan ke antrean ") + names[v] + ".",
              [v],
            );
            if (dfs) walk(v);
            else q.push(v);
          }
        }
        if (dfs) walk(s);
        else while (head < q.length) walk(q[head++]);
        show(
          3,
          "Urutan akhir " + order.map((x) => names[x]).join(" → ") + ".",
          [],
          { result: order.slice() },
        );
      } else {
        const dist = adj.map(() => Infinity),
          parent = [],
          min = Math.min(...d.weights);
        // Each edge spans at most maxLength. Triangle inequality makes h consistent.
        const length = (i, j) =>
          Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]);
        const maxLength = Math.max(...edges.map(([u, v]) => length(u, v)));
        const h = (i) =>
          id === "astar" ? (length(i, t) / maxLength) * min : 0;
        dist[s] = 0;
        while (fixed.size < 8) {
          let u = -1;
          for (let i = 0; i < 8; i++)
            if (!fixed.has(i) && (u === -1 || dist[i] + h(i) < dist[u] + h(u)))
              u = i;
          visit(u);
          show(
            4,
            "Kunjungi " +
              names[u] +
              " dengan biaya " +
              dist[u] +
              (id === "astar" ? " dan estimasi sisa " + h(u).toFixed(2) : "") +
              ".",
            [u],
          );
          if (u === t) break;
          for (const [v, i] of adj[u]) {
            if (fixed.has(v)) continue;
            checks++;
            const alt = dist[u] + d.weights[i];
            if (alt < dist[v]) {
              dist[v] = alt;
              parent[v] = [u, i];
              show(
                9,
                "Perbarui biaya ke " + names[v] + " menjadi " + alt + ".",
                [u, v],
                { edge: i },
              );
            }
          }
        }
        const path = [t];
        for (let v = t; v !== s;) {
          const [u, i] = parent[v];
          chosen.push(i);
          path.unshift(u);
          v = u;
        }
        show(
          5,
          "Rute " +
            path.map((i) => names[i]).join(" → ") +
            ". Total biaya " +
            dist[t] +
            ".",
          [],
          { result: dist[t], path },
        );
      }
    }
    if (catalog[id][0] === 0) {
      a.forEach((_, i) => fixed.add(i));
      step(
        id === "bubble" ? 8 : id === "quick" ? 2 : 10,
        "Semua elemen terurut dari kecil ke besar.",
        [],
        { result: a.slice() },
      );
    }
    return frames;
  }
  return {
    categories,
    catalog,
    points,
    names,
    edges,
    defaults,
    validate,
    trace,
  };
})();
if (typeof module !== "undefined") module.exports = Algo;
