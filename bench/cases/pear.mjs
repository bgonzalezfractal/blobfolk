// The same little pear for everybody: body, belly, two eyes, a leaf that swings, a body that breathes. 2 seconds, in a loop.
const still = (k) => ({ a: 0, k }), swing = (keys) => ({ a: 1, k: keys.map(([t, s], i) => ({ t, s, ...(i < keys.length - 1 ? { i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } } : {}) })) });
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).concat(1);
const oval = (x, y, w, h, color) => ({ ty: 'gr', it: [{ ty: 'el', p: still([x, y]), s: still([w, h]), d: 1 }, { ty: 'fl', c: still(rgb(color)), o: still(100), r: 1 }, { ty: 'tr', p: still([0, 0]), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) }] });
const layer = (ind, shapes, ks) => ({ ddd: 0, ind, ty: 4, sr: 1, ip: 0, op: 120, st: 0, bm: 0, shapes, ks: { o: still(100), r: still(0), p: still([50, 92, 0]), a: still([50, 92, 0]), s: still([100, 100, 100]), ...ks } });
const breath = { s: swing([[0, [100, 100, 100]], [30, [101.6, 97.6, 100]], [60, [100, 100, 100]], [90, [98.4, 102.4, 100]], [120, [100, 100, 100]]]) };
export const lottie = { v: '5.9.0', fr: 60, ip: 0, op: 120, w: 100, h: 100, nm: 'pear', ddd: 0, assets: [], layers: [
  layer(1, [oval(41, 60, 6, 8.6, '#26300f'), oval(59, 60, 6, 8.6, '#26300f'), oval(50, 78, 32, 18, '#eef5b8'), oval(50, 60, 56, 64, '#b9d25a')], breath),
  layer(2, [oval(60, 20, 20, 10, '#7f9c2f')], { p: still([50, 28, 0]), a: still([50, 28, 0]), r: swing([[0, [0]], [30, [8]], [60, [0]], [90, [-8]], [120, [0]]]) }),
] };
