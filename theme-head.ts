// Head script that applies the remembered custom color theme before first paint.

import { REMEMBERED_COLOR_THEME } from "./remembered-theme.ts";
import { DEFAULT_THEME_ID, THEMES } from "./themes.ts";

export const COLOR_THEME_ATTR = "data-brandon-theme";
export const CHOSEN_CUSTOM_THEME_COLOR = "data-brandon-theme-color";

const THEME_COLORS: Record<string, string> = Object.fromEntries(
	THEMES.filter((t) => t.themeColor !== null).map((t) => [t.id, t.themeColor as string]),
);

const VALID_CUSTOM_IDS = THEMES.filter((t) => t.id !== "default").map((t) => t.id);

export const THEME_HEAD_SCRIPT = `(() => {
	let theme;
	try {
		theme = localStorage.getItem(${JSON.stringify(REMEMBERED_COLOR_THEME)});
	} catch {}
	if (theme === null || theme === undefined) theme = ${JSON.stringify(DEFAULT_THEME_ID)};
	const valid = ${JSON.stringify(VALID_CUSTOM_IDS)};
	if (!valid.includes(theme)) return;
	document.documentElement.setAttribute(${JSON.stringify(COLOR_THEME_ATTR)}, theme);
	const hex = (${JSON.stringify(THEME_COLORS)})[theme];
	if (!hex) return;
	const meta = document.createElement("meta");
	meta.name = "theme-color";
	meta.content = hex;
	meta.setAttribute(${JSON.stringify(CHOSEN_CUSTOM_THEME_COLOR)}, "");
	document.head.prepend(meta);
})();`;
