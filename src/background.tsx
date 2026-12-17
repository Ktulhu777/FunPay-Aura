import { useState } from "react";
import { Trash2, Upload, Check, Plus, Film } from "lucide-react";
import { controls, Color, Reset, Row, type Props } from "./controls";
import { defaults } from "./model";
import { accept, addFile, remote } from "./files";
import { write, type Entry } from "./storage";
export const modes: Record<string, string> = {
  theme: "Цвет темы",
  color: "Сплошной цвет",
  gradient: "Градиент",
  image: "Фото или GIF",
  video: "Видео",
  slides: "Слайд-шоу",
};
export function Background({ s, set, items, refresh, error }: Props) {
  const b = s.bg,
    patch = (part: Partial<typeof b>) => set({ bg: { ...b, ...part } });
  const { range: r, color: c, toggle: t } = controls(b, patch);
  const [url, change] = useState(""),
    [busy, wait] = useState(false);
  const slides = b.mode === "slides",
    video = b.mode === "video",
    file = video || b.mode === "image" || slides;
  function select(item: Entry) {
    if (slides && !item.video)
      patch({
        slides: b.slides.includes(item.id)
          ? b.slides.filter((i) => i !== item.id)
          : [...b.slides, item.id],
      });
    else
      patch({
        mode: item.video ? "video" : "image",
        fit: item.video && b.fit === "repeat" ? "cover" : b.fit,
        id: item.id,
      });
  }
  async function load(files?: File[]) {
    if (busy) return;
    wait(true);
    const added: Entry[] = [];
    try {
      for (const f of files || [await remote(url)])
        added.push(await addFile(f));
      change("");
    } catch (e) {
      error(
        (e instanceof DOMException && e.name === "QuotaExceededError"
          ? "Недостаточно места. Удалите файлы из библиотеки."
          : e instanceof Error
            ? e.message
            : "Ошибка чтения.") +
          (!files
            ? " Проверьте ссылку и CORS или загрузите файл вручную."
            : ""),
      );
    } finally {
      if (added.length) {
        if (slides && added.every((a) => !a.video))
          patch({ slides: [...b.slides, ...added.map((i) => i.id)] });
        else select(added[0]);
      }
      await refresh();
      wait(false);
    }
  }
  return (
    <>
      <h2>Общий фон</h2>
      <section>
        <Row label="Тип">
          <select
            value={b.mode}
            onChange={(e) => {
              const mode = e.target.value;
              patch({
                mode,
                fit: mode === "video" && b.fit === "repeat" ? "cover" : b.fit,
                id:
                  items.find(
                    (i) => i.video === (mode === "video") && i.id === b.id,
                  )?.id || "",
              });
            }}
          >
            {Object.entries(modes).map(([v, n]) => (
              <option key={v} value={v}>
                {n}
              </option>
            ))}
          </select>
        </Row>
        {b.mode === "color" && c("color", "Цвет")}
        {b.mode === "gradient" && (
          <>
            {t("radial", "Радиальный")}
            {!b.radial && r("angle", "Угол", 0, 360, "°")}
            {b.stops.map((v, i) => (
              <div className="stop" key={i}>
                <Color
                  label={"Цвет " + (i + 1)}
                  v={v}
                  on={(x) =>
                    patch({ stops: b.stops.map((a, j) => (i === j ? x : a)) })
                  }
                />
                {b.stops.length > 2 && (
                  <button
                    title="Удалить цвет"
                    onClick={() =>
                      patch({ stops: b.stops.filter((_, j) => j !== i) })
                    }
                  >
                    <Trash2 />
                  </button>
                )}
              </div>
            ))}
            <button onClick={() => patch({ stops: [...b.stops, "#6592dc"] })}>
              <Plus />
              Добавить цвет
            </button>
          </>
        )}
        {slides && (
          <>
            <p>Отметьте несколько изображений в порядке показа.</p>
            {r("seconds", "Интервал", 3, 300, "с")}
            {t("random", "Случайный порядок")}
          </>
        )}
        {file && (
          <>
            {((!slides && b.id) || (slides && b.slides.length > 0)) && (
              <button
                onClick={() => patch({ mode: "theme", id: "", slides: [] })}
              >
                Убрать фон
              </button>
            )}
            <Row label="Размер">
              <select
                value={b.fit}
                onChange={(e) => patch({ fit: e.target.value })}
              >
                <option value="cover">Заполнить</option>
                <option value="contain">Вписать</option>
                <option value="fill">Растянуть</option>
                {!video && <option value="repeat">Повторять</option>}
              </select>
            </Row>
          </>
        )}
      </section>
      <h2>Библиотека</h2>
      <section>
        <label
          className="drop"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void load([...e.dataTransfer.files]);
          }}
        >
          <Upload />
          {busy ? "Загрузка…" : "Выберите или перетащите файлы"}
          <small>JPG, PNG, GIF, WEBP, MP4, WEBM · до 100 МБ</small>
          <input
            type="file"
            multiple
            hidden
            disabled={busy}
            accept={accept}
            onChange={(e) => {
              void load(Array.from(e.target.files || []));
              e.target.value = "";
            }}
          />
        </label>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void load();
          }}
        >
          <input
            type="url"
            required
            placeholder="Прямая ссылка"
            value={url}
            onChange={(e) => change(e.target.value)}
          />
          <button disabled={busy || !url} title="Загрузить">
            <Plus />
          </button>
        </form>
        <div className="library">
          {items.map((i) => {
            const selected = slides
              ? b.slides.includes(i.id)
              : file && b.id === i.id;
            return (
              <div key={i.id}>
                <button
                  title={i.name}
                  aria-pressed={selected}
                  onClick={() => select(i)}
                >
                  <img alt={i.name} src={i.thumb} />
                  {selected && (
                    <b>{slides ? b.slides.indexOf(i.id) + 1 : <Check />}</b>
                  )}
                  {i.video && <Film />}
                </button>
                <button
                  title="Удалить файл"
                  onClick={async () => {
                    if (confirm("Удалить файл из библиотеки?")) {
                      await write(i.id);
                      patch({
                        slides: b.slides.filter((a) => a !== i.id),
                        ...(b.id === i.id
                          ? { id: "", mode: slides ? "slides" : "theme" }
                          : {}),
                      });
                      await refresh();
                    }
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            );
          })}
        </div>
      </section>
      {b.mode !== "theme" && (
        <>
          <h2>Коррекция</h2>
          <section>
            {r("blur", "Размытие", 0, 30, "px")}
            {r("dim", "Затемнение")}
            {r("brightness", "Яркость", 20, 150)}
            {r("saturation", "Насыщенность", 0, 200)}
            {r("opacity", "Непрозрачность")}
            {r("zoom", "Масштаб", 100, 200)}
            {r("contrast", "Контрастность", 50, 150)}
            {r("x", "По горизонтали")}
            {r("y", "По вертикали")}
            {t("fixed", "Зафиксировать при прокрутке")}
          </section>
        </>
      )}
      <Reset label="Сбросить фон" on={() => set({ bg: defaults.bg })} />
    </>
  );
}
