import "fake-indexeddb/auto";
import { expect, test, vi } from "vitest";
import {
  presets,
  contrast,
  defaults,
  scheduled,
  migrate,
  adjusted,
  gradient,
} from "../src/model";
import { cluster } from "../src/photo";
import { write, media, library, save, read } from "../src/storage";
test("10 distinct presets with readable foregrounds", () => {
  expect(new Set(presets.map((t) => t.id)).size).toBe(10);
  for (const { c } of presets)
    for (const col of [c.link, c.text, c.muted, c.success, c.error, c.warning])
      expect(contrast(c.panel, col)).toBeGreaterThanOrEqual(4.5);
});
test("WCAG endpoints", () => expect(contrast("#ffffff", "#000000")).toBe(21));
test("migration fills missing fields without losing disabled state", () => {
  const v = migrate({ version: 1, activeTheme: "Ocean", enabled: false });
  expect(v.theme).toBe("Ocean");
  expect(v.version).toBe(2);
  expect(v.enabled).toBe(false);
  expect(v.bg.zoom).toBe(100);
});
test("reject newer data", () =>
  expect(() => migrate({ version: 3 })).toThrow());
test("schedule overnight and during day", () => {
  const s = migrate();
  s.comfort.night = true;
  const at = (h: number, m = 0) => scheduled(s, new Date(2026, 1, 1, h, m));
  expect(at(21, 59)).toBe("Light");
  expect(at(22)).toBe("Midnight");
  expect(at(0)).toBe("Midnight");
  expect(at(7)).toBe("Light");
  s.comfort.start = "05:00";
  expect(at(4)).toBe("Light");
  expect(at(6)).toBe("Midnight");
  s.comfort.end = "05:00";
  expect(at(10)).toBe("Midnight");
  s.comfort.night = false;
  expect(at(10)).toBe("Dark");
});
test("warmth and contrast preserve readability", () => {
  for (const t of presets) {
    const s = migrate({ theme: t.id });
    s.comfort.warmth = 100;
    s.comfort.contrast = 75;
    const c = adjusted(s);
    expect(contrast(c.text, c.panel)).toBeGreaterThanOrEqual(4.5);
  }
});
test("dominant color affects palette", () => {
  const a = cluster(
    new Uint8ClampedArray([255, 0, 0, 255, 255, 0, 0, 255, 0, 0, 255, 255]),
  );
  const b = cluster(new Uint8ClampedArray([0, 0, 255, 255]));
  expect(a.bg).not.toBe(b.bg);
  expect(contrast(a.text, a.panel)).toBeGreaterThan(4.5);
});
test("transparent photo", () =>
  expect(() => cluster(new Uint8ClampedArray(16))).toThrow());
test("gradient position", () =>
  expect(gradient({ ...defaults.bg, radial: true, x: 33 })).toContain(
    "33% 50%",
  ));
test("idb add, read and remove", async () => {
  const e = { id: "a", video: false, name: "img", thumb: "sample" };
  await write(e, new Blob(["bytes"]));
  expect(await library()).toEqual([e]);
  expect(await (await media("a"))?.text()).toBe("bytes");
  await write("a");
  expect(await library()).toEqual([]);
  expect(await media("a")).toBeUndefined();
  await write(e, new Blob());
  await write();
  expect(await library()).toEqual([]);
});
test("settings persistence and quota rejection", async () => {
  const local = {
    get: async () => ({ aura: defaults }),
    set: vi
      .fn()
      .mockRejectedValue(new DOMException("Full", "QuotaExceededError")),
  };
  vi.stubGlobal("chrome", { storage: { local } });
  expect(await read()).toEqual(defaults);
  await expect(save(defaults)).rejects.toMatchObject({
    name: "QuotaExceededError",
  });
  vi.unstubAllGlobals();
});
