import { gradient, type Settings } from "./model";
type Background = Settings["bg"];
function receive(id: string, signal: AbortSignal) {
  return new Promise<string>((ok, fail) => {
    const port = chrome.runtime.connect({ name: "aura" });
    const stop = () => {
      port.disconnect();
      fail();
    };
    signal.addEventListener("abort", stop, { once: true });
    port.onDisconnect.addListener(() => {
      signal.removeEventListener("abort", stop);
      fail();
    });
    const parts: BlobPart[] = [];
    port.onMessage.addListener(({ type, data }) => {
      if (data) parts.push(Uint8Array.from(atob(data), (x) => x.charCodeAt(0)));
      if (type) {
        signal.removeEventListener("abort", stop);
        ok(URL.createObjectURL(new Blob(parts, { type })));
        port.disconnect();
      }
    });
    port.postMessage(id);
  });
}
export class Backdrop {
  host = document.createElement("div");
  root = this.host.attachShadow({ mode: "closed" });
  layer = document.createElement("div");
  shade = document.createElement("div");
  key = "";
  id = "";
  timer = 0;
  generation = 0;
  loading = false;
  controller = new AbortController();
  b!: Background;
  constructor() {
    this.host.id = "aura-background";
    this.host.setAttribute("aria-hidden", "true");
    this.host.style.cssText =
      "inset:0;pointer-events:none;z-index:-1;overflow:hidden;height:100vh";
    this.layer.style.cssText = this.shade.style.cssText =
      "position:absolute;inset:0";
    this.root.append(this.layer, this.shade);
    document.documentElement.prepend(this.host);
    document.addEventListener("visibilitychange", this.visibility);
  }
  visibility = () => {
    this.layer
      .querySelectorAll("video")
      .forEach((v) =>
        document.hidden ? v.pause() : void v.play().catch(() => {}),
      );
    this.schedule();
  };
  schedule() {
    clearTimeout(this.timer);
    if (
      !document.hidden &&
      !this.loading &&
      this.b.mode === "slides" &&
      this.b.slides.length > 1
    ) {
      this.timer = window.setTimeout(
        () => {
          const ids = this.b.slides,
            others = ids.filter((i) => i !== this.id);
          void this.show(
            this.b.random
              ? others[Math.floor(Math.random() * others.length)]
              : ids[(ids.indexOf(this.id) + 1) % ids.length],
          );
        },
        Math.max(3, this.b.seconds) * 1000,
      );
    }
  }
  release(node: HTMLElement) {
    node.remove();
    if (node instanceof HTMLVideoElement) {
      node.pause();
      node.removeAttribute("src");
      node.load();
    }
    if (node.dataset.url) URL.revokeObjectURL(node.dataset.url);
  }
  clear() {
    this.generation++;
    this.controller.abort();
    this.controller = new AbortController();
    this.loading = false;
    clearTimeout(this.timer);
    for (const n of Array.from(this.layer.children))
      this.release(n as HTMLElement);
  }
  async show(id: string) {
    this.loading = true;
    this.id = id;
    const generation = this.generation;
    try {
      const url = await receive(id, this.controller.signal);
      if (this.controller.signal.aborted || generation !== this.generation) {
        URL.revokeObjectURL(url);
        return;
      }
      const node = document.createElement(
        this.b.mode === "video" ? "video" : "div",
      );
      node.dataset.url = url;
      node.style.cssText =
        "position:absolute;inset:0;width:100%;height:100%;object-fit:var(--fit);object-position:var(--pos);background-size:var(--size);background-position:var(--pos);background-repeat:var(--repeat)";
      if (node instanceof HTMLVideoElement) {
        node.muted = true;
        node.loop = true;
        node.playsInline = true;
        node.src = url;
      } else node.style.backgroundImage = 'url("' + url + '")';
      const prev = this.layer.firstElementChild;
      this.layer.append(node);
      if (prev) {
        const anim = node.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: this.fade,
        });
        anim.onfinish = () => this.release(prev as HTMLElement);
      }
      this.visibility();
    } catch {
      this.key = "";
    } finally {
      if (generation === this.generation) {
        this.loading = false;
        this.schedule();
      }
    }
  }
  fade = 600;
  update(s: Settings) {
    const b = s.bg,
      old = this.b;
    this.b = b;
    this.fade = s.comfort.still || !s.ui.motion ? 0 : 600;
    const l = this.layer.style;
    this.host.style.position = b.fixed ? "fixed" : "absolute";
    l.background =
      b.mode === "gradient"
        ? gradient(b)
        : b.mode === "color"
          ? b.color
          : "transparent";
    l.setProperty("--pos", b.x + "% " + b.y + "%");
    l.setProperty("--fit", b.fit === "repeat" ? "cover" : b.fit);
    l.setProperty(
      "--size",
      b.fit === "repeat" ? "auto" : b.fit === "fill" ? "100% 100%" : b.fit,
    );
    l.setProperty("--repeat", b.fit === "repeat" ? "repeat" : "no-repeat");
    l.filter =
      "blur(" +
      b.blur +
      "px) brightness(" +
      b.brightness +
      "%) saturate(" +
      b.saturation +
      "%) contrast(" +
      b.contrast +
      "%)";
    l.transformOrigin = b.x + "% " + b.y + "%";
    l.transform = "scale(" + b.zoom / 100 + ")";
    l.opacity = String(b.opacity / 100);
    this.shade.style.background =
      "rgb(0 0 0 / " +
      (b.mode === "theme" ? b.dim : (b.dim * b.opacity) / 100) +
      "%)";
    const id =
      b.mode === "slides"
        ? b.slides[0]
        : ["image", "video"].includes(b.mode)
          ? b.id
          : "";
    const key = JSON.stringify([b.mode, b.mode === "slides" ? b.slides : id]);
    if (key !== this.key) {
      this.key = key;
      this.clear();
      if (id) void this.show(id);
    } else if (old?.seconds !== b.seconds) this.schedule();
  }
  destroy() {
    document.removeEventListener("visibilitychange", this.visibility);
    this.clear();
    this.host.remove();
  }
}
