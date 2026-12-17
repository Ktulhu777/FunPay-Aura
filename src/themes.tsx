import { useState } from "react";
import {
  Star,
  Copy,
  Trash2,
  Pencil,
  ImagePlus,
  Plus,
  Check,
} from "lucide-react";
import { Color, Reset, type Props } from "./controls";
import {
  current,
  themes,
  defaults,
  ink,
  contrast,
  type Theme,
  type Colors,
} from "./model";
import { fromPhoto } from "./photo";
export function choose({ s, set }: Props, id: string) {
  set({ theme: id, comfort: { ...s.comfort, night: false } });
}
const names = {
  bg: "Основной фон",
  panel: "Панели",
  text: "Текст",
  muted: "Вторичный текст",
  button: "Кнопки",
  link: "Ссылки",
  border: "Границы",
  success: "Успех",
  error: "Ошибка",
  warning: "Предупреждение",
  active: "Активные элементы",
  hover: "При наведении",
};
export function Themes(p: Props) {
  const { s, set, error } = p;
  const [draft, edit] = useState<Theme>();
  const active = current(s);
  function create(c: Colors, name = "Новая тема") {
    edit({ id: crypto.randomUUID(), name, c });
    document.querySelector("main")?.scrollTo(0, 0);
  }
  function remove(id: string) {
    if (!confirm("Удалить тему?")) return;
    const f = s.comfort;
    set({
      custom: s.custom.filter((t) => t.id !== id),
      theme: s.theme === id ? "Dark" : s.theme,
      favorites: s.favorites.filter((v) => v !== id),
      comfort: {
        ...f,
        day: f.day === id ? "Light" : f.day,
        dark: f.dark === id ? "Midnight" : f.dark,
      },
    });
  }
  if (draft) {
    const { c, id, name } = draft;
    const ratio = Math.min(
      ...[c.bg, c.panel].flatMap((b) =>
        [c.text, c.muted, c.link].map((x) => contrast(x, b)),
      ),
    );
    return (
      <>
        <h2>Конструктор темы</h2>
        <section>
          <input
            aria-label="Название темы"
            value={name}
            onChange={(e) => edit({ ...draft, name: e.target.value })}
          />
          <div className="sample" style={{ background: c.bg, color: c.text }}>
            <div
              style={{ background: c.panel, border: "1px solid " + c.border }}
            >
              <b>FunPay Aura</b>
              <p style={{ color: c.muted }}>
                Пример текста · <span style={{ color: c.link }}>Ссылка</span>
              </p>
              <span
                style={{
                  background: c.button,
                  color: ink(c.button),
                  padding: "5px 12px",
                  borderRadius: 6,
                }}
              >
                Кнопка
              </span>
            </div>
          </div>
          <p>
            Минимальный контраст {ratio.toFixed(2)}:1 ·{" "}
            {ratio < 4.5 ? "Рекомендуется от 4.5:1" : "Достаточный"}
          </p>
          {(Object.keys(names) as (keyof Colors)[]).map((k) => (
            <Color
              key={k}
              label={names[k]}
              v={c[k]}
              on={(v) => edit({ ...draft, c: { ...c, [k]: v } })}
            />
          ))}
        </section>
        <div className="actions sticky">
          <button onClick={() => edit(undefined)}>Отмена</button>
          <button
            className="primary"
            disabled={!name.trim()}
            onClick={() => {
              const item = { ...draft, name: name.trim() };
              set({
                custom: s.custom.some((t) => t.id === id)
                  ? s.custom.map((t) => (t.id === id ? item : t))
                  : [...s.custom, item],
                theme: id,
                comfort: { ...s.comfort, night: false },
              });
              edit(undefined);
            }}
          >
            Применить
          </button>
        </div>
      </>
    );
  }
  const fav = (id: string) => s.favorites.includes(id);
  return (
    <>
      <h2>Темы</h2>
      <div className="actions">
        <button className="primary" onClick={() => create(active.c)}>
          <Plus />
          Создать
        </button>
        <label className="btn">
          <ImagePlus />
          Из фото
          <input
            hidden
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file)
                try {
                  create(await fromPhoto(file), "Из фотографии");
                } catch {
                  error(
                    "Не удалось прочитать фото. Выберите изображение до 32 МБ.",
                  );
                }
              e.target.value = "";
            }}
          />
        </label>
      </div>
      {s.comfort.night && <p>Выбор темы вручную отключит расписание.</p>}
      {themes(s)
        .sort((a, b) => Number(fav(b.id)) - Number(fav(a.id)))
        .map(({ id, c, name }) => {
          const custom = s.custom.find((t) => t.id === id);
          return (
            <section className="theme" key={id}>
              <button className="pick" onClick={() => choose(p, id)}>
                <span
                  className="tile"
                  style={{
                    background:
                      "linear-gradient(130deg," +
                      c.bg +
                      " 38%," +
                      c.panel +
                      " 38% 68%," +
                      c.button +
                      " 68%)",
                  }}
                />
                {name}
                {active.id === id && <Check />}
              </button>
              <div className="actions">
                <button
                  title="Избранное"
                  onClick={() =>
                    set({
                      favorites: fav(id)
                        ? s.favorites.filter((v) => v !== id)
                        : [...s.favorites, id],
                    })
                  }
                >
                  <Star fill={fav(id) ? "currentColor" : "none"} />
                </button>
                <button
                  title="Дублировать"
                  onClick={() => create(c, name + " · копия")}
                >
                  <Copy />
                </button>
                {custom && (
                  <>
                    <button
                      title="Изменить название и цвета"
                      onClick={() => edit(custom)}
                    >
                      <Pencil />
                    </button>
                    <button title="Удалить" onClick={() => remove(id)}>
                      <Trash2 />
                    </button>
                  </>
                )}
              </div>
            </section>
          );
        })}
      <Reset
        label="Восстановить стандартные темы и удалить свои"
        on={() =>
          set({
            custom: [],
            favorites: [],
            theme: "Dark",
            comfort: {
              ...s.comfort,
              night: false,
              day: defaults.comfort.day,
              dark: defaults.comfort.dark,
            },
          })
        }
      />
    </>
  );
}
