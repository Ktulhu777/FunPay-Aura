import { media } from "./storage";
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
chrome.runtime.onConnect.addListener((port) => {
  if (port.sender?.origin !== "https://funpay.com" || port.name !== "aura")
    return;
  let closed = false;
  port.onDisconnect.addListener(() => (closed = true));
  port.onMessage.addListener(async (id: string) => {
    try {
      const blob = await media(id);
      if (!blob) throw Error();
      for (let i = 0; i < blob.size && !closed; i += 1024 ** 2) {
        const data = await new Promise<string>((ok, fail) => {
          const r = new FileReader();
          r.onload = () => ok(String(r.result).split(",")[1]);
          r.onerror = fail;
          r.readAsDataURL(blob.slice(i, i + 1024 ** 2));
        });
        if (!closed) port.postMessage({ data });
      }
      if (!closed) port.postMessage({ type: blob.type });
    } catch {
      if (!closed) port.disconnect();
    }
  });
});
