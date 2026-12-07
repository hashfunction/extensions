import { Action, ActionPanel, Icon, List, showToast, Toast } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { useState } from "react";
import { LibraryItem, searchLibrary, sendItem } from "./api";

const KIND_ICON: Record<string, Icon> = {
  book: Icon.Book,
  comic: Icon.Image,
  magazine: Icon.Document,
  puzzle: Icon.Pencil,
};

async function send(item: LibraryItem) {
  const toast = await showToast({ style: Toast.Style.Animated, title: `Sending ${item.title}…` });
  try {
    const r = await sendItem(item.id);
    if (r.preparing) {
      toast.style = Toast.Style.Success;
      toast.title = "Still preparing it";
      toast.message = "Send it again in a minute to finish.";
      return;
    }
    toast.style = Toast.Style.Success;
    toast.title = "Sent";
    toast.message = r.placedIn ? `${item.title} → ${r.placedIn}` : item.title;
  } catch (e) {
    toast.style = Toast.Style.Failure;
    toast.title = "Couldn't send it";
    toast.message = e instanceof Error ? e.message : String(e);
  }
}

export default function Command() {
  const [query, setQuery] = useState("");
  const { data, isLoading } = usePromise(
    async (q: string) => (q.trim().length >= 2 ? (await searchLibrary(q.trim())).items : []),
    [query],
  );
  return (
    <List
      isLoading={isLoading}
      onSearchTextChange={setQuery}
      throttle
      searchBarPlaceholder="Search free books, comics and magazines…"
    >
      {query.trim().length < 2 ? (
        <List.EmptyView
          icon={Icon.Book}
          title="Search the free library"
          description="Classics, comics, magazines and puzzle books, all free."
        />
      ) : null}
      {(data || []).map((item) => (
        <List.Item
          key={item.id}
          icon={KIND_ICON[item.kind] || Icon.Book}
          title={item.title}
          subtitle={item.by}
          accessories={item.year ? [{ text: String(item.year) }] : []}
          actions={
            <ActionPanel>
              <Action title="Send to My E-Reader" icon={Icon.Upload} onAction={() => send(item)} />
              <Action.OpenInBrowser title="Open on Fireside Folio" url={item.link} />
              <Action.CopyToClipboard title="Copy Link" content={item.link} />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
