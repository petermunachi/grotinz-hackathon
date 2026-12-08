// A map of lowercase keywords to their corresponding icons.
const iconMap: Record<string, string> = {
  // Sports
  football: "🏈",
  soccer: "⚽",
  basketball: "🏀",
  baseball: "⚾",
  tennis: "🎾",
  "table-tennis": "🏓",
  golf: "⛳",
  boxing: "🥊",
  mma: "🥊",
  combat: "🥊",
  cricket: "🏏",
  cycling: "🚲",
  formula: "🏎️",
  racing: "🐎",
  nascar: "🏎️",
  hockey: "🏒",
  rugby: "🏉",
  sailing: "⛵",
  volleyball: "🏐",
  winter: "❄️",
  olympic: "🏅",

  // Politics
  africa: "🌍",
  asia: "🌏",
  europe: "🇪🇺",
  geopolitics: "🌐",
  india: "🇮🇳",
  uk: "🇬🇧",
  usa: "🇺🇸",

  // Crypto
  crypto: "🪙",
  price: "📈",
  hashrate: "🔗",

  // Real Estate
  estate: "🏠",
  air: "✈️",
  drones: "🛸",

  // Misc
  other: "✨",
  test: "🧪",
};

// The default icon to return if no match is found.
const defaultIcon = "📁";

/**
 * Extracts a relevant icon from a category title string.
 * @param title The title of the category (e.g., "American Football").
 * @returns An emoji icon string.
 */
export const getIconForTitle = (title: string): string => {
  // Normalize the title to lowercase and split it into keywords by space or slash.
  const words = title.toLowerCase().split(/[\s/]+/);

  // Find the first word that exists in our icon map.
  for (const word of words) {
    if (iconMap[word]) {
      return iconMap[word];
    }
  }

  // If no keyword matches, return the default icon.
  return defaultIcon;
};