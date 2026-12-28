// Unit tests for the Themes plugin.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { it } from "node:test";
import { fileURLToPath } from "node:url";
import { isHexColor, normalizeHex, sanitizeOverrides } from "../color-overrides.ts";
import { COLOR_SCHEME_ATTR, COLOR_THEME_ATTR, THEME_HEAD_SCRIPT } from "../theme-head.ts";
import { DEFAULT_THEME_ID, getTheme, isThemeId, THEME_IDS, THEMES } from "../themes.ts";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

it("recognizes valid theme ids and rejects unknown values", () => {
	for (const id of THEME_IDS) {
		assert.equal(isThemeId(id), true, `expected ${id} to be valid`);
	}
	assert.equal(isThemeId("unknown"), false);
	assert.equal(isThemeId(null), false);
	assert.equal(isThemeId(undefined), false);
});

it("resolves all 22 theme definitions with valid swatches cleanly", () => {
	assert.equal(DEFAULT_THEME_ID, "github-dark-dimmed");
	assert.equal(THEMES.length, 22);
	assert.equal(THEMES.length, THEME_IDS.length);
	for (const theme of THEMES) {
		assert.equal(getTheme(theme.id), theme);
		assert.equal(theme.swatches.length, 4);
		for (const hex of theme.swatches) {
			assert.equal(isHexColor(hex), true, `invalid swatch ${hex} on ${theme.id}`);
		}
		if (theme.id === "default") {
			assert.equal(theme.colorScheme, null);
			assert.equal(theme.themeColor, null);
		} else {
			assert.ok(theme.colorScheme === "dark" || theme.colorScheme === "light");
			assert.equal(isHexColor(theme.themeColor), true);
		}
	}
});

it("normalizes and sanitizes custom color overrides", () => {
	assert.equal(normalizeHex("#abc"), "#aabbcc");
	assert.equal(normalizeHex("22272E"), "#22272e");
	assert.equal(normalizeHex("not-a-color"), null);
	assert.deepEqual(
		sanitizeOverrides({
			canvas: "#112233",
			accent: "#AABBCC",
			border: "invalid",
			unknownKey: "#ffffff",
		}),
		{ canvas: "#112233", accent: "#aabbcc" },
	);
});

it("generates a syntactically valid head script referencing both custom attributes", () => {
	assert.ok(THEME_HEAD_SCRIPT.includes(COLOR_THEME_ATTR));
	assert.ok(THEME_HEAD_SCRIPT.includes(COLOR_SCHEME_ATTR));
	assert.ok(THEME_HEAD_SCRIPT.includes("github-dark-dimmed"));
	assert.ok(THEME_HEAD_SCRIPT.includes("catppuccin-mocha"));
	assert.ok(THEME_HEAD_SCRIPT.includes("github-light"));
	assert.doesNotThrow(() => new Function(THEME_HEAD_SCRIPT));
});

it("defines a CSS rule in themes.css for every custom theme", () => {
	const css = readFileSync(join(root, "themes.css"), "utf8");
	assert.ok(css.includes("--semantic-color-background-canvas: var(--bt-canvas);"));
	for (const theme of THEMES) {
		if (theme.id === "default") continue;
		assert.ok(css.includes(`[${COLOR_THEME_ATTR}="${theme.id}"]`), `missing CSS rule for theme "${theme.id}"`);
	}
});
