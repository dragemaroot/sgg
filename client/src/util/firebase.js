import { getStorage, ref, getDownloadURL } from "firebase/storage";

export async function download(src) {
  const link = await getDownloadURL(ref(getStorage(), src));
  window.open(link);
}
