export interface CustomChannel {
  id: string;
  name: string;
  url: string;
  logo: string;
}

export const STORE_KEY = "cinider:livetv:custom";
export const CHANGE_EVENT = "cinider:livetv:changed";

export const loadChannels = (): CustomChannel[] => {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
  } catch {
    return [];
  }
};

export const saveChannels = (channels: CustomChannel[]) => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(channels));
  } catch {
    /* storage full */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

/** Subscribe to channel changes in this tab and other tabs. */
export const subscribeChannels = (cb: () => void) => {
  const onStorage = (e: StorageEvent) => { if (e.key === STORE_KEY) cb(); };
  window.addEventListener(CHANGE_EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
};
