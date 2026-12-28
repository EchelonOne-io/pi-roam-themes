// Personal color theme preference owned by brandon.themes.

import { oneOf } from "@earendil-works/pi-roam/v1";
import { themesPlugin } from "./plugin.ts";
import { DEFAULT_THEME_ID, THEME_IDS, type ThemeId } from "./themes.ts";

export const ColorTheme = themesPlugin.preference<ThemeId>("color-theme", {
	version: 1,
	schema: oneOf(...THEME_IDS),
	default: DEFAULT_THEME_ID,
});
