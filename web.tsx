// Web facet: applies the active color theme + overrides, adds the "Themes" tab in Your settings,
// adds the Color theme row in Preferences -> Appearance, and exposes the "Color theme" command.

import "./themes.css";

import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { rankLabel } from "@earendil-works/pi-roam/v1/mentions";
import { MyPreferences, readPreferenceValue } from "@earendil-works/pi-roam/v1/preferences";
import {
	AutoAwesomeIcon,
	CheckIcon,
	type Command,
	command,
	pageHold,
	useAction,
	useCommand,
	useHeld,
	useMessages,
} from "@earendil-works/pi-roam/v1/web";
import { CommandGroup, CommandItem, useCommandMenuQuery } from "@earendil-works/pi-roam/v1/web/commands";
import {
	PreferenceChoice,
	type PreferenceControlProps,
	preferenceSection,
	preferenceView,
	usePreference,
} from "@earendil-works/pi-roam/v1/web/preferences";
import { useLayoutEffect, useState } from "react";
import {
	applyColorOverrides,
	type ColorOverridesValue,
	clearColorOverrides,
	isHexColor,
	sanitizeOverrides,
} from "./color-overrides.ts";
import { messages } from "./messages.ts";
import { themesPlugin } from "./plugin.ts";
import { ColorOverrides, ColorTheme } from "./preferences.ts";
import {
	rememberColorOverrides,
	rememberColorTheme,
	rememberedColorOverrides,
	rememberedColorTheme,
} from "./remembered-theme.ts";
import { CHOSEN_CUSTOM_THEME_COLOR, COLOR_SCHEME_ATTR, COLOR_THEME_ATTR } from "./theme-head.ts";
import { getTheme, THEMES, type ThemeDefinition, type ThemeId } from "./themes.ts";
import { ThemesSection } from "./themes-section.tsx";

const CURRENT = ["current"] as const;

const ChangeColorTheme: Command = {
	id: themesPlugin.id("color-theme"),
	title: messages.message("colorThemeCommand"),
	icon: AutoAwesomeIcon,
};

export default defineFacet((_host, self) => {
	self.contribute(Translations, messages.translations);
	pageHold(self, ColorThemeHold);
	command(self, ChangeColorTheme);
	pageHold(self, ColorThemeCommandsHold);
	preferenceSection(self, {
		name: "themes",
		title: messages.message("themesSection"),
		icon: AutoAwesomeIcon,
		component: ThemesSection,
	});
	preferenceView(self, {
		preference: ColorTheme,
		title: messages.message("colorTheme"),
		group: messages.message("appearance"),
		component: ColorThemePicker,
	});
});

function ColorThemeHold() {
	const themeHold = useHeld(MyPreferences, { key: ColorTheme.name }, CURRENT);
	const overridesHold = useHeld(MyPreferences, { key: ColorOverrides.name }, CURRENT);

	const themeCurrent = themeHold.kind === "ready" ? themeHold.held.data.current : undefined;
	const overridesCurrent = overridesHold.kind === "ready" ? overridesHold.held.data.current : undefined;

	const [knownTheme, setKnownTheme] = useState<ThemeId>(rememberedColorTheme);
	const [knownOverrides, setKnownOverrides] = useState<ColorOverridesValue>(rememberedColorOverrides);

	const liveTheme = themeCurrent === undefined ? undefined : readPreferenceValue(ColorTheme, themeCurrent);
	const liveOverrides =
		overridesCurrent === undefined
			? undefined
			: sanitizeOverrides(readPreferenceValue(ColorOverrides, overridesCurrent));

	if (liveTheme !== undefined && liveTheme !== knownTheme) setKnownTheme(liveTheme);
	const liveOverridesKey = liveOverrides === undefined ? undefined : JSON.stringify(liveOverrides);
	const knownOverridesKey = JSON.stringify(knownOverrides);
	if (liveOverrides !== undefined && liveOverridesKey !== knownOverridesKey) setKnownOverrides(liveOverrides);

	const themeId = liveTheme ?? knownTheme;
	const activeOverrides = liveOverrides ?? knownOverrides;
	const activeOverridesKey = JSON.stringify(activeOverrides);

	useLayoutEffect(() => {
		if (liveTheme !== undefined) rememberColorTheme(liveTheme);
	}, [liveTheme]);

	useLayoutEffect(() => {
		if (liveOverridesKey !== undefined) {
			rememberColorOverrides(sanitizeOverrides(JSON.parse(liveOverridesKey)));
		}
	}, [liveOverridesKey]);

	useLayoutEffect(() => {
		const parsedOverrides = sanitizeOverrides(JSON.parse(activeOverridesKey));
		const root = document.documentElement;
		const def = getTheme(themeId);
		const isDefault = def.id === "default" || def.colorScheme === null;
		if (isDefault) {
			root.removeAttribute(COLOR_THEME_ATTR);
			root.removeAttribute(COLOR_SCHEME_ATTR);
		} else {
			root.setAttribute(COLOR_THEME_ATTR, def.id);
			root.setAttribute(COLOR_SCHEME_ATTR, def.colorScheme);
		}
		applyColorOverrides(root, parsedOverrides, isDefault);
		const barHex = isHexColor(parsedOverrides.canvas) ? parsedOverrides.canvas : def.themeColor;
		syncThemeColor(barHex);
		return () => {
			root.removeAttribute(COLOR_THEME_ATTR);
			root.removeAttribute(COLOR_SCHEME_ATTR);
			clearColorOverrides(root);
			syncThemeColor(null);
		};
	}, [themeId, activeOverridesKey]);

	return null;
}

function syncThemeColor(hex: string | null): void {
	const existing = document.head.querySelector<HTMLMetaElement>(`meta[${CHOSEN_CUSTOM_THEME_COLOR}]`);
	if (hex === null) {
		existing?.remove();
		return;
	}
	const meta = existing ?? document.createElement("meta");
	meta.name = "theme-color";
	meta.content = hex;
	if (existing === null) {
		meta.setAttribute(CHOSEN_CUSTOM_THEME_COLOR, "");
		document.head.prepend(meta);
	}
}

function themeLabel(item: ThemeDefinition, defaultLabel: string): string {
	return item.id === "default" ? defaultLabel : item.label;
}

function ColorThemePicker(named: PreferenceControlProps) {
	const [theme, set] = usePreference(ColorTheme);
	const { t } = useMessages(messages);
	const defaultLabel = t("defaultTheme");
	return (
		<PreferenceChoice
			data={{ "data-preference-choice": ColorTheme.name }}
			onPick={set}
			options={THEMES.map((item) => ({ value: item.id, label: themeLabel(item, defaultLabel) }))}
			value={theme}
			{...named}
		/>
	);
}

function ColorThemeCommandsHold() {
	useCommand(ChangeColorTheme, () => ({ page: <ColorThemePage /> }));
	return null;
}

function ColorThemePage() {
	const [theme, set] = usePreference(ColorTheme);
	const { t } = useMessages(messages);
	const defaultLabel = t("defaultTheme");
	const action = useAction();
	const query = useCommandMenuQuery();
	return (
		<CommandGroup title={messages.message("colorTheme")}>
			{THEMES.map((item) => ({ item, label: themeLabel(item, defaultLabel) }))
				.filter(({ label }) => rankLabel(query, label) > 0)
				.map(({ item, label }) => (
					<CommandItem
						icon={theme === item.id ? CheckIcon : undefined}
						key={item.id}
						onPick={() => action.run((ctx) => set(item.id, ctx))}
						title={label}
					/>
				))}
		</CommandGroup>
	);
}
