export const rgb = (c: string) =>
  [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const hex = (v: number[]) =>
  "#" +
  v
    .map((x) =>
      Math.max(0, Math.min(255, Math.round(x)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
export const mix = (a: string, b: string, f: number) =>
  hex(rgb(a).map((v, i) => v * (1 - f) + rgb(b)[i] * f));
function luminance(c: string) {
  return rgb(c).reduce((s, v, i) => {
    const t = v / 255;
    return (
      s +
      [0.2126, 0.7152, 0.0722][i] *
        (t <= 0.04045 ? t / 12.92 : ((t + 0.055) / 1.055) ** 2.4)
    );
  }, 0);
}
export function contrast(a: string, b: string) {
  const x = luminance(a) + 0.05,
    y = luminance(b) + 0.05;
  return Math.max(x / y, y / x);
}
export const ink = (c: string) =>
  luminance(c) > 0.179 ? "#000000" : "#ffffff";
export function legible(c: string, b: string) {
  for (let i = 0; i <= 20; i++) {
    const t = mix(c, ink(b), i / 20);
    if (contrast(t, b) >= 4.5) return t;
  }
  return ink(b);
}
export function palette(bg: string, panel: string, button: string) {
  const fg = ink(panel),
    tone = (c: string) => legible(c, panel);
  return {
    bg,
    panel,
    text: mix(fg, panel, 0.06),
    muted: tone(mix(panel, fg, 0.63)),
    button,
    link: tone(button),
    border: mix(panel, fg, 0.21),
    success: tone("#42c68b"),
    error: tone("#ff586a"),
    warning: tone("#eeae44"),
    active: button,
    hover: mix(panel, fg, 0.09),
  };
}
export type Colors = ReturnType<typeof palette>;
export type Theme = { id: string; name: string; c: Colors };
export const presets: Theme[] = [
  "Dark 181A20 292D36 7297DF",
  "AMOLED 050505 191919 AAAAAA",
  "Emerald 101E18 203C2E 5DA781",
  "Purple 1C1429 342348 A17BD9",
  "Crimson 241416 432329 C15D69",
  "Ocean 101F2D 1B354D 559CD4",
  "Graphite 303237 45484E A5ACB9",
  "Coffee 251D18 44352A C29B76",
  "Light E7E8EB FAFAFA 6388BC",
  "Midnight 10121E 202438 777EAB",
].map((s) => {
  const [name, b, p, a] = s.split(" ");
  return { id: name, name, c: palette("#" + b, "#" + p, "#" + a) };
});
export const surfaces = {
  menu: "Верхнее меню",
  side: "Боковые панели",
  card: "Карточки товаров",
  table: "Таблицы",
  chat: "Чаты",
  buttons: "Кнопки",
  popup: "Всплывающие окна",
};
export const defaults = {
  version: 2,
  enabled: true,
  theme: "Dark",
  custom: [] as Theme[],
  favorites: [] as string[],
  bg: {
    mode: "theme",
    color: "#151928",
    stops: ["#101932", "#403161"],
    radial: false,
    angle: 145,
    id: "",
    slides: [] as string[],
    seconds: 15,
    random: false,
    fit: "cover",
    fixed: true,
    x: 50,
    y: 50,
    blur: 0,
    dim: 0,
    brightness: 100,
    saturation: 100,
    opacity: 100,
    zoom: 100,
    contrast: 100,
  },
  ui: {
    advanced: false,
    alpha: 94,
    menu: 96,
    side: 94,
    card: 94,
    table: 94,
    chat: 96,
    buttons: 100,
    popup: 98,
    glass: false,
    blur: 12,
    radius: 8,
    shadow: "#000000",
    strength: 12,
    line: "",
    width: 1,
    glow: "#779cff",
    neon: 0,
    motion: true,
    duration: 160,
  },
  comfort: {
    brightness: 100,
    contrast: 100,
    warmth: 0,
    font: 100,
    night: false,
    day: "Light",
    dark: "Midnight",
    start: "22:00",
    end: "07:00",
    still: false,
  },
};
export type Settings = typeof defaults;
export function migrate(
  raw?: Partial<Settings> & { activeTheme?: string },
): Settings {
  if (raw?.version && raw.version > 2)
    throw Error("Обновите расширение для чтения настроек");
  const { activeTheme, ...rest } = raw || {};
  return {
    ...defaults,
    ...rest,
    theme: rest.theme || activeTheme || "Dark",
    version: 2,
    bg: { ...defaults.bg, ...rest.bg },
    ui: { ...defaults.ui, ...rest.ui },
    comfort: { ...defaults.comfort, ...rest.comfort },
  };
}
export function scheduled(s: Settings, now = new Date()) {
  const { night, start, end, day, dark } = s.comfort;
  const t = now.toTimeString().slice(0, 5);
  return night
    ? (start < end ? t >= start && t < end : t >= start || t < end)
      ? dark
      : day
    : s.theme;
}
export const themes = (s: Settings) => [...presets, ...s.custom];
export const current = (s: Settings) =>
  themes(s).find((t) => t.id === scheduled(s)) || presets[0];
export function adjusted(s: Settings) {
  const { brightness, contrast: ct, warmth } = s.comfort;
  const c = { ...current(s).c };
  for (const k of Object.keys(c) as (keyof Colors)[])
    c[k] = hex(
      rgb(c[k]).map(
        (v, i) =>
          (((((v - 128) * ct) / 100 + 128) * brightness) / 100) *
          (1 - [0, 0.001, 0.0035][i] * warmth),
      ),
    );
  if (brightness !== 100 || ct !== 100 || warmth)
    for (const k of [
      "text",
      "muted",
      "link",
      "success",
      "error",
      "warning",
    ] as const)
      c[k] = legible(c[k], c.panel);
  return c;
}
export const gradient = (b: Settings["bg"]) =>
  (b.radial
    ? "radial-gradient(circle at " + b.x + "% " + b.y + "%"
    : "linear-gradient(" + b.angle + "deg") +
  "," +
  b.stops.join(",") +
  ")";
