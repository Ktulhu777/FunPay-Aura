import { useEffect, useState, useRef, type CSSProperties } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  Palette,
  Image,
  PanelsTopLeft,
  Sun,
  Check,
  ChevronRight,
  CloudOff,
  CircleCheck,
  SlidersHorizontal,
} from "lucide-react";
import {
  defaults,
  current,
  adjusted,
  themes,
  gradient,
  ink,
  legible,
  mix,
  type Settings,
} from "./model";
import { library, write, save, read, type Entry } from "./storage";
import { Range, Toggle, Reset, type Props } from "./controls";
import { Comfort, Interface } from "./preferences";
import { Themes, choose } from "./themes";
import { Background, modes } from "./background";
import "./panel.css";
const tabs = ["Главная", "Темы", "Фон", "Интерфейс", "Комфорт"];
const icons = [House, Palette, Image, PanelsTopLeft, Sun];
function Home(p: Props & { go: (n: number) => void }) {
  const { s, set, items, go, refresh, error } = p;
  const a = current(s),
    b = s.bg;
  const thumb = items.find(
    (i) => i.id === (b.mode === "slides" ? b.slides[0] : b.id),
  )?.thumb;
  const background =
    b.mode === "gradient"
      ? gradient(b)
      : b.mode === "color"
        ? b.color
        : b.mode === "theme" || !thumb
          ? a.c.bg
          : "url(" + thumb + ") center/cover";
  return (
    <>
      <button className="hero" onClick={() => go(1)}>
        <svg
          viewBox="0 0 360 140"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {Array.from({ length: 38 }, (_, i) => (
            <path
              key={i}
              d={
                "M -20 " +
                (135 + i * 1.6) +
                " C 130 " +
                (142 - i * 2.7) +
                " 192 " +
                (175 + i * 1.5) +
                " 255 " +
                (30 + i * 2.9) +
                " S 369 " +
                (12 - i * 1.8) +
                " 425 " +
                (47 + i * 3)
              }
              fill="none"
              stroke="currentColor"
              strokeWidth="1.15"
              opacity={0.88 - i * 0.018}
            />
          ))}
        </svg>
        <small>{s.comfort.night ? "По расписанию" : "Активная тема"}</small>
        <strong>{a.name}</strong>
        <span>
          Все темы <ChevronRight />
        </span>
      </button>
      <h2>Быстрый выбор</h2>
      <div className="swatches">
        {themes(s).map((t) => (
          <button
            key={t.id}
            title={t.name}
            aria-label={t.name}
            aria-pressed={a.id === t.id}
            style={{
              background:
                "linear-gradient(135deg," +
                t.c.panel +
                " 48%," +
                t.c.button +
                " 49%)",
            }}
            onClick={() => choose(p, t.id)}
          >
            {a.id === t.id && <Check />}
          </button>
        ))}
      </div>
      {s.comfort.night && <p>Ручной выбор отключит расписание.</p>}
      <h2>Оформление</h2>
      <section>
        <button className="pick wallpaper" onClick={() => go(2)}>
          <span className="tile" style={{ background }} />
          <span>
            Фон<small>{modes[b.mode]}</small>
          </span>
          <ChevronRight />
        </button>
        <Range
          label="Непрозрачность панелей"
          v={s.ui.alpha}
          on={(alpha) => set({ ui: { ...s.ui, advanced: false, alpha } })}
        />
        {s.ui.advanced && <p>Изменение вернёт общий режим.</p>}
        <Range
          label="Затемнение фона"
          v={b.dim}
          on={(dim) => set({ bg: { ...b, dim } })}
        />
        <button className="more" onClick={() => go(3)}>
          <SlidersHorizontal />
          Настроить интерфейс
          <ChevronRight />
        </button>
      </section>
      <Reset
        label="Сбросить всё, включая библиотеку"
        on={() => {
          void write()
            .then(() => {
              set(defaults);
              return refresh();
            })
            .catch(() => error("Не удалось очистить библиотеку"));
        }}
      />
    </>
  );
}
function App({ initial }: { initial: Settings }) {
  const [s, state] = useState(initial),
    [page, go] = useState(0),
    [items, list] = useState<Entry[]>([]),
    [message, error] = useState(""),
    [status, statusSet] = useState("Сохранено");
  const latest = useRef(initial),
    pending = useRef(false),
    timer = useRef(0),
    frame = useRef(0);
  const [, tick] = useState(0);
  async function refresh() {
    try {
      list(await library());
    } catch {
      error("Библиотека недоступна");
    }
  }
  async function flush() {
    if (!pending.current) return;
    const next = latest.current;
    try {
      await save(next);
      if (next === latest.current) {
        pending.current = false;
        statusSet("Сохранено");
      }
    } catch {
      statusSet("Ошибка записи");
      error("Не удалось сохранить настройки. Проверьте свободное место.");
    }
  }
  function set(p: Partial<Settings>) {
    latest.current = { ...latest.current, ...p };
    state(latest.current);
    pending.current = true;
    statusSet("Сохраняю…");
    clearTimeout(timer.current);
    timer.current = window.setTimeout(flush, 180);
    if (!frame.current)
      frame.current = requestAnimationFrame(async () => {
        frame.current = 0;
        for (const tab of await chrome.tabs.query({
          url: "https://funpay.com/*",
        }))
          if (tab.id)
            void chrome.tabs
              .sendMessage(tab.id, { preview: latest.current })
              .catch(() => {});
      });
  }
  useEffect(() => {
    void refresh();
    function changed(
      changes: Record<string, chrome.storage.StorageChange>,
      area: string,
    ) {
      if (area === "local" && changes.aura && !pending.current) {
        void read().then((v) => {
          if (!pending.current) state((latest.current = v));
        });
        void refresh();
      }
    }
    chrome.storage.onChanged.addListener(changed);
    window.addEventListener("pagehide", flush);
    return () => {
      chrome.storage.onChanged.removeListener(changed);
      window.removeEventListener("pagehide", flush);
    };
  }, []);
  useEffect(() => {
    if (!s.comfort.night) return;
    let t = 0;
    function schedule() {
      t = window.setTimeout(
        () => {
          tick(Date.now());
          schedule();
        },
        60020 - (Date.now() % 60000),
      );
    }
    schedule();
    return () => clearTimeout(t);
  }, [s.comfort.night]);
  const c = adjusted(s),
    fg = ink(c.panel),
    accent = legible(c.button, c.panel);
  const base = ink(c.bg) === fg ? c.bg : mix(c.panel, fg, 0.03);
  const vars = {
    "--bg": base,
    "--panel": c.panel,
    "--fg": legible(c.text, c.panel),
    "--muted": legible(c.muted, c.panel),
    "--accent": accent,
    "--ink": ink(accent),
    "--line": mix(c.panel, fg, 0.16),
    "--soft": mix(c.panel, c.button, 0.13),
    colorScheme: fg === "#ffffff" ? "dark" : "light",
  } as CSSProperties;
  const props = { s, set, items, refresh, error };
  const Page = [Home, Themes, Background, Interface, Comfort][page];
  return (
    <div
      id="app"
      style={vars}
      className={s.comfort.still || !s.ui.motion ? "still" : ""}
    >
      <header>
        <img src="icons/48.png" alt="" />
        <b>
          FunPay <em>Aura</em>
        </b>
        <Toggle
          label="Включить оформление"
          v={s.enabled}
          on={(enabled) => set({ enabled })}
        />
      </header>
      <nav>
        {tabs.map((name, i) => {
          const Icon = icons[i];
          return (
            <button
              key={name}
              aria-current={page === i ? "page" : undefined}
              onClick={() => go(i)}
            >
              <Icon />
              {name}
            </button>
          );
        })}
      </nav>
      {!s.enabled && <aside>Оформление выключено</aside>}
      {message && (
        <aside role="alert">
          {message}
          <button onClick={() => error("")}>Закрыть</button>
        </aside>
      )}
      <main key={page}>
        <Page {...props} go={go} />
      </main>
      <footer>
        {status === "Сохранено" ? <CircleCheck /> : <CloudOff />}
        {status}
        <span>FunPay Aura · v{chrome.runtime.getManifest().version}</span>
      </footer>
    </div>
  );
}
read()
  .then((initial) =>
    createRoot(document.getElementById("root")!).render(
      <App initial={initial} />,
    ),
  )
  .catch(
    () =>
      (document.body.textContent =
        "Не удалось открыть настройки. Обновите расширение."),
  );
