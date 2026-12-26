<div align="center">

# AlgoVision

**Step through 11 algorithms, compare their decisions on the same input, and test your intuition.**<br>
An interactive visualizer in Indonesian that runs offline in your browser.

[![Windows](https://github.com/Muhafaizz/AlgoVision/actions/workflows/windows.yml/badge.svg)](https://github.com/Muhafaizz/AlgoVision/actions/workflows/windows.yml)
![Offline](https://img.shields.io/badge/offline-ready-007b64)
![JavaScript](https://img.shields.io/badge/runtime_dependencies-0-263743)

[**Download ZIP**](https://github.com/Muhafaizz/AlgoVision/archive/refs/heads/main.zip) · [Start here](#run-it-offline) · [Windows test results](#windows-test-results) · [Panduan Indonesia](#panduan-indonesia)

![AlgoVision playing Bubble Sort with highlighted pseudocode, then finding a route using A* in dark mode](docs/demo.webp)

</div>

## Run it offline

1. Download the ZIP above and select **Extract All** in Windows.
2. Open the extracted folder and double-click **index.html**. Keep both JavaScript files and the stylesheet beside it.
3. Press **Space** to play, or **←** and **→** to inspect one event at a time. Press **R** to rewind.

The app loads four local files totaling about **63 KiB**. No server, account, installation or internet connection is required. The demo, screenshots and test tooling stay out of the app at runtime.

## Try an experiment

Choose **Bandingkan**, select Bubble Sort and Quick Sort, then use **Ubah data** to enter `1, 2, 3, 4, 5`. Move the slider to the end. Bubble Sort makes four comparisons and stops. Quick Sort makes ten because it always chooses the last element as pivot. Try scrambling the same five numbers and see which counter changes.

![Quick Sort and Merge Sort on the same input, showing independent operation counts](docs/compare.png)

## What you can explore

| Topic | Algorithms | What to watch |
| --- | --- | --- |
| Sorting | Bubble Sort, Merge Sort, Quick Sort | Adjacent swaps, copying from sorted halves, and pivot placement |
| Searching | Binary Search | How each midpoint rules out half of a sorted interval |
| Traversal | Breadth-First Search, Depth-First Search | The order in which each vertex is visited |
| Routing | Dijkstra, A* Search | How distance estimates change which vertex is explored next |
| Spanning trees | Kruskal MST | Which inexpensive edges would introduce a cycle |
| Dynamic programming | Fibonacci, 0/1 Knapsack | How stored results determine the next value or the best feasible selection |

**Visualisasi** pairs each event with a short explanation and a highlighted pseudocode line. Scrub, pause or change the playback rate from 0.25× to 8×. **Bandingkan** shares the same input and timeline across two sorts, two traversals or two pathfinders. **Latihan** includes one question per algorithm with an explanation after each answer.

<details>
<summary>See the shortest route in dark mode</summary>

![A* finds the route A to B to E to G to H at a total cost of 13](docs/path.png)

On the initial graph, A → B → E → G → H costs 3 + 3 + 4 + 3 = 13. Change the weight of E–G and compare A* with Dijkstra again.

</details>

## Design and limits

- [algorithms.js](algorithms.js) validates the input and builds a bounded sequence of snapshots. Each records an explanation, pseudocode line and counters. [app.js](app.js) renders the selected snapshot as bars, an SVG graph or a table. Pausing stops the playback timer. Hiding the tab pauses playback.
- Arrays accept 2–18 integers between 1 and 99. Binary Search sorts a copy first and reports a zero-based index in that copy. Fibonacci supports indices 2–14. Knapsack accepts up to six items and capacity 12.
- The undirected graph has eight vertices and fourteen fixed edges. Choose endpoints and positive integer weights where applicable. A* scales straight-line distance by the smallest weight divided by the longest edge length, giving a consistent lower bound.
- A visual step is a teaching event. Compare operation counts separately from elapsed time. Complexity labels describe the underlying algorithm, excluding snapshot storage, input preparation and rendering. During a merge, the main array can temporarily contain repeated values while the remaining values are held in a copy.

## Windows test results

[Recorded run on December 26, 2026](https://github.com/Muhafaizz/AlgoVision/actions/runs/51929446644) · [Application revision](https://github.com/Muhafaizz/AlgoVision/commit/d55646b64cbf18275d043b63604d140ee810c33a)

| Windows runner | Browser | Offline UI | Initial renderer memory | After replay | JS heap after replay |
| --- | --- | --- | ---: | ---: | ---: |
| Server 2022 | Edge 159 | Pass | 105.86 MiB | 160.84 MiB | 2.55 MiB |
| Server 2025 | Edge 159 | Pass | 106.24 MiB | 168.10 MiB | 2.57 MiB |
| Server 2022 | Chrome 159 | Pass | 165.23 MiB | 223.04 MiB | 2.57 MiB |
| Server 2025 | Chrome 159 | Pass | 161.81 MiB | 233.77 MiB | 2.57 MiB |

The [browser test](tests/browser.cjs) opens the app with networking disabled, exercises controls, checks all 11 topics and quiz answers, and samples layouts from 320 to 1280 px. It then seeks through 324 comparison events on a reverse-sorted 18-element array and repeats with five randomized inputs.

Renderer memory sums Windows working sets for all renderer processes in a dedicated headless browser (two in Edge, three in Chrome). These samples include browser overhead, can count shared pages more than once and exclude other processes such as the GPU. The JavaScript heap is measured separately after garbage collection. Neither figure represents a peak or a RAM requirement for your laptop.

**Compatibility scope.** The recorded run covers Windows Server 2022 and 2025. Desktop Windows 10, Windows 11, older Windows releases and other browsers were not directly verified in that run. The app targets modern browsers. Internet Explorer is unsupported.

## Development

Use Node.js 22 for the optional tools. Only browser automation needs a development dependency.

```sh
node --test tests/algorithms.test.js
node portable.cjs
npm ci --ignore-scripts
node tests/browser.cjs msedge
node tests/browser.cjs chrome AlgoVision.html
```

The second command creates a self-contained **AlgoVision.html**. The browser commands require the selected browser to be installed. Set `CHROME_PATH` to use a custom Chromium executable.

The [algorithm tests](tests/algorithms.test.js) compare sorting with a numeric reference sort, shortest paths with Floyd–Warshall, Kruskal with Prim, and knapsack with exhaustive subset enumeration. They also check traversal order, input bounds, missing targets, duplicate values and snapshot consistency.

## Panduan Indonesia

Unduh ZIP, ekstrak seluruh isinya, lalu klik dua kali **index.html**. Untuk membuat versi satu file, jalankan `node portable.cjs` sekali. File hasilnya bisa dipindahkan sendiri dan dibuka tanpa Node.js.

Pilih algoritma lewat menu kiri. Klik **Ubah data** untuk memasukkan contoh sendiri atau **Acak data** untuk mencoba masukan baru. Gunakan **Bandingkan** untuk menjalankan dua algoritma pada data yang sama. Di **Latihan**, pilih satu jawaban untuk melihat pembahasan. Skor diulang saat kamu memilih topik baru dari menu.

---

Maintained by [Muhafaizz](https://github.com/Muhafaizz).
