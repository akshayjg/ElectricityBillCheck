// Every state/UT tariff file in this folder is picked up automatically: add <CODE>.ts exporting `const <CODE>`.
import type { StateTariffFile } from "../../engine/generic";

const modules = import.meta.glob<Record<string, StateTariffFile>>("./[A-Z][A-Z].ts", { eager: true });

export const STATE_TARIFFS: Record<string, StateTariffFile> = Object.fromEntries(
  Object.entries(modules).map(([path, mod]) => {
    const code = path.slice(2, 4);
    const file = mod[code];
    if (!file || file.state !== code) throw new Error(`${path} must export const ${code} with state "${code}"`);
    return [code, file];
  }),
);

/** States whose figures matched real bills and may show rupees to everyone. Kerala uses its own board ("kseb"). */
export const VERIFIED_STATES = new Set<string>([]);
