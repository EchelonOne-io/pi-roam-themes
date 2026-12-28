// Custom per-token color overrides layered on top of the active theme.

export const COLOR_SLOTS = [
	{
		key: "canvas",
		label: "Canvas",
		btVars: ["--bt-canvas"],
		semanticVars: ["--semantic-color-background-canvas"],
		probeVar: "--semantic-color-background-canvas",
	},
	{
		key: "surface",
		label: "Surface",
		btVars: ["--bt-surface"],
		semanticVars: ["--semantic-color-background-surface"],
		probeVar: "--semantic-color-background-surface",
	},
	{
		key: "surface2",
		label: "Elevated surface",
		btVars: ["--bt-surface-2"],
		semanticVars: ["--semantic-color-background-fill-secondary"],
		probeVar: "--semantic-color-background-fill-secondary",
	},
	{
		key: "border",
		label: "Border",
		btVars: ["--bt-border", "--bt-border-subtle"],
		semanticVars: ["--semantic-color-border-primary", "--semantic-color-border-secondary"],
		probeVar: "--semantic-color-border-primary",
	},
	{
		key: "text",
		label: "Primary text",
		btVars: ["--bt-text"],
		semanticVars: ["--semantic-color-text-primary"],
		probeVar: "--semantic-color-text-primary",
	},
	{
		key: "textMuted",
		label: "Muted text",
		btVars: ["--bt-text-muted"],
		semanticVars: ["--semantic-color-text-secondary"],
		probeVar: "--semantic-color-text-secondary",
	},
	{
		key: "accent",
		label: "Accent",
		btVars: ["--bt-accent-text", "--bt-accent-fill"],
		semanticVars: [
			"--semantic-color-text-link",
			"--semantic-color-text-information",
			"--semantic-color-background-fill-primary",
			"--semantic-color-background-fill-selected",
			"--semantic-color-focus-ring",
		],
		probeVar: "--semantic-color-text-link",
	},
	{
		key: "positive",
		label: "Positive",
		btVars: ["--bt-positive", "--bt-positive-fill"],
		semanticVars: ["--semantic-color-text-positive", "--semantic-color-background-fill-primary-positive"],
		probeVar: "--semantic-color-text-positive",
	},
	{
		key: "warning",
		label: "Warning",
		btVars: ["--bt-warning", "--bt-warning-fill"],
		semanticVars: ["--semantic-color-text-warning", "--semantic-color-background-fill-primary-warning"],
		probeVar: "--semantic-color-text-warning",
	},
	{
		key: "negative",
		label: "Negative",
		btVars: ["--bt-negative", "--bt-negative-fill"],
		semanticVars: ["--semantic-color-text-negative", "--semantic-color-background-fill-primary-negative"],
		probeVar: "--semantic-color-text-negative",
	},
] as const;

export type ColorOverrideKey = (typeof COLOR_SLOTS)[number]["key"];

export type ColorOverridesValue = Partial<Record<ColorOverrideKey, string>>;

const HEX_RE = /^#[0-9a-f]{6}$/i;

export function isHexColor(value: string | undefined | null): value is string {
	return typeof value === "string" && HEX_RE.test(value);
}

export function normalizeHex(input: string): string | null {
	const trimmed = input.trim();
	const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
	if (/^#[0-9a-f]{3}$/i.test(withHash)) {
		const [, r, g, b] = withHash;
		return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
	}
	return HEX_RE.test(withHash) ? withHash.toLowerCase() : null;
}

export function sanitizeOverrides(raw: unknown): ColorOverridesValue {
	if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
	const out: ColorOverridesValue = {};
	const record = raw as Record<string, unknown>;
	for (const slot of COLOR_SLOTS) {
		const value = record[slot.key];
		if (typeof value === "string" && isHexColor(value)) {
			out[slot.key] = value.toLowerCase();
		}
	}
	return out;
}

export function clearColorOverrides(root: HTMLElement): void {
	for (const slot of COLOR_SLOTS) {
		for (const v of slot.btVars) root.style.removeProperty(v);
		for (const v of slot.semanticVars) root.style.removeProperty(v);
	}
}

export function applyColorOverrides(root: HTMLElement, overrides: ColorOverridesValue, isDefaultTheme: boolean): void {
	clearColorOverrides(root);
	for (const slot of COLOR_SLOTS) {
		const hex = overrides[slot.key];
		if (!isHexColor(hex)) continue;
		for (const v of slot.btVars) root.style.setProperty(v, hex);
		if (isDefaultTheme) {
			for (const v of slot.semanticVars) root.style.setProperty(v, hex);
		}
	}
}

/** Resolves a CSS variable on `document.documentElement` into `#rrggbb` for `<input type="color">`. */
export function resolveCssVarToHex(cssVar: string, fallback = "#808080"): string {
	if (typeof document === "undefined") return fallback;
	const probe = document.createElement("span");
	probe.style.color = `var(${cssVar})`;
	probe.style.display = "none";
	document.documentElement.append(probe);
	const computed = getComputedStyle(probe).color;
	probe.remove();
	// Canvas 2D normalizes rgb/rgba/oklch/oklab/color(srgb) into #rrggbb or rgba(...)
	try {
		const canvas = document.createElement("canvas");
		canvas.width = 1;
		canvas.height = 1;
		const ctx = canvas.getContext("2d");
		if (ctx !== null) {
			ctx.fillStyle = computed;
			ctx.fillRect(0, 0, 1, 1);
			const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
			return `#${hexByte(r)}${hexByte(g)}${hexByte(b)}`;
		}
	} catch {
		// Fall through to regex fallback.
	}
	const rgb = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(computed);
	if (rgb !== null) {
		return `#${hexByte(Number(rgb[1]))}${hexByte(Number(rgb[2]))}${hexByte(Number(rgb[3]))}`;
	}
	return fallback;
}

function hexByte(n: number): string {
	return Math.max(0, Math.min(255, Math.round(n)))
		.toString(16)
		.padStart(2, "0");
}
