// Hidden-drain cards. ALL Malayalam text is a draft awaiting native review; all `unitsPerDay`
// ranges are placeholders awaiting an electrician's review (`reviewed: false` shows "being checked").
// Checks may only ask people to switch appliances, plugs and the main switch.
import type { BoardId } from "../boards";
import type { Lang } from "../i18n/languages";

export type Text = { ml: string; en: string };
export type DrainCard = {
  id: string;
  name: Text;
  why: Text;
  check: Text;
  fix: Text;
  unitsPerDay: [number, number]; // typical waste range; [0, 0] = saves money another way
  alwaysOn: boolean; // wastes power around the clock (shows up in the always-on test)
  needsElectrician: boolean;
  reviewed: boolean;
  onlyBoard?: BoardId; // shown only for this board
};

export const DRAINS: DrainCard[] = [
  {
    id: "inverter",
    name: { en: "Old inverter or weak battery", ml: "പഴയ ഇൻവെർട്ടർ / ദുർബലമായ ബാറ്ററി" },
    why: {
      en: "An inverter charges its battery day and night. An old battery that no longer holds charge keeps the charger working, and an old inverter wastes power just staying on.",
      ml: "ഇൻവെർട്ടർ രാവും പകലും ബാറ്ററി ചാർജ് ചെയ്തുകൊണ്ടിരിക്കും. ചാർജ് നിൽക്കാത്ത പഴയ ബാറ്ററി ചാർജറിനെ നിരന്തരം പ്രവർത്തിപ്പിക്കും; പഴയ ഇൻവെർട്ടർ ഓണായിരിക്കുമ്പോൾത്തന്നെ വൈദ്യുതി പാഴാക്കും.",
    },
    check: {
      en: "Do the blink test twice: once with the inverter on as usual, once with the inverter's mains switch off. The difference is what it uses.",
      ml: "ബ്ലിങ്ക് ടെസ്റ്റ് രണ്ടു തവണ ചെയ്യുക: ഇൻവെർട്ടർ സാധാരണ പോലെ ഓണാക്കി ഒരിക്കൽ, ഇൻവെർട്ടറിന്റെ മെയിൻസ് സ്വിച്ച് ഓഫാക്കി ഒരിക്കൽ. വ്യത്യാസമാണ് അതിന്റെ ഉപയോഗം.",
    },
    fix: {
      en: "If it uses more than about 50 W with a full battery, have the battery tested at a battery shop. Batteries usually last 3–5 years. Top up distilled water if it's a tubular battery.",
      ml: "ബാറ്ററി നിറഞ്ഞിരിക്കുമ്പോഴും ഏകദേശം 50 W-ൽ കൂടുതൽ എടുക്കുന്നുണ്ടെങ്കിൽ ബാറ്ററി ഷോപ്പിൽ പരിശോധിപ്പിക്കുക. ബാറ്ററികൾ സാധാരണ 3–5 വർഷം നിൽക്കും. ട്യൂബുലാർ ബാറ്ററിയാണെങ്കിൽ ഡിസ്റ്റിൽഡ് വാട്ടർ ഒഴിക്കുക.",
    },
    unitsPerDay: [0.5, 2], alwaysOn: true, needsElectrician: false, reviewed: false,
  },
  {
    id: "pump",
    name: { en: "Water pump running too long", ml: "അധികനേരം ഓടുന്ന വാട്ടർ പമ്പ്" },
    why: {
      en: "A leaking foot valve, a tank leak or a stuck float switch makes the pump run longer, or start again and again.",
      ml: "ചോരുന്ന ഫൂട്ട് വാൽവ്, ടാങ്കിലെ ചോർച്ച, അല്ലെങ്കിൽ കുടുങ്ങിയ ഫ്ലോട്ട് സ്വിച്ച് എന്നിവ പമ്പിനെ കൂടുതൽ നേരം ഓടിക്കുകയോ വീണ്ടും വീണ്ടും ഓണാക്കുകയോ ചെയ്യും.",
    },
    check: {
      en: "Time how long the tank takes to fill and compare with what it used to take. Listen at night for the pump starting on its own. Check the tank isn't overflowing.",
      ml: "ടാങ്ക് നിറയാൻ എത്ര സമയം എടുക്കുന്നു എന്ന് നോക്കി മുമ്പത്തേതുമായി താരതമ്യം ചെയ്യുക. രാത്രി പമ്പ് തനിയെ ഓണാകുന്നുണ്ടോ എന്ന് ശ്രദ്ധിക്കുക. ടാങ്ക് കവിഞ്ഞൊഴുകുന്നില്ലെന്ന് ഉറപ്പാക്കുക.",
    },
    fix: {
      en: "Get a plumber or electrician to check the foot valve, float switch and pipes.",
      ml: "ഫൂട്ട് വാൽവ്, ഫ്ലോട്ട് സ്വിച്ച്, പൈപ്പുകൾ എന്നിവ പ്ലംബറെയോ ഇലക്ട്രീഷ്യനെയോ കൊണ്ട് പരിശോധിപ്പിക്കുക.",
    },
    unitsPerDay: [0.5, 3], alwaysOn: true, needsElectrician: true, reviewed: false,
  },
  {
    id: "fridge",
    name: { en: "Fridge", ml: "ഫ്രിഡ്ജ്" },
    why: {
      en: "A worn door seal, thick frost, or a fridge pushed against the wall makes the compressor run much longer. Fridges over 10 years old use far more power.",
      ml: "പഴകിയ ഡോർ സീൽ, കട്ടിയുള്ള ഐസ്, ചുമരിനോട് ചേർത്തുവച്ച ഫ്രിഡ്ജ് എന്നിവ കംപ്രസ്സറിനെ കൂടുതൽ നേരം ഓടിക്കും. 10 വർഷത്തിലധികം പഴക്കമുള്ള ഫ്രിഡ്ജുകൾ വളരെ കൂടുതൽ വൈദ്യുതി എടുക്കും.",
    },
    check: {
      en: "Close the door on a sheet of paper: if it slides out easily, the seal is worn. Look for frost thicker than about 5 mm. Leave a hand's gap behind the fridge.",
      ml: "ഒരു കടലാസ് വാതിലിനിടയിൽ വച്ച് അടയ്ക്കുക: എളുപ്പം വലിച്ചെടുക്കാൻ പറ്റുന്നുണ്ടെങ്കിൽ സീൽ പഴകി. ഏകദേശം 5 mm-ൽ കൂടുതൽ കട്ടിയുള്ള ഐസ് ഉണ്ടോ എന്ന് നോക്കുക. ഫ്രിഡ്ജിന് പിന്നിൽ ഒരു കൈപ്പത്തി അകലം വിടുക.",
    },
    fix: {
      en: "Replace the door seal, defrost regularly, and move it away from the wall and the stove. When it dies, replace it with a star-rated model.",
      ml: "ഡോർ സീൽ മാറ്റുക, പതിവായി ഡീഫ്രോസ്റ്റ് ചെയ്യുക, ചുമരിൽ നിന്നും അടുപ്പിൽ നിന്നും മാറ്റിവയ്ക്കുക. കേടാകുമ്പോൾ സ്റ്റാർ റേറ്റിങ്ങുള്ള മോഡൽ വാങ്ങുക.",
    },
    unitsPerDay: [0.5, 2], alwaysOn: true, needsElectrician: false, reviewed: false,
  },
  {
    id: "geyser",
    name: { en: "Geyser (water heater)", ml: "ഗീസർ (വാട്ടർ ഹീറ്റർ)" },
    why: {
      en: "A geyser left on keeps reheating its tank. A faulty thermostat can keep it heating non-stop.",
      ml: "ഓണാക്കിയിട്ട ഗീസർ ടാങ്കിലെ വെള്ളം വീണ്ടും വീണ്ടും ചൂടാക്കിക്കൊണ്ടിരിക്കും. കേടായ തെർമോസ്റ്റാറ്റ് അതിനെ നിർത്താതെ ചൂടാക്കിക്കൊണ്ടിരിക്കാം.",
    },
    check: {
      en: "Once the water is hot and the geyser's light goes off, do the blink test. If the meter still flashes fast with only the geyser on, the thermostat may be faulty.",
      ml: "വെള്ളം ചൂടായി ഗീസറിന്റെ ലൈറ്റ് അണഞ്ഞശേഷം ബ്ലിങ്ക് ടെസ്റ്റ് ചെയ്യുക. ഗീസർ മാത്രം ഓണായിരിക്കുമ്പോഴും മീറ്റർ വേഗത്തിൽ മിന്നുന്നുണ്ടെങ്കിൽ തെർമോസ്റ്റാറ്റ് കേടായിരിക്കാം.",
    },
    fix: {
      en: "Switch it on 15–20 minutes before use and off after. A faulty thermostat needs an electrician.",
      ml: "ഉപയോഗിക്കുന്നതിന് 15–20 മിനിറ്റ് മുമ്പ് ഓണാക്കി, കഴിഞ്ഞാൽ ഓഫാക്കുക. കേടായ തെർമോസ്റ്റാറ്റിന് ഇലക്ട്രീഷ്യനെ വിളിക്കുക.",
    },
    unitsPerDay: [1, 4], alwaysOn: false, needsElectrician: false, reviewed: false,
  },
  {
    id: "leakage",
    name: { en: "Earth leakage in old wiring", ml: "പഴയ വയറിങ്ങിലെ എർത്ത് ലീക്കേജ്" },
    why: {
      en: "Damaged insulation lets current leak to earth. The meter counts it, and it can be a shock risk.",
      ml: "കേടായ ഇൻസുലേഷനിലൂടെ കറന്റ് എർത്തിലേക്ക് ചോരും. മീറ്റർ അതും കണക്കാക്കും; ഷോക്ക് അപകടവും ഉണ്ടാകാം.",
    },
    check: {
      en: "Do the everything-off test in this app: switch off and unplug every appliance, keep the main switch on, and watch the meter light for 5 minutes.",
      ml: "ഈ ആപ്പിലെ 'എല്ലാം ഓഫ്' ടെസ്റ്റ് ചെയ്യുക: എല്ലാ ഉപകരണങ്ങളും ഓഫാക്കി പ്ലഗ് ഊരുക, മെയിൻ സ്വിച്ച് ഓണായിത്തന്നെ വയ്ക്കുക, 5 മിനിറ്റ് മീറ്ററിലെ ലൈറ്റ് നോക്കുക.",
    },
    fix: {
      en: "If the light still flashes, call a licensed electrician. Don't open the board yourself. Ask about fitting an RCCB (ELCB).",
      ml: "ലൈറ്റ് ഇപ്പോഴും മിന്നുന്നുണ്ടെങ്കിൽ ലൈസൻസുള്ള ഇലക്ട്രീഷ്യനെ വിളിക്കുക. ബോർഡ് സ്വയം തുറക്കരുത്. RCCB (ELCB) ഘടിപ്പിക്കുന്നതിനെക്കുറിച്ച് ചോദിക്കുക.",
    },
    unitsPerDay: [0.5, 5], alwaysOn: true, needsElectrician: true, reviewed: false,
  },
  {
    id: "standby",
    name: { en: "Things left on standby", ml: "സ്റ്റാൻഡ്‌ബൈയിൽ കിടക്കുന്ന ഉപകരണങ്ങൾ" },
    why: {
      en: "Set-top boxes, TVs, computers, speakers and chargers draw power even when 'off'.",
      ml: "സെറ്റ്-ടോപ്പ് ബോക്സ്, ടിവി, കമ്പ്യൂട്ടർ, സ്പീക്കർ, ചാർജറുകൾ എന്നിവ 'ഓഫ്' ആയിരിക്കുമ്പോഴും വൈദ്യുതി എടുക്കും.",
    },
    check: {
      en: "Do the always-on test, then switch these off at the plug and test again.",
      ml: "ഓൾവേസ്-ഓൺ ടെസ്റ്റ് ചെയ്യുക, പിന്നെ ഇവ പ്ലഗ്ഗിൽ നിന്ന് ഓഫാക്കി വീണ്ടും ടെസ്റ്റ് ചെയ്യുക.",
    },
    fix: {
      en: "Switch them off at the plug at night, or use an extension board with a switch.",
      ml: "രാത്രി ഇവ പ്ലഗ്ഗിൽ നിന്ന് ഓഫാക്കുക, അല്ലെങ്കിൽ സ്വിച്ചുള്ള എക്സ്റ്റൻഷൻ ബോർഡ് ഉപയോഗിക്കുക.",
    },
    unitsPerDay: [0.3, 1.5], alwaysOn: true, needsElectrician: false, reviewed: false,
  },
  {
    id: "fans",
    name: { en: "Old fans and regulators", ml: "പഴയ ഫാനുകളും റെഗുലേറ്ററുകളും" },
    why: {
      en: "Old ceiling fans use about 75 W; new BLDC fans use about 30 W. Old resistor-type regulators waste power as heat at low speed.",
      ml: "പഴയ സീലിങ് ഫാനുകൾ ഏകദേശം 75 W എടുക്കും; പുതിയ BLDC ഫാനുകൾ ഏകദേശം 30 W മാത്രം. പഴയ റെസിസ്റ്റർ-ടൈപ്പ് റെഗുലേറ്ററുകൾ കുറഞ്ഞ വേഗതയിൽ വൈദ്യുതി ചൂടായി പാഴാക്കും.",
    },
    check: {
      en: "Measure one fan with the blink test. Run a fan on low for an hour: if the regulator's front plate feels warm, it's the old resistor type.",
      ml: "ഒരു ഫാൻ ബ്ലിങ്ക് ടെസ്റ്റ് കൊണ്ട് അളക്കുക. ഒരു മണിക്കൂർ ഫാൻ കുറഞ്ഞ വേഗതയിൽ ഓടിക്കുക: റെഗുലേറ്ററിന്റെ മുൻഭാഗം ചൂടാകുന്നുണ്ടെങ്കിൽ അത് പഴയ റെസിസ്റ്റർ ടൈപ്പ് ആണ്.",
    },
    fix: {
      en: "Replace old regulators with electronic ones; when a fan needs replacing, choose a BLDC fan.",
      ml: "പഴയ റെഗുലേറ്ററുകൾക്ക് പകരം ഇലക്ട്രോണിക് റെഗുലേറ്ററുകൾ വയ്ക്കുക; ഫാൻ മാറ്റേണ്ടിവരുമ്പോൾ BLDC ഫാൻ തിരഞ്ഞെടുക്കുക.",
    },
    unitsPerDay: [0.3, 1.5], alwaysOn: false, needsElectrician: false, reviewed: false,
  },
  {
    id: "lights",
    name: { en: "Old bulbs and tube lights", ml: "പഴയ ബൾബുകളും ട്യൂബ് ലൈറ്റുകളും" },
    why: {
      en: "An old 60 W bulb gives the same light as a 9 W LED. Old tube lights with chokes use about 50 W, against about 20 W for an LED tube.",
      ml: "പഴയ 60 W ബൾബ് 9 W LED-യുടെ അതേ വെളിച്ചമേ തരൂ. ചോക്കുള്ള പഴയ ട്യൂബ് ലൈറ്റ് ഏകദേശം 50 W എടുക്കും; LED ട്യൂബ് ഏകദേശം 20 W മാത്രം.",
    },
    check: {
      en: "Count the non-LED bulbs and tubes in the house, and how long each is on.",
      ml: "വീട്ടിലെ LED അല്ലാത്ത ബൾബുകളും ട്യൂബുകളും എണ്ണുക, ഓരോന്നും എത്ര നേരം കത്തുന്നു എന്നും.",
    },
    fix: {
      en: "Replace them with LEDs, starting with the lights that are on longest.",
      ml: "ഏറ്റവും കൂടുതൽ നേരം കത്തുന്നവയിൽ തുടങ്ങി LED-കളാക്കി മാറ്റുക.",
    },
    unitsPerDay: [0.2, 1], alwaysOn: false, needsElectrician: false, reviewed: false,
  },
  {
    id: "ac",
    name: { en: "Air conditioner", ml: "എയർ കണ്ടീഷണർ" },
    why: {
      en: "Each degree cooler costs more. Old non-inverter ACs and dirty filters use much more power.",
      ml: "ഓരോ ഡിഗ്രി കുറയ്ക്കുമ്പോഴും ചെലവ് കൂടും. പഴയ നോൺ-ഇൻവെർട്ടർ AC-കളും വൃത്തിയില്ലാത്ത ഫിൽട്ടറുകളും വളരെ കൂടുതൽ വൈദ്യുതി എടുക്കും.",
    },
    check: {
      en: "Check the temperature setting and when the filter was last cleaned. Measure the AC with the blink test after it has run for 15 minutes.",
      ml: "താപനില ക്രമീകരണവും ഫിൽട്ടർ അവസാനം വൃത്തിയാക്കിയതെന്നും നോക്കുക. AC 15 മിനിറ്റ് ഓടിയശേഷം ബ്ലിങ്ക് ടെസ്റ്റ് കൊണ്ട് അളക്കുക.",
    },
    fix: {
      en: "Set it to 24–26 °C, use a fan with it, clean the filter every month, and have it serviced every year.",
      ml: "24–26 °C-ൽ വയ്ക്കുക, കൂടെ ഫാൻ ഉപയോഗിക്കുക, മാസംതോറും ഫിൽട്ടർ വൃത്തിയാക്കുക, വർഷംതോറും സർവീസ് ചെയ്യിക്കുക.",
    },
    unitsPerDay: [1, 5], alwaysOn: false, needsElectrician: false, reviewed: false,
  },
  {
    id: "outdoor",
    name: { en: "Lights and motors left on", ml: "ഓണാക്കി മറന്ന ലൈറ്റുകളും മോട്ടോറുകളും" },
    why: {
      en: "Outdoor lights on all night, an aquarium pump, a well motor or a forgotten heater add up quietly.",
      ml: "രാത്രി മുഴുവൻ കത്തുന്ന പുറത്തെ ലൈറ്റുകൾ, അക്വേറിയം പമ്പ്, കിണർ മോട്ടോർ, മറന്നുപോയ ഹീറ്റർ എന്നിവ നിശ്ശബ്ദമായി കൂടിക്കൊണ്ടിരിക്കും.",
    },
    check: {
      en: "Walk around the house and compound at night and note everything that's on.",
      ml: "രാത്രി വീടിനും പറമ്പിനും ചുറ്റും നടന്ന് ഓണായിരിക്കുന്നതെല്ലാം കുറിച്ചുവയ്ക്കുക.",
    },
    fix: {
      en: "Use timers or motion-sensor lights, and switch off what isn't needed.",
      ml: "ടൈമറോ മോഷൻ-സെൻസർ ലൈറ്റോ ഉപയോഗിക്കുക; ആവശ്യമില്ലാത്തവ ഓഫാക്കുക.",
    },
    unitsPerDay: [0.2, 1.5], alwaysOn: true, needsElectrician: false, reviewed: false,
  },
  {
    id: "daytime",
    name: { en: "Move heavy jobs to daytime", ml: "വലിയ ജോലികൾ പകൽ സമയത്തേക്ക് മാറ്റുക" },
    why: {
      en: "Above 250 units a month, KSEB uses time-of-day pricing: units used 6 AM–6 PM cost 10% less, and 6–10 PM costs 25% more.",
      ml: "മാസം 250 യൂണിറ്റിന് മുകളിൽ KSEB സമയാധിഷ്ഠിത നിരക്ക് ഈടാക്കും: രാവിലെ 6 മുതൽ വൈകിട്ട് 6 വരെയുള്ള ഉപയോഗത്തിന് 10% കുറവ്, വൈകിട്ട് 6 മുതൽ രാത്രി 10 വരെ 25% കൂടുതൽ.",
    },
    check: {
      en: "Look at when you run the pump, washing machine, iron and geyser.",
      ml: "പമ്പ്, വാഷിങ് മെഷീൻ, ഇസ്തിരിപ്പെട്ടി, ഗീസർ എന്നിവ എപ്പോഴാണ് ഉപയോഗിക്കുന്നത് എന്ന് നോക്കുക.",
    },
    fix: {
      en: "Run them during the day, and avoid 6–10 PM.",
      ml: "ഇവ പകൽ സമയത്ത് ഉപയോഗിക്കുക; വൈകിട്ട് 6 മുതൽ 10 വരെ ഒഴിവാക്കുക.",
    },
    unitsPerDay: [0, 0], alwaysOn: false, needsElectrician: false, reviewed: false, onlyBoard: "kseb",
  },
];

