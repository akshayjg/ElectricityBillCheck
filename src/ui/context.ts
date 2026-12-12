import type { Lang, T } from "../i18n/index";
import type { Store } from "../store";

export type AppContext = {
  store: Store;
  /** Persists and re-renders; false (with a message shown) if the phone's storage is full. */
  save(next: Store): boolean;
  t: T;
  lang: Lang;
  go(route: string): void;
  storage: Storage;
};
export type Screen = (root: HTMLElement, ctx: AppContext) => void;
