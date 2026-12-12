// English plus the 22 languages of the Eighth Schedule. Native names are shown in the picker.
export const LANGUAGES = [
  { code: "en", name: "English", dir: "ltr" },
  { code: "as", name: "অসমীয়া", dir: "ltr" },
  { code: "bn", name: "বাংলা", dir: "ltr" },
  { code: "brx", name: "बड़ो", dir: "ltr" },
  { code: "doi", name: "डोगरी", dir: "ltr" },
  { code: "gu", name: "ગુજરાતી", dir: "ltr" },
  { code: "hi", name: "हिन्दी", dir: "ltr" },
  { code: "kn", name: "ಕನ್ನಡ", dir: "ltr" },
  { code: "ks", name: "کٲشُر", dir: "rtl" },
  { code: "gom", name: "कोंकणी", dir: "ltr" },
  { code: "mai", name: "मैथिली", dir: "ltr" },
  { code: "ml", name: "മലയാളം", dir: "ltr" },
  { code: "mni", name: "ꯃꯩꯇꯩꯂꯣꯟ", dir: "ltr" },
  { code: "mr", name: "मराठी", dir: "ltr" },
  { code: "ne", name: "नेपाली", dir: "ltr" },
  { code: "or", name: "ଓଡ଼ିଆ", dir: "ltr" },
  { code: "pa", name: "ਪੰਜਾਬੀ", dir: "ltr" },
  { code: "sa", name: "संस्कृतम्", dir: "ltr" },
  { code: "sat", name: "ᱥᱟᱱᱛᱟᱲᱤ", dir: "ltr" },
  { code: "sd", name: "سنڌي", dir: "rtl" },
  { code: "ta", name: "தமிழ்", dir: "ltr" },
  { code: "te", name: "తెలుగు", dir: "ltr" },
  { code: "ur", name: "اردو", dir: "rtl" },
] as const;

export type Lang = (typeof LANGUAGES)[number]["code"];
