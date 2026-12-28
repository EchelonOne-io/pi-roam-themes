// Personal color theme preference owned by brandon.themes.

import { oneOf } from "@earendil-works/pi-roam/v1";
import { themesPlugin } from "./plugin.ts";
import { DEFAULT_THEME_ID, type ThemeId } from "./themes.ts";

export const ColorTheme = themesPlugin.preference<ThemeId>("color-theme", {
	version: 1,
	schema: oneOf("default", "github-dark-dimmed"),
	default: DEFAULT_THEME_ID,
});
