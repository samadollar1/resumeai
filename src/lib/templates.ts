// 100+ template variants from 8 base layouts × color palettes × font pairings
export type LayoutId =
  | "classic"
  | "modern"
  | "executive"
  | "creative"
  | "minimal"
  | "technical"
  | "academic"
  | "twocolumn";

export interface ColorScheme {
  id: string;
  name: string;
  primary: string; // hex
  accent: string;
  muted: string;
}

export interface FontPair {
  id: string;
  name: string;
  heading: string;
  body: string;
}

export const layouts: { id: LayoutId; name: string; description: string }[] = [
  { id: "classic", name: "Classic", description: "Timeless single-column with serif headings." },
  { id: "modern", name: "Modern", description: "Bold name block, clean sections." },
  { id: "executive", name: "Executive", description: "Authoritative with refined typography." },
  { id: "creative", name: "Creative", description: "Asymmetric sidebar with accent rails." },
  { id: "minimal", name: "Minimal", description: "Hairline rules, generous whitespace." },
  { id: "technical", name: "Technical", description: "Dense, monospaced details for engineers." },
  { id: "academic", name: "Academic", description: "Formal layout for research roles." },
  { id: "twocolumn", name: "Two Column", description: "Skills sidebar with main content." },
];

export const colorSchemes: ColorScheme[] = [
  { id: "ink",      name: "Ink",      primary: "#0f172a", accent: "#b8860b", muted: "#64748b" },
  { id: "navy",     name: "Navy",     primary: "#1e3a5f", accent: "#c19a3a", muted: "#64748b" },
  { id: "forest",   name: "Forest",   primary: "#1f3a2e", accent: "#a17b3a", muted: "#64748b" },
  { id: "burgundy", name: "Burgundy", primary: "#5a1f2b", accent: "#b8860b", muted: "#64748b" },
  { id: "charcoal", name: "Charcoal", primary: "#1f2937", accent: "#dc2626", muted: "#6b7280" },
  { id: "espresso", name: "Espresso", primary: "#3b2417", accent: "#c9974a", muted: "#78716c" },
  { id: "ocean",    name: "Ocean",    primary: "#0c4a6e", accent: "#0891b2", muted: "#64748b" },
  { id: "plum",     name: "Plum",     primary: "#3b1a4d", accent: "#a855f7", muted: "#6b7280" },
  { id: "slate",    name: "Slate",    primary: "#334155", accent: "#0ea5e9", muted: "#64748b" },
  { id: "rust",     name: "Rust",     primary: "#7c2d12", accent: "#ea580c", muted: "#78716c" },
  { id: "emerald",  name: "Emerald",  primary: "#064e3b", accent: "#10b981", muted: "#64748b" },
  { id: "graphite", name: "Graphite", primary: "#27272a", accent: "#737373", muted: "#737373" },
  { id: "royal",    name: "Royal",    primary: "#1e1b4b", accent: "#fbbf24", muted: "#64748b" },
];

export const fontPairs: FontPair[] = [
  { id: "serif-sans",  name: "Editorial",  heading: "'Fraunces', Georgia, serif",          body: "'Inter', system-ui, sans-serif" },
  { id: "sans-sans",   name: "Modernist",  heading: "'Inter', system-ui, sans-serif",      body: "'Inter', system-ui, sans-serif" },
  { id: "serif-serif", name: "Classical",  heading: "'Source Serif 4', Georgia, serif",    body: "'Source Serif 4', Georgia, serif" },
  { id: "mono-sans",   name: "Technical",  heading: "'JetBrains Mono', ui-monospace, monospace", body: "'Inter', system-ui, sans-serif" },
];

export interface Template {
  id: string;
  name: string;
  layout: LayoutId;
  color: ColorScheme;
  font: FontPair;
}

// Generate 100+ template variants (8 layouts × 13 colors × 4 fonts = 416, we curate)
export function generateTemplates(): Template[] {
  const templates: Template[] = [];
  for (const layout of layouts) {
    for (const color of colorSchemes) {
      // pair some fonts per layout for variety
      const fontIds =
        layout.id === "technical" ? ["mono-sans", "sans-sans"] :
        layout.id === "academic"  ? ["serif-serif", "serif-sans"] :
        layout.id === "creative"  ? ["sans-sans", "serif-sans"] :
        layout.id === "minimal"   ? ["sans-sans", "serif-sans"] :
        ["serif-sans", "sans-sans"];
      for (const fid of fontIds) {
        const font = fontPairs.find((f) => f.id === fid)!;
        templates.push({
          id: `${layout.id}-${color.id}-${font.id}`,
          name: `${layout.name} · ${color.name}`,
          layout: layout.id,
          color,
          font,
        });
      }
    }
  }
  return templates;
}

export const ALL_TEMPLATES = generateTemplates();

export function getTemplate(id: string): Template {
  return ALL_TEMPLATES.find((t) => t.id === id) ?? ALL_TEMPLATES[0];
}
