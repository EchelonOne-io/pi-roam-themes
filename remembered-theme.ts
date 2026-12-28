// Last-seen color theme and overrides kept in localStorage so the page paints cleanly before connecting.

import { type ColorOverridesValue, sanitizeOverrides } from "./color-overrides.ts";
import { themesPlugin } from "./plugin.ts";
import { DEFAULT_THEME_ID, isThemeId, type ThemeId } from "./themes.ts";

export const REMEMBERED_COLOR_THEME = themesPlugin.id("remembered-theme");
export const REMEMBERED_COLOR_OVERRIDES = themesPlugin.id("remembered-overrides");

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

export function rememberedColorOverrides(): ColorOverridesValue {
	try {
		const raw = storage()?.getItem(REMEMBERED_COLOR_OVERRIDES);
		if (!raw) return {};
		return sanitizeOverrides(JSON.parse(raw));
	} catch {
		return {};
	}
}

export function rememberColorOverrides(overrides: ColorOverridesValue): void {
	try {
		const clean = sanitizeOverrides(overrides);
		if (Object.keys(clean).length === 0) storage()?.removeItem(REMEMBERED_COLOR_OVERRIDES);
		else storage()?.setItem(REMEMBERED_COLOR_OVERRIDES, JSON.stringify(clean));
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
