import { controls, Color, Reset, Row, type Props } from "./controls";
import { current, defaults, surfaces, themes } from "./model";
export function Interface({ s, set }: Props) {
  const u = s.ui,
    patch = (p: Partial<typeof u>) => set({ ui: { ...u, ...p } });
  const { range: r, color: c, toggle: t } = controls(u, patch);
  return (
    <>
      <h2>Прозрачность</h2>
      <section>
        {t("advanced", "Настроить по элементам")}
        {u.advanced
          ? (Object.keys(surfaces) as (keyof typeof surfaces)[]).map((k) =>
              r(k, surfaces[k]),
            )
          : r("alpha", "Непрозрачность")}
        <p>
          Для всплывающих окон минимум 90%. Подтверждения и платёжные блоки
          остаются непрозрачными.
        </p>
      </section>
      <h2>Поверхности</h2>
      <section>
        {t("glass", "Матовое стекло")}
        {u.glass && r("blur", "Размытие", 0, 30, "px")}
        {r("radius", "Скругление", 0, 24, "px")}
        <Color
          label="Границы"
          v={u.line || current(s).c.border}
          on={(line) => patch({ line })}
        />
        {u.line && (
          <button onClick={() => patch({ line: "" })}>Цвет из темы</button>
        )}
        {r("width", "Толщина", 0, 5, "px")}
      </section>
      <h2>Свет и тень</h2>
      <section>
        {c("shadow", "Цвет тени")}
        {r("strength", "Интенсивность тени")}
        {c("glow", "Неоновое свечение")}
        {r("neon", "Интенсивность свечения")}
      </section>
      <h2>Движение</h2>
      <section>
        {t("motion", "Анимации")}
        {u.motion && r("duration", "Переходы", 0, 500, "мс")}
        {s.comfort.still && <p>Анимации отключены в разделе «Комфорт».</p>}
      </section>
      <Reset on={() => set({ ui: defaults.ui })} />
    </>
  );
}
export function Comfort({ s, set }: Props) {
  const f = s.comfort,
    patch = (p: Partial<typeof f>) => set({ comfort: { ...f, ...p } });
  const { range: r, toggle: t } = controls(f, patch);
  return (
    <>
      <h2>Комфорт</h2>
      <section>
        {r("brightness", "Яркость", 70, 130)}
        {r("contrast", "Контрастность", 75, 130)}
        {r("warmth", "Теплота")}
        {r("font", "Размер текста", 85, 125)}
        {t("still", "Отключить анимации")}
      </section>
      <h2>Расписание</h2>
      <section>
        {t("night", "Ночной режим")}
        {f.night && (
          <>
            {(["day", "dark"] as const).map((k) => (
              <Row key={k} label={k === "day" ? "Дневная тема" : "Ночная тема"}>
                <select
                  value={f[k]}
                  onChange={(e) => patch({ [k]: e.target.value })}
                >
                  {themes(s).map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </select>
              </Row>
            ))}
            {(["start", "end"] as const).map((k) => (
              <Row key={k} label={k === "start" ? "Начало ночи" : "Конец ночи"}>
                <input
                  type="time"
                  value={f[k]}
                  onChange={(e) => {
                    if (e.target.value) patch({ [k]: e.target.value });
                  }}
                />
              </Row>
            ))}
            <p>
              По местному времени устройства.{" "}
              {f.start === f.end &&
                "При одинаковом времени ночная тема активна круглые сутки."}
            </p>
          </>
        )}
      </section>
      <Reset on={() => set({ comfort: defaults.comfort })} />
    </>
  );
}
