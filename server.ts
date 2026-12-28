// Server facet: registers the ColorTheme and ColorOverrides preferences and the first-paint head script.

import { defineFacet } from "@earendil-works/pi-roam/v1";
import { PageHeadScripts } from "@earendil-works/pi-roam/v1/server";
import { Preferences } from "@earendil-works/pi-roam/v1/server/preferences";
import { ColorOverrides, ColorTheme } from "./preferences.ts";
import { THEME_HEAD_SCRIPT } from "./theme-head.ts";

export default defineFacet((_host, self) => {
	self.contribute(Preferences, [ColorTheme, ColorOverrides]);
	self.contribute(PageHeadScripts, { source: THEME_HEAD_SCRIPT, when: "always" });
});
