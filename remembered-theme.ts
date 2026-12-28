// Last-seen color theme kept in localStorage so the page paints the chosen theme before connecting.

import { themesPlugin } from "./plugin.ts";
import { DEFAULT_THEME_ID, isThemeId, type ThemeId } from "./themes.ts";

export const REMEMBERED_COLOR_THEME = themesPlugin.id("remembered-theme");

export function rememberedColorTheme(): ThemeId {
	const kept = storage()?.getItem(REMEMBERED_COLOR_THEME);
	return isThemeId(kept) ? kept : DEFAULT_THEME_ID;
}

export function rememberColorTheme(theme: ThemeId): void {
	try {
		storage()?.setItem(REMEMBERED_COLOR_THEME, theme);
	} catch {
		// Private browsing or disabled storage: ignore and keep live preference.
	}
}

function storage(): Storage | null {
	try {
		return typeof localStorage === "undefined" ? null : localStorage;
	} catch {
		return null;
	}
}
