// User-facing strings for the Themes plugin.

import { themesPlugin } from "./plugin.ts";

export const messages = themesPlugin.messages({
	en: {
		appearance: "Appearance",
		colorTheme: "Color theme",
		colorThemeCommand: "Color theme",
		defaultTheme: "Default (Pi Roam)",
		themesSection: "Themes",
		presetsHeading: "Presets",
		darkPresets: "Dark",
		lightPresets: "Light",
		customColorsHeading: "Custom colors",
		customColorsHint: "Override individual colors on top of the active preset.",
		resetAll: "Reset colors",
		resetOne: "Reset color",
	},
});
