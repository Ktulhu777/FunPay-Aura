import { write, type Entry } from "./storage";
export const accept =
  "image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm";
const limit = 100 * 1024 ** 2;
function check(n: number) {
  if (n > limit) throw Error("Максимальный размер файла — 100 МБ");
}
export async function remote(path: string) {
  const url = new URL(path);
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.password ||
    url.username
  )
    throw Error("Нужна прямая ссылка HTTP или HTTPS без данных входа");
  const res = await fetch(url, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(45000),
    redirect: "error",
  });
  if (!res.ok || !res.body) throw Error("Файл недоступен");
  check(Number(res.headers.get("Content-Length")));
  const reader = res.body.getReader(),
    chunks: BlobPart[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      check(size);
      chunks.push(value as BlobPart);
    }
  } finally {
    await reader.cancel();
  }
  return new File(chunks, url.pathname.split("/").pop() || "Фон", {
    type: res.headers.get("Content-Type")?.split(";")[0] || "",
  });
}
export async function addFile(file: File) {
  check(file.size);
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const magic = String.fromCharCode(...head);
  const type = magic.startsWith("ÿØÿ")
    ? "image/jpeg"
    : magic.startsWith("\x89PNG")
      ? "image/png"
      : magic.startsWith("GIF8")
        ? "image/gif"
        : magic.startsWith("RIFF") && magic.slice(8, 12) === "WEBP"
          ? "image/webp"
          : magic.slice(4, 8) === "ftyp"
            ? "video/mp4"
            : magic.startsWith("\x1aE\xdf\xa3")
              ? "video/webm"
              : "";
  if (!type) throw Error("Неизвестный формат или повреждённый файл");
  const blob = file.slice(0, file.size, type),
    video = type.startsWith("video");
  const el = video ? document.createElement("video") : new Image(),
    url = URL.createObjectURL(blob);
  try {
    await new Promise<void>((ok, fail) => {
      const timer = setTimeout(
        () => fail(Error("Не удалось прочитать файл")),
        15000,
      );
      el.onload = el.onloadeddata = () => {
        clearTimeout(timer);
        ok();
      };
      el.onerror = () => {
        clearTimeout(timer);
        fail(Error("Повреждённый файл или неподдерживаемый кодек"));
      };
      el.src = url;
    });
    const [w, h] =
      el instanceof HTMLVideoElement
        ? [el.videoWidth, el.videoHeight]
        : [el.naturalWidth, el.naturalHeight];
    if (!w || !h || w * h > 50000000)
      throw Error("Проверьте разрешение файла (до 50 Мп)");
    const canvas = document.createElement("canvas");
    canvas.width = 240;
    canvas.height = 135;
    const scale = Math.max(240 / w, 135 / h);
    canvas
      .getContext("2d")!
      .drawImage(
        el,
        (240 - w * scale) / 2,
        (135 - h * scale) / 2,
        w * scale,
        h * scale,
      );
    const entry: Entry = {
      id: crypto.randomUUID(),
      video,
      name: file.name,
      thumb: canvas.toDataURL("image/jpeg", 0.78),
    };
    await write(entry, blob);
    return entry;
  } finally {
    URL.revokeObjectURL(url);
    el.removeAttribute("src");
    if (el instanceof HTMLVideoElement) el.load();
  }
}