/** Typical wattages, used when an appliance hasn't been measured. */
export const APPLIANCE_DEFAULTS: { id: string; name: Text; watts: number }[] = [
  { id: "ac15", name: { en: "AC (1.5 ton)", ml: "AC (1.5 ടൺ)" }, watts: 1300 },
  { id: "ac1", name: { en: "AC (1 ton)", ml: "AC (1 ടൺ)" }, watts: 900 },
  { id: "geyser", name: { en: "Geyser", ml: "ഗീസർ" }, watts: 2000 },
  { id: "pump", name: { en: "Water pump (1 HP)", ml: "വാട്ടർ പമ്പ് (1 HP)" }, watts: 750 },
  { id: "iron", name: { en: "Iron", ml: "ഇസ്തിരിപ്പെട്ടി" }, watts: 1000 },
  { id: "induction", name: { en: "Induction cooker", ml: "ഇൻഡക്ഷൻ കുക്കർ" }, watts: 1800 },
  { id: "kettle", name: { en: "Electric kettle", ml: "ഇലക്ട്രിക് കെറ്റിൽ" }, watts: 1500 },
  { id: "washing", name: { en: "Washing machine", ml: "വാഷിങ് മെഷീൻ" }, watts: 500 },
  { id: "mixie", name: { en: "Mixer grinder", ml: "മിക്സി" }, watts: 500 },
  { id: "fridge", name: { en: "Fridge (running)", ml: "ഫ്രിഡ്ജ് (ഓടുമ്പോൾ)" }, watts: 150 },
  { id: "tv", name: { en: "TV", ml: "ടിവി" }, watts: 100 },
  { id: "computer", name: { en: "Computer", ml: "കമ്പ്യൂട്ടർ" }, watts: 150 },
  { id: "fan", name: { en: "Ceiling fan", ml: "സീലിങ് ഫാൻ" }, watts: 75 },
  { id: "bldcfan", name: { en: "BLDC fan", ml: "BLDC ഫാൻ" }, watts: 30 },
  { id: "tube", name: { en: "Old tube light", ml: "പഴയ ട്യൂബ് ലൈറ്റ്" }, watts: 50 },
  { id: "led", name: { en: "LED bulb", ml: "LED ബൾബ്" }, watts: 9 },
];

