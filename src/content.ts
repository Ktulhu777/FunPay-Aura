import { adjusted, ink, mix, surfaces, migrate, type Settings } from "./model";
import { read } from "./storage";
import { Backdrop } from "./backdrop";
import css from "./site.css";
function start() {
  const root = document.documentElement;
  const style = document.createElement("style");
  let bg: Backdrop | undefined,
    last: Settings | undefined,
    clock = 0;
  function apply(s: Settings) {
    last = s;
    clearTimeout(clock);
    if (!s.enabled) {
      root.removeAttribute("data-aura");
      style.remove();
      bg?.destroy();
      bg = undefined;
      return;
    }
    const c = adjusted(s),
      u = s.ui,
      f = s.comfort;
    const vars: Record<string, string> = {
      ...c,
      border: u.line || c.border,
      scheme: ink(c.panel) === "#ffffff" ? "dark" : "light",
      on: ink(c.active),
      radius: u.radius + "px",
      width: u.width + "px",
      glass: u.glass && u.blur ? "blur(" + u.blur + "px)" : "none",
      time: !u.motion || f.still ? "0ms" : u.duration + "ms",
      scale: String(f.font / 100),
      safe: ink(c.button),
      unread: ink(c.warning),
      shadow:
        "0 5px 20px " +
        alpha(u.shadow, u.strength) +
        ",0 0 18px " +
        alpha(u.glow, u.neon),
    };
    for (const k of Object.keys(surfaces) as (keyof typeof surfaces)[]) {
      const a = u.advanced ? u[k] : u.alpha;
      if (k === "buttons") vars.neutral = alpha(c.panel, a);
      vars[k] = alpha(
        k === "buttons" ? c.button : c.panel,
        Math.max(k === "popup" ? 90 : 0, a),
      );
      if (k === "buttons")
        vars.buttonText = ink(mix(c.panel, c.button, a / 100));
    }
    const rules =
      "html[data-aura]{" +
      Object.entries(vars)
        .map(([k, v]) => "--aura-" + k + ":" + v)
        .join(";") +
      "}";
    if (!style.isConnected) {
      style.textContent = rules + css;
      root.append(style);
    } else {
      const decl = (style.sheet?.cssRules[0] as CSSStyleRule)?.style;
      if (decl)
        for (const [k, v] of Object.entries(vars))
          decl.setProperty("--aura-" + k, v);
    }
    root.dataset.aura = u.motion && !f.still ? "on" : "still";
    if (s.bg.mode === "theme" && !s.bg.dim) {
      bg?.destroy();
      bg = undefined;
    } else (bg ??= new Backdrop()).update(s);
    if (f.night)
      clock = window.setTimeout(() => apply(s), 60020 - (Date.now() % 60000));
  }
  function alpha(c: string, n: number) {
    return (
      c +
      Math.round(n * 2.55)
        .toString(16)
        .padStart(2, "0")
    );
  }
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.aura)
      apply(migrate(changes.aura.newValue as Settings));
  });
  chrome.runtime.onMessage.addListener((m) => {
    if (m?.preview) apply(m.preview);
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && last?.comfort.night) apply(last);
  });
  read().then((s) => {
    if (!last) apply(s);
  });
}
if (document.documentElement) start();
else {
  const observer = new MutationObserver(() => {
    if (document.documentElement) {
      observer.disconnect();
      start();
    }
  });
  observer.observe(document, { childList: true });
}
