// Head script that applies the remembered custom color theme before first paint.

import { REMEMBERED_COLOR_THEME } from "./remembered-theme.ts";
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

export const THEME_HEAD_SCRIPT = `(() => {
	let theme;
	try {
		theme = localStorage.getItem(${JSON.stringify(REMEMBERED_COLOR_THEME)});
	} catch {}
	if (theme === null || theme === undefined) theme = ${JSON.stringify(DEFAULT_THEME_ID)};
	const meta = (${JSON.stringify(THEME_META)})[theme];
	if (!meta) return;
	const root = document.documentElement;
	root.setAttribute(${JSON.stringify(COLOR_THEME_ATTR)}, theme);
	root.setAttribute(${JSON.stringify(COLOR_SCHEME_ATTR)}, meta.s);
	const tag = document.createElement("meta");
	tag.name = "theme-color";
	tag.content = meta.c;
	tag.setAttribute(${JSON.stringify(CHOSEN_CUSTOM_THEME_COLOR)}, "");
	document.head.prepend(tag);
})();`;
