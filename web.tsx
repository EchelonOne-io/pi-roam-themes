// Web facet: applies the active color theme, adds it to Settings -> Preferences -> Appearance,
// and exposes a "Color theme" command in the command palette.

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
	preferenceView,
	usePreference,
} from "@earendil-works/pi-roam/v1/web/preferences";
import { useLayoutEffect, useState } from "react";
import { messages } from "./messages.ts";
import { themesPlugin } from "./plugin.ts";
import { ColorTheme } from "./preferences.ts";
import { rememberColorTheme, rememberedColorTheme } from "./remembered-theme.ts";
import { CHOSEN_CUSTOM_THEME_COLOR, COLOR_SCHEME_ATTR, COLOR_THEME_ATTR } from "./theme-head.ts";
import { getTheme, THEMES, type ThemeDefinition, type ThemeId } from "./themes.ts";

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
	preferenceView(self, {
		preference: ColorTheme,
		title: messages.message("colorTheme"),
		group: messages.message("appearance"),
		component: ColorThemePicker,
	});
});

function ColorThemeHold() {
	const hold = useHeld(MyPreferences, { key: ColorTheme.name }, CURRENT);
	const current = hold.kind === "ready" ? hold.held.data.current : undefined;
	const [known, setKnown] = useState<ThemeId>(rememberedColorTheme);
	const live = current === undefined ? undefined : readPreferenceValue(ColorTheme, current);
	if (live !== undefined && live !== known) setKnown(live);
	const themeId = live ?? known;

	useLayoutEffect(() => {
		if (live !== undefined) rememberColorTheme(live);
	}, [live]);

	useLayoutEffect(() => {
		const root = document.documentElement;
		const def = getTheme(themeId);
		if (def.id === "default" || def.colorScheme === null) {
			root.removeAttribute(COLOR_THEME_ATTR);
			root.removeAttribute(COLOR_SCHEME_ATTR);
			syncThemeColor(null);
		} else {
			root.setAttribute(COLOR_THEME_ATTR, def.id);
			root.setAttribute(COLOR_SCHEME_ATTR, def.colorScheme);
			syncThemeColor(def.themeColor);
		}
		return () => {
			root.removeAttribute(COLOR_THEME_ATTR);
			root.removeAttribute(COLOR_SCHEME_ATTR);
			syncThemeColor(null);
		};
	}, [themeId]);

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
