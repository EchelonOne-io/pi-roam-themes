// Dedicated "Themes" section in Your settings: preset swatch grid + live color pickers.

import { CheckIcon, CloseIcon, UndoIcon, useAction, useMessages } from "@earendil-works/pi-roam/v1/web";
import { usePreference } from "@earendil-works/pi-roam/v1/web/preferences";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	applyColorOverrides,
	COLOR_SLOTS,
	type ColorOverrideKey,
	type ColorOverridesValue,
	isHexColor,
	normalizeHex,
	resolveCssVarToHex,
	sanitizeOverrides,
} from "./color-overrides.ts";
import { messages } from "./messages.ts";
import { ColorOverrides, ColorTheme } from "./preferences.ts";
import { THEMES, type ThemeDefinition, type ThemeId } from "./themes.ts";
import styles from "./themes-section.module.css";

const DEFAULT_PRESET = THEMES[0];
const DARK_PRESETS = THEMES.filter((t) => t.colorScheme === "dark");
const LIGHT_PRESETS = THEMES.filter((t) => t.colorScheme === "light");

export function ThemesSection() {
	const [themeId, setTheme] = usePreference(ColorTheme);
	const [overrides, setOverrides] = usePreference(ColorOverrides);
	const { t } = useMessages(messages);
	const action = useAction();

	const cleanOverrides = sanitizeOverrides(overrides);
	const hasOverrides = Object.keys(cleanOverrides).length > 0;

	// Live resolved colors from the active theme for slots without an override.
	const [computedHex, setComputedHex] = useState<Record<ColorOverrideKey, string>>(() => readAllSlotHex());
	const [draftHex, setDraftHex] = useState<Partial<Record<ColorOverrideKey, string>>>({});
	const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		// Re-read computed palette values whenever the active preset or overrides change.
		void themeId;
		void overrides;
		const frame = requestAnimationFrame(() => {
			setComputedHex(readAllSlotHex());
		});
		return () => cancelAnimationFrame(frame);
	}, [themeId, overrides]);

	useEffect(() => {
		return () => {
			if (saveTimer.current !== null) clearTimeout(saveTimer.current);
		};
	}, []);

	const commitOverrides = useCallback(
		(next: ColorOverridesValue, immediate = false) => {
			const clean = sanitizeOverrides(next);
			applyColorOverrides(document.documentElement, clean, themeId === "default");
			if (saveTimer.current !== null) clearTimeout(saveTimer.current);
			if (immediate) {
				void action.run((ctx) => setOverrides(clean, ctx));
			} else {
				saveTimer.current = setTimeout(() => {
					void action.run((ctx) => setOverrides(clean, ctx));
				}, 150);
			}
		},
		[action, setOverrides, themeId],
	);

	const pickPreset = (id: ThemeId) => {
		void action.run((ctx) => setTheme(id, ctx));
	};

	const updateSlot = (key: ColorOverrideKey, hex: string, immediate: boolean) => {
		if (!isHexColor(hex)) return;
		const normalized = hex.toLowerCase();
		setDraftHex((prev) => ({ ...prev, [key]: normalized }));
		commitOverrides({ ...cleanOverrides, [key]: normalized }, immediate);
	};

	const resetSlot = (key: ColorOverrideKey) => {
		const next: ColorOverridesValue = { ...cleanOverrides };
		delete next[key];
		setDraftHex((prev) => {
			const copy = { ...prev };
			delete copy[key];
			return copy;
		});
		commitOverrides(next, true);
	};

	const resetAll = () => {
		setDraftHex({});
		commitOverrides({}, true);
	};

	return (
		<div className={styles.root}>
			<section className={styles.section}>
				<div className={styles.sectionHeader}>
					<h3 className={styles.heading}>{t("presetsHeading")}</h3>
				</div>
				<div className={styles.presetGrid}>
					<PresetCard
						active={themeId === DEFAULT_PRESET.id}
						label={t("defaultTheme")}
						onPick={pickPreset}
						theme={DEFAULT_PRESET}
					/>
				</div>

				<h4 className={styles.subheading}>{t("darkPresets")}</h4>
				<div className={styles.presetGrid}>
					{DARK_PRESETS.map((item) => (
						<PresetCard
							active={themeId === item.id}
							key={item.id}
							label={item.label}
							onPick={pickPreset}
							theme={item}
						/>
					))}
				</div>

				<h4 className={styles.subheading}>{t("lightPresets")}</h4>
				<div className={styles.presetGrid}>
					{LIGHT_PRESETS.map((item) => (
						<PresetCard
							active={themeId === item.id}
							key={item.id}
							label={item.label}
							onPick={pickPreset}
							theme={item}
						/>
					))}
				</div>
			</section>

			<section className={styles.section}>
				<div className={styles.sectionHeader}>
					<div>
						<h3 className={styles.heading}>{t("customColorsHeading")}</h3>
						<p className={styles.hint}>{t("customColorsHint")}</p>
					</div>
					<button className={styles.resetAll} disabled={!hasOverrides} onClick={resetAll} type="button">
						<UndoIcon />
						<span>{t("resetAll")}</span>
					</button>
				</div>

				<div className={styles.colorGrid}>
					{COLOR_SLOTS.map((slot) => {
						const overrideHex = cleanOverrides[slot.key];
						const activeHex = overrideHex ?? computedHex[slot.key] ?? "#808080";
						const textValue = draftHex[slot.key] ?? activeHex;
						return (
							<div className={styles.colorRow} data-custom={overrideHex !== undefined} key={slot.key}>
								<div className={styles.colorMeta}>
									<span className={styles.pickerWrap} style={{ backgroundColor: activeHex }}>
										<input
											aria-label={slot.label}
											className={styles.pickerInput}
											onChange={(e) => updateSlot(slot.key, e.currentTarget.value, true)}
											onInput={(e) => updateSlot(slot.key, e.currentTarget.value, false)}
											type="color"
											value={activeHex}
										/>
									</span>
									<span className={styles.colorLabel}>{slot.label}</span>
								</div>
								<div className={styles.colorControls}>
									<input
										aria-label={`${slot.label} hex`}
										className={styles.hexInput}
										maxLength={7}
										onBlur={() => {
											setDraftHex((prev) => {
												const copy = { ...prev };
												delete copy[slot.key];
												return copy;
											});
										}}
										onChange={(e) => {
											const raw = e.currentTarget.value;
											setDraftHex((prev) => ({ ...prev, [slot.key]: raw }));
											const norm = normalizeHex(raw);
											if (norm !== null) {
												commitOverrides({ ...cleanOverrides, [slot.key]: norm }, true);
											}
										}}
										spellCheck={false}
										type="text"
										value={textValue}
									/>
									{overrideHex !== undefined ? (
										<button
											aria-label={t("resetOne")}
											className={styles.resetOne}
											onClick={() => resetSlot(slot.key)}
											title={t("resetOne")}
											type="button"
										>
											<CloseIcon />
										</button>
									) : null}
								</div>
							</div>
						);
					})}
				</div>
			</section>
		</div>
	);
}

function PresetCard(props: {
	readonly theme: ThemeDefinition;
	readonly label: string;
	readonly active: boolean;
	readonly onPick: (id: ThemeId) => void;
}) {
	return (
		<button
			className={styles.presetCard}
			data-active={props.active}
			onClick={() => props.onPick(props.theme.id)}
			type="button"
		>
			<div className={styles.presetTop}>
				<span className={styles.swatches}>
					{props.theme.swatches.map((hex, index) => (
						<span className={styles.swatch} key={`${props.theme.id}-${index}`} style={{ backgroundColor: hex }} />
					))}
				</span>
				{props.active ? (
					<span className={styles.check}>
						<CheckIcon />
					</span>
				) : null}
			</div>
			<span className={styles.presetName}>{props.label}</span>
		</button>
	);
}

function readAllSlotHex(): Record<ColorOverrideKey, string> {
	const result = {} as Record<ColorOverrideKey, string>;
	for (const slot of COLOR_SLOTS) {
		result[slot.key] = resolveCssVarToHex(slot.probeVar);
	}
	return result;
}
