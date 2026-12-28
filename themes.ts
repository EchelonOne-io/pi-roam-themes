// Available custom color themes and their metadata.

export const THEME_IDS = [
	"default",
	"github-dark-dimmed",
	"github-dark",
	"catppuccin-mocha",
	"catppuccin-macchiato",
	"tokyo-night",
	"tokyo-night-storm",
	"dracula",
	"one-dark-pro",
	"nord",
	"gruvbox-dark",
	"solarized-dark",
	"rose-pine",
	"rose-pine-moon",
	"monokai-pro",
	"kanagawa",
	"ayu-dark",
	"github-light",
	"catppuccin-latte",
	"solarized-light",
	"rose-pine-dawn",
	"gruvbox-light",
] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export interface ThemeDefinition {
	readonly id: ThemeId;
	readonly label: string;
	readonly colorScheme: "light" | "dark" | null;
	readonly themeColor: string | null;
}

export const THEMES: readonly ThemeDefinition[] = [
	{ id: "default", label: "Default (Pi Roam)", colorScheme: null, themeColor: null },
	// Dark themes
	{ id: "github-dark-dimmed", label: "GitHub Dark Dimmed", colorScheme: "dark", themeColor: "#22272e" },
	{ id: "github-dark", label: "GitHub Dark", colorScheme: "dark", themeColor: "#0d1117" },
	{ id: "catppuccin-mocha", label: "Catppuccin Mocha", colorScheme: "dark", themeColor: "#1e1e2e" },
	{ id: "catppuccin-macchiato", label: "Catppuccin Macchiato", colorScheme: "dark", themeColor: "#24273a" },
	{ id: "tokyo-night", label: "Tokyo Night", colorScheme: "dark", themeColor: "#1a1b26" },
	{ id: "tokyo-night-storm", label: "Tokyo Night Storm", colorScheme: "dark", themeColor: "#24283b" },
	{ id: "dracula", label: "Dracula", colorScheme: "dark", themeColor: "#282a36" },
	{ id: "one-dark-pro", label: "One Dark Pro", colorScheme: "dark", themeColor: "#282c34" },
	{ id: "nord", label: "Nord", colorScheme: "dark", themeColor: "#2e3440" },
	{ id: "gruvbox-dark", label: "Gruvbox Dark", colorScheme: "dark", themeColor: "#282828" },
	{ id: "solarized-dark", label: "Solarized Dark", colorScheme: "dark", themeColor: "#002b36" },
	{ id: "rose-pine", label: "Rosé Pine", colorScheme: "dark", themeColor: "#191724" },
	{ id: "rose-pine-moon", label: "Rosé Pine Moon", colorScheme: "dark", themeColor: "#232136" },
	{ id: "monokai-pro", label: "Monokai Pro", colorScheme: "dark", themeColor: "#2d2a2e" },
	{ id: "kanagawa", label: "Kanagawa", colorScheme: "dark", themeColor: "#1f1f28" },
	{ id: "ayu-dark", label: "Ayu Dark", colorScheme: "dark", themeColor: "#0b0e14" },
	// Light themes
	{ id: "github-light", label: "GitHub Light", colorScheme: "light", themeColor: "#ffffff" },
	{ id: "catppuccin-latte", label: "Catppuccin Latte", colorScheme: "light", themeColor: "#eff1f5" },
	{ id: "solarized-light", label: "Solarized Light", colorScheme: "light", themeColor: "#fdf6e3" },
	{ id: "rose-pine-dawn", label: "Rosé Pine Dawn", colorScheme: "light", themeColor: "#faf4ed" },
	{ id: "gruvbox-light", label: "Gruvbox Light", colorScheme: "light", themeColor: "#fbf1c7" },
] as const;

export const DEFAULT_THEME_ID: ThemeId = "github-dark-dimmed";

export function isThemeId(value: string | null | undefined): value is ThemeId {
	return value !== null && value !== undefined && (THEME_IDS as readonly string[]).includes(value);
}

export function getTheme(id: ThemeId): ThemeDefinition {
	return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}
