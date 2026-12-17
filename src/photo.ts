import { hex, mix, palette, legible } from "./model";
export function cluster(data: Uint8ClampedArray) {
  const points: number[][] = [];
  for (let i = 0; i < data.length; i += 4)
    if (data[i + 3] > 100) points.push([data[i], data[i + 1], data[i + 2]]);
  if (!points.length) throw Error("Изображение полностью прозрачное");
  const dist = (a: number[], b: number[]) =>
    a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0);
  const centers = [points[0]];
  while (centers.length < 5) {
    let max = 0,
      best = points[0];
    for (const p of points) {
      const d = Math.min(...centers.map((c) => dist(c, p)));
      if (d > max) {
        best = p;
        max = d;
      }
    }
    if (!max) break;
    centers.push(best);
  }
  let groups: number[][][] = [];
  for (let j = 0; j < 10; j++) {
    groups = centers.map(() => []);
    for (const p of points) {
      const ds = centers.map((c) => dist(c, p));
      groups[ds.indexOf(Math.min(...ds))].push(p);
    }
    groups.forEach((g, i) => {
      if (g.length)
        centers[i] = [0, 1, 2].map(
          (k) => g.reduce((s, p) => s + p[k], 0) / g.length,
        );
    });
  }
  const ranked = centers
    .map((p, i) => ({ p, n: groups[i].length }))
    .sort((a, b) => b.n - a.n);
  const base = hex(ranked[0].p);
  const score = ({ p, n }: (typeof ranked)[number]) =>
    (Math.max(...p) - Math.min(...p) + 1) * Math.sqrt(n);
  const accent = hex(ranked.sort((a, b) => score(b) - score(a))[0].p);
  const bg = mix(base, "#080914", 0.76),
    panel = mix(bg, "#ffffff", 0.095);
  return palette(bg, panel, legible(accent, panel));
}
export async function fromPhoto(file: File) {
  if (file.size > 32 * 1024 ** 2) throw Error("Фото должно быть до 32 МБ");
  const image = await createImageBitmap(file, {
    resizeWidth: 72,
    resizeHeight: 72,
  });
  const canvas = new OffscreenCanvas(72, 72),
    ctx = canvas.getContext("2d")!;
  ctx.drawImage(image, 0, 0);
  image.close();
  return cluster(ctx.getImageData(0, 0, 72, 72).data);
}
