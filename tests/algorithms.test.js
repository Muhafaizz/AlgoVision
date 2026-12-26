const test = require("node:test"),
  assert = require("node:assert/strict");
const { trace, defaults, catalog, edges } = require("../algorithms");
let seed = 137;
const rand = (n) => (seed = (1664525 * seed + 1013904223) >>> 0) % n;
const end = (id, d) => trace(id, d).at(-1);
for (const id of ["bubble", "merge", "quick", "binary"]) {
  test(id + " handles duplicates, extremes, misses and random inputs", () => {
    const arrays = [
      [99, 1],
      [4, 4],
      [1, 1, 1, 1],
      Array.from({ length: 18 }, (_, i) => 18 - i),
      ...Array.from({ length: 250 }, () =>
        Array.from({ length: rand(17) + 2 }, () => rand(99) + 1),
      ),
    ];
    for (const a of arrays) {
      const sorted = a.slice().sort((x, y) => x - y);
      const input = { ...defaults(), a, target: rand(99) + 1 };
      const last = end(id, input);
      if (id === "binary") {
        if (sorted.includes(input.target))
          assert.equal(sorted[last.result], input.target);
        else assert.equal(last.result, -1);
      } else assert.deepEqual(last.result, sorted);
    }
  });
}
test("Dijkstra and A* match Floyd–Warshall for 64 endpoint pairs on 12 graphs", () => {
  for (let r = 0; r < 12; r++) {
    const weights = edges.map(() => rand(99) + 1);
    const m = Array.from({ length: 8 }, (_, i) =>
      Array.from({ length: 8 }, (_, j) => (i === j ? 0 : Infinity)),
    );
    edges.forEach(([a, b], i) => (m[a][b] = m[b][a] = weights[i]));
    for (let k = 0; k < 8; k++)
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++)
          m[i][j] = Math.min(m[i][j], m[i][k] + m[k][j]);
    for (let start = 0; start < 8; start++)
      for (let goal = 0; goal < 8; goal++)
        for (const id of ["dijkstra", "astar"]) {
          const last = end(id, { ...defaults(), start, goal, weights });
          assert.equal(last.result, m[start][goal]);
          assert.equal(
            last.chosen.reduce((s, i) => s + weights[i], 0),
            last.result,
          );
          assert.equal(last.path[0], start);
          assert.equal(last.path.at(-1), goal);
        }
  }
});
test("Kruskal matches an independent Prim implementation on 100 graphs", () => {
  for (let k = 0; k < 100; k++) {
    const weights = edges.map(() => rand(99) + 1),
      seen = new Set([0]);
    let total = 0;
    while (seen.size < 8) {
      let min = Infinity,
        index;
      edges.forEach(([a, b], i) => {
        if (seen.has(a) !== seen.has(b) && weights[i] < min) {
          min = weights[i];
          index = i;
        }
      });
      edges[index].forEach((v) => seen.add(v));
      total += min;
    }
    const last = end("mst", { ...defaults(), weights });
    assert.equal(last.chosen.length, 7);
    assert.equal(last.result, total);
  }
});
test("BFS and DFS cover each vertex once, start at each vertex and follow neighbor order", () => {
  for (const id of ["bfs", "dfs"])
    for (let start = 0; start < 8; start++) {
      const { result, chosen } = end(id, { ...defaults(), start });
      assert.equal(result[0], start);
      assert.equal(new Set(result).size, 8);
      assert.equal(result.length, 8);
      assert.equal(chosen.length, 7);
      if (!start)
        assert.deepEqual(
          result,
          id === "bfs" ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 1, 2, 4, 3, 6, 7, 5],
        );
    }
});
test("Knapsack matches exhaustive subsets and reconstructs the selection", () => {
  for (let i = 0; i < 200; i++) {
    const capacity = rand(12) + 1,
      items = Array.from({ length: rand(6) + 1 }, () => [
        rand(12) + 1,
        rand(99) + 1,
      ]);
    const last = end("bag", { ...defaults(), items, capacity });
    let best = 0;
    for (let mask = 0; mask < 2 ** items.length; mask++) {
      let w = 0,
        v = 0;
      items.forEach(([a, b], j) => {
        if (mask & (1 << j)) {
          w += a;
          v += b;
        }
      });
      if (w <= capacity) best = Math.max(best, v);
    }
    assert.equal(last.result, best);
    assert.equal(
      last.picked.reduce((s, i) => s + items[i - 1][1], 0),
      best,
    );
    assert.ok(last.picked.reduce((s, i) => s + items[i - 1][0], 0) <= capacity);
  }
});
test("Fibonacci matches known values", () => {
  const f = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377];
  for (let i = 2; i < f.length; i++)
    assert.equal(end("fib", { ...defaults(), n: i }).result, f[i]);
});
test("Invalid or oversized input is rejected", () => {
  for (const [id, bad] of [
    ["bubble", { a: [1] }],
    ["quick", { a: Array(19).fill(1) }],
    ["binary", { target: 0 }],
    ["merge", { a: [1, 2.2] }],
    ["fib", { n: 200 }],
    ["bag", { items: [[0, 1]] }],
    ["bag", { capacity: 13 }],
    ["dijkstra", { start: 8 }],
    ["astar", { weights: edges.map(() => -1) }],
  ])
    assert.throws(() => trace(id, { ...defaults(), ...bad }));
});
test("All traces reference valid lines, keep input intact and end with a result", () => {
  for (const [id, info] of Object.entries(catalog)) {
    const input = defaults(),
      list = trace(id, input);
    assert.deepEqual(input, defaults());
    assert.ok(list.at(-1).result !== undefined);
    for (const f of list)
      assert.ok(f.line >= 1 && f.line <= info[5].split("\n").length);
  }
});
