import { BrowserExtension, Clipboard, environment, getPreferenceValues } from "@raycast/api";

const BASE = "https://firesidefolio.com";

type Preferences = { apiKey: string; device?: string };

export type LibraryItem = { id: string; title: string; by: string; kind: string; year: number | null; link: string };

async function call<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const { apiKey } = getPreferenceValues<Preferences>();
  const res = await fetch(BASE + path, {
    method: init.method || "GET",
    headers: {
      authorization: `Bearer ${apiKey.trim()}`,
      "user-agent": `FiresideFolio-Raycast/${environment.extensionName}`,
      ...(init.body ? { "content-type": "application/json" } : {}),
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error || `Fireside Folio answered ${res.status}`);
  return data;
}

export function device(): string | undefined {
  return getPreferenceValues<Preferences>().device || undefined;
}

// The front browser tab (through the Raycast browser extension), or a link on the clipboard.
export async function currentPage(): Promise<{ url: string; title?: string }> {
  try {
    const tabs = await BrowserExtension.getTabs();
    const tab = tabs.find((t) => t.active) || tabs[0];
    if (tab?.url && /^https?:/.test(tab.url)) return { url: tab.url, title: tab.title };
  } catch {
    // No browser extension: fall back to the clipboard.
  }
  const text = (await Clipboard.readText())?.trim();
  if (text && /^https?:\/\/\S+$/.test(text)) return { url: text };
  throw new Error("Open the page in your browser (with the Raycast browser extension) or copy its link first.");
}

export function saveLink(url: string, title: string | undefined, now: boolean) {
  return call<{ saved?: boolean; sent?: boolean; title?: string; count?: number }>("/v1/save", {
    method: "POST",
    body: { url, title, now },
  });
}

export function searchLibrary(q: string) {
  return call<{ total: number; items: LibraryItem[] }>(`/v1/library?limit=30&q=${encodeURIComponent(q)}`);
}

export function sendItem(id: string) {
  return call<{ preparing?: boolean; title?: string; name?: string; placedIn?: string }>("/v1/send", {
    method: "POST",
    body: { id, device: device() },
  });
}