type CardText = Partial<Record<"name" | "why" | "check" | "fix", string>>;
type ContentTranslation = { cards: Record<string, CardText>; appliances: Record<string, string> };
// Every src/content/i18n/<code>.ts file (default export) adds that language's card and appliance text.
const CONTENT = Object.fromEntries(
  Object.entries(import.meta.glob<{ default: ContentTranslation }>("./i18n/*.ts", { eager: true })).map(([p, m]) => [
    p.slice("./i18n/".length, -3),
    m.default,
  ]),
) as Partial<Record<Lang, ContentTranslation>>;

/** A card's text in this language, else English. */
export function cardText(card: DrainCard, field: "name" | "why" | "check" | "fix", lang: Lang): string {
  if (lang === "en" || lang === "ml") return card[field][lang];
  return CONTENT[lang]?.cards[card.id]?.[field] ?? card[field].en;
}

/** An appliance's name in this language, else English. */
export function applianceName(a: { id: string; name: Text }, lang: Lang): string {
  if (lang === "en" || lang === "ml") return a.name[lang];
  return CONTENT[lang]?.appliances[a.id] ?? a.name.en;
}

/** Always-on causes first when the always-on test was high; within a group, biggest possible waste first. */
export function orderDrains(cards: DrainCard[], alwaysOnHigh: boolean): DrainCard[] {
  return [...cards].sort(
    (a, b) => (alwaysOnHigh ? Number(b.alwaysOn) - Number(a.alwaysOn) : 0) || b.unitsPerDay[1] - a.unitsPerDay[1],
  );
}
