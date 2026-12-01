// Shared per-link color theme & font presets for CodeWithAbby templates

export const LINK_COLOR_THEMES = [
  { id: "default", label: "Classic Default", dot: "#d84b5a", accent: "", bg: "", hero: "" },
  { id: "rose", label: "🌹 Rose Pink", dot: "#E11D48", accent: "#E11D48", bg: "#FFF1F2", hero: "#FB7185" },
  { id: "lavender", label: "💜 Lavender Dream", dot: "#7C3AED", accent: "#7C3AED", bg: "#F5F3FF", hero: "#8B5CF6" },
  { id: "gold", label: "✨ Warm Gold", dot: "#D97706", accent: "#D97706", bg: "#FFFBEB", hero: "#F59E0B" },
  { id: "sky", label: "❄️ Sky Blue", dot: "#0284C7", accent: "#0284C7", bg: "#F0F9FF", hero: "#38BDF8" }
];

export const LINK_FONT_PRESETS = [
  { id: "default", label: "Template Default", css: "" },
  { id: "serif", label: "Playfair Classic", css: "'Playfair Display', Georgia, serif" },
  { id: "editorial", label: "Cormorant Editorial", css: "'Cormorant Garamond', Georgia, serif" },
  { id: "modern", label: "Montserrat Clean", css: "'Montserrat', system-ui, sans-serif" }
];

export function getColorTheme(id) {
  return LINK_COLOR_THEMES.find((t) => t.id === id) || LINK_COLOR_THEMES[0];
}

export function getFontPreset(id) {
  return LINK_FONT_PRESETS.find((f) => f.id === id) || LINK_FONT_PRESETS[0];
}
