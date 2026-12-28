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
	/** Preview swatches: [canvas, surface, accent, text]. */
	readonly swatches: readonly [string, string, string, string];
}

export const THEMES: readonly ThemeDefinition[] = [
	{
		id: "default",
		label: "Default (Pi Roam)",
		colorScheme: null,
		themeColor: null,
		swatches: ["#1b1b1b", "#2a2a2a", "#4f9cf9", "#fcfcfc"],
	},
	// Dark themes
	{
		id: "github-dark-dimmed",
		label: "GitHub Dark Dimmed",
		colorScheme: "dark",
		themeColor: "#22272e",
		swatches: ["#22272e", "#2d333b", "#539bf5", "#adbac7"],
	},
	{
		id: "github-dark",
		label: "GitHub Dark",
		colorScheme: "dark",
		themeColor: "#0d1117",
		swatches: ["#0d1117", "#161b22", "#58a6ff", "#e6edf3"],
	},
	{
		id: "catppuccin-mocha",
		label: "Catppuccin Mocha",
		colorScheme: "dark",
		themeColor: "#1e1e2e",
		swatches: ["#1e1e2e", "#313244", "#89b4fa", "#cdd6f4"],
	},
	{
		id: "catppuccin-macchiato",
		label: "Catppuccin Macchiato",
		colorScheme: "dark",
		themeColor: "#24273a",
		swatches: ["#24273a", "#363a4f", "#8aadf4", "#cad3f5"],
	},
	{
		id: "tokyo-night",
		label: "Tokyo Night",
		colorScheme: "dark",
		themeColor: "#1a1b26",
		swatches: ["#1a1b26", "#292e42", "#7aa2f7", "#c0caf5"],
	},
	{
		id: "tokyo-night-storm",
		label: "Tokyo Night Storm",
		colorScheme: "dark",
		themeColor: "#24283b",
		swatches: ["#24283b", "#292e42", "#7aa2f7", "#c0caf5"],
	},
	{
		id: "dracula",
		label: "Dracula",
		colorScheme: "dark",
		themeColor: "#282a36",
		swatches: ["#282a36", "#343746", "#bd93f9", "#f8f8f2"],
	},
	{
		id: "one-dark-pro",
		label: "One Dark Pro",
		colorScheme: "dark",
		themeColor: "#282c34",
		swatches: ["#282c34", "#2c313c", "#61afef", "#abb2bf"],
	},
	{
		id: "nord",
		label: "Nord",
		colorScheme: "dark",
		themeColor: "#2e3440",
		swatches: ["#2e3440", "#3b4252", "#88c0d0", "#eceff4"],
	},
	{
		id: "gruvbox-dark",
		label: "Gruvbox Dark",
		colorScheme: "dark",
		themeColor: "#282828",
		swatches: ["#282828", "#3c3836", "#83a598", "#ebdbb2"],
	},
	{
		id: "solarized-dark",
		label: "Solarized Dark",
		colorScheme: "dark",
		themeColor: "#002b36",
		swatches: ["#002b36", "#073642", "#268bd2", "#93a1a1"],
	},
	{
		id: "rose-pine",
		label: "Rosé Pine",
		colorScheme: "dark",
		themeColor: "#191724",
		swatches: ["#191724", "#26233a", "#c4a7e7", "#e0def4"],
	},
	{
		id: "rose-pine-moon",
		label: "Rosé Pine Moon",
		colorScheme: "dark",
		themeColor: "#232136",
		swatches: ["#232136", "#393552", "#c4a7e7", "#e0def4"],
	},
	{
		id: "monokai-pro",
		label: "Monokai Pro",
		colorScheme: "dark",
		themeColor: "#2d2a2e",
		swatches: ["#2d2a2e", "#403e41", "#ffd866", "#fcfcfa"],
	},
	{
		id: "kanagawa",
		label: "Kanagawa",
		colorScheme: "dark",
		themeColor: "#1f1f28",
		swatches: ["#1f1f28", "#2a2a37", "#7e9cd8", "#dcd7ba"],
	},
	{
		id: "ayu-dark",
		label: "Ayu Dark",
		colorScheme: "dark",
		themeColor: "#0b0e14",
		swatches: ["#0b0e14", "#1c212b", "#e6b450", "#bfbdb6"],
	},
	// Light themes
	{
		id: "github-light",
		label: "GitHub Light",
		colorScheme: "light",
		themeColor: "#ffffff",
		swatches: ["#ffffff", "#f6f8fa", "#0969da", "#1f2328"],
	},
	{
		id: "catppuccin-latte",
		label: "Catppuccin Latte",
		colorScheme: "light",
		themeColor: "#eff1f5",
		swatches: ["#eff1f5", "#dce0e8", "#1e66f5", "#4c4f69"],
	},
	{
		id: "solarized-light",
		label: "Solarized Light",
		colorScheme: "light",
		themeColor: "#fdf6e3",
		swatches: ["#fdf6e3", "#eee8d5", "#268bd2", "#586e75"],
	},
	{
		id: "rose-pine-dawn",
		label: "Rosé Pine Dawn",
		colorScheme: "light",
		themeColor: "#faf4ed",
		swatches: ["#faf4ed", "#f2e9e1", "#907aa9", "#575279"],
	},
	{
		id: "gruvbox-light",
		label: "Gruvbox Light",
		colorScheme: "light",
		themeColor: "#fbf1c7",
		swatches: ["#fbf1c7", "#ebdbb2", "#076678", "#3c3836"],
	},
] as const;

export const DEFAULT_THEME_ID: ThemeId = "github-dark-dimmed";

export function isThemeId(value: string | null | undefined): value is ThemeId {
	return value !== null && value !== undefined && (THEME_IDS as readonly string[]).includes(value);
}

export function getTheme(id: ThemeId): ThemeDefinition {
	return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}
