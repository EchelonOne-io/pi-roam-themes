// Available custom color themes and their metadata.

export const THEME_IDS = ["default", "github-dark-dimmed"] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export interface ThemeDefinition {
	readonly id: ThemeId;
	readonly messageKey: "defaultTheme" | "githubDarkDimmed";
	readonly colorScheme: "light" | "dark" | null;
	readonly themeColor: string | null;
}

export const THEMES: readonly ThemeDefinition[] = [
	{
		id: "default",
		messageKey: "defaultTheme",
		colorScheme: null,
		themeColor: null,
	},
	{
		id: "github-dark-dimmed",
		messageKey: "githubDarkDimmed",
		colorScheme: "dark",
		themeColor: "#22272e",
	},
] as const;

export const DEFAULT_THEME_ID: ThemeId = "github-dark-dimmed";

export function isThemeId(value: string | null | undefined): value is ThemeId {
	return value !== null && value !== undefined && (THEME_IDS as readonly string[]).includes(value);
}

export function getTheme(id: ThemeId): ThemeDefinition {
	return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}
