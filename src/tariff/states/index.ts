// Every state/UT with a domestic tariff file. Add one import + one entry per state.
import type { StateTariffFile } from "../../engine/generic";
import { TG } from "./TG";

export const STATE_TARIFFS: Record<string, StateTariffFile> = { TG };

/** States whose figures matched real bills and may show rupees to everyone. Kerala uses its own board ("kseb"). */
export const VERIFIED_STATES = new Set<string>([]);
