import { showToast, Toast } from "@raycast/api";
import { currentPage, saveLink } from "./api";

export default async function Command() {
  const toast = await showToast({ style: Toast.Style.Animated, title: "Saving for Daily reads…" });
  try {
    const page = await currentPage();
    const r = await saveLink(page.url, page.title, false);
    toast.style = Toast.Style.Success;
    toast.title = "Saved for your next edition";
    toast.message = r.count ? `${r.count} waiting` : page.title || page.url;
  } catch (e) {
    toast.style = Toast.Style.Failure;
    toast.title = "Couldn't save it";
    toast.message = e instanceof Error ? e.message : String(e);
  }
}
