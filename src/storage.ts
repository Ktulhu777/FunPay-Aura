import { migrate, type Settings } from "./model";
export const read = async () =>
  migrate(
    (await chrome.storage.local.get("aura")).aura as Settings | undefined,
  );
export const save = (aura: Settings) => chrome.storage.local.set({ aura });
export type Entry = { id: string; name: string; video: boolean; thumb: string };
let db: Promise<IDBDatabase> | undefined;
function open() {
  return (db ??= new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open("funpay-aura", 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore("library");
      r.result.createObjectStore("files");
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  }));
}
export async function write(entry?: Entry | string, file?: Blob) {
  const connection = await open();
  return new Promise<void>((ok, fail) => {
    const tx = connection.transaction(["library", "files"], "readwrite");
    tx.oncomplete = () => ok();
    tx.onabort = () => fail(tx.error);
    for (const name of ["library", "files"]) {
      const store = tx.objectStore(name);
      if (!entry) store.clear();
      else if (typeof entry === "string") store.delete(entry);
      else store.put(name === "files" ? file : entry, entry.id);
    }
  });
}
async function query<T>(
  name: string,
  fn: (s: IDBObjectStore) => IDBRequest<T>,
) {
  const store = (await open()).transaction(name).objectStore(name);
  return new Promise<T>((ok, fail) => {
    const r = fn(store);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
}
export const library = () => query<Entry[]>("library", (s) => s.getAll());
export const media = (id: string) =>
  query<Blob | undefined>("files", (s) => s.get(id));
