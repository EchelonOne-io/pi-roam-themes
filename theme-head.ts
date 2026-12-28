// Head script that applies the remembered custom color theme and overrides before first paint.

import { COLOR_SLOTS } from "./color-overrides.ts";
import { REMEMBERED_COLOR_OVERRIDES, REMEMBERED_COLOR_THEME } from "./remembered-theme.ts";
import { DEFAULT_THEME_ID, THEMES } from "./themes.ts";

export const COLOR_THEME_ATTR = "data-brandon-theme";
export const COLOR_SCHEME_ATTR = "data-brandon-scheme";
export const CHOSEN_CUSTOM_THEME_COLOR = "data-brandon-theme-color";

const THEME_META: Record<string, { readonly s: "light" | "dark"; readonly c: string }> = Object.fromEntries(
	THEMES.filter((t) => t.id !== "default" && t.colorScheme !== null && t.themeColor !== null).map((t) => [
		t.id,
		{ s: t.colorScheme as "light" | "dark", c: t.themeColor as string },
	]),
);

const SLOT_VARS = COLOR_SLOTS.map((slot) => ({
	k: slot.key,
	b: slot.btVars,
	s: slot.semanticVars,
}));

export const THEME_HEAD_SCRIPT = `(() => {
	let theme;
	let overrides = {};
	try {
		theme = localStorage.getItem(${JSON.stringify(REMEMBERED_COLOR_THEME)});
		const raw = localStorage.getItem(${JSON.stringify(REMEMBERED_COLOR_OVERRIDES)});
		if (raw) overrides = JSON.parse(raw) || {};
	} catch {}
	if (theme === null || theme === undefined) theme = ${JSON.stringify(DEFAULT_THEME_ID)};
	const meta = (${JSON.stringify(THEME_META)})[theme];
	const root = document.documentElement;
	if (meta) {
		root.setAttribute(${JSON.stringify(COLOR_THEME_ATTR)}, theme);
		root.setAttribute(${JSON.stringify(COLOR_SCHEME_ATTR)}, meta.s);
	}
	const hexRe = /^#[0-9a-f]{6}$/i;
	const slots = ${JSON.stringify(SLOT_VARS)};
	for (const slot of slots) {
		const hex = overrides[slot.k];
		if (typeof hex !== "string" || !hexRe.test(hex)) continue;
		for (const v of slot.b) root.style.setProperty(v, hex);
		if (!meta) for (const v of slot.s) root.style.setProperty(v, hex);
	}
	const barHex = (typeof overrides.canvas === "string" && hexRe.test(overrides.canvas)) ? overrides.canvas : meta?.c;
	if (!barHex) return;
	const tag = document.createElement("meta");
	tag.name = "theme-color";
	tag.content = barHex;
	tag.setAttribute(${JSON.stringify(CHOSEN_CUSTOM_THEME_COLOR)}, "");
	document.head.prepend(tag);
})();`;
