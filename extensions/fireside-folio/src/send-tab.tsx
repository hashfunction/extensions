import { showToast, Toast } from "@raycast/api";
import { currentPage, saveLink } from "./api";

export default async function Command() {
  const toast = await showToast({ style: Toast.Style.Animated, title: "Sending to your e-reader…" });
  try {
    const page = await currentPage();
    const r = await saveLink(page.url, page.title, true);
    toast.style = Toast.Style.Success;
    toast.title = "Sent";
    toast.message = r.title || page.title || page.url;
  } catch (e) {
    toast.style = Toast.Style.Failure;
    toast.title = "Couldn't send it";
    toast.message = e instanceof Error ? e.message : String(e);
  }
}
