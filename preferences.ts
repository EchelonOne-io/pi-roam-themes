// Personal color theme and color override preferences owned by brandon.themes.

import { obj, oneOf, opt, str } from "@earendil-works/pi-roam/v1";
import type { ColorOverridesValue } from "./color-overrides.ts";
import { themesPlugin } from "./plugin.ts";
import { DEFAULT_THEME_ID, THEME_IDS, type ThemeId } from "./themes.ts";

export const ColorTheme = themesPlugin.preference<ThemeId>("color-theme", {
	version: 1,
	schema: oneOf(...THEME_IDS),
	default: DEFAULT_THEME_ID,
});

export const ColorOverrides = themesPlugin.preference<ColorOverridesValue>("color-overrides", {
	version: 1,
	schema: obj({
		canvas: opt(str()),
		surface: opt(str()),
		surface2: opt(str()),
		border: opt(str()),
		text: opt(str()),
		textMuted: opt(str()),
		accent: opt(str()),
		positive: opt(str()),
		warning: opt(str()),
		negative: opt(str()),
	}),
	default: {},
});
