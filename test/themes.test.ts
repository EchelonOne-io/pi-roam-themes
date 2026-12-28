// Unit tests for the Themes plugin.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { it } from "node:test";
import { fileURLToPath } from "node:url";
import { COLOR_THEME_ATTR, THEME_HEAD_SCRIPT } from "../theme-head.ts";
import { DEFAULT_THEME_ID, getTheme, isThemeId, THEME_IDS, THEMES } from "../themes.ts";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

it("recognizes valid theme ids and rejects unknown values", () => {
	assert.equal(isThemeId("default"), true);
	assert.equal(isThemeId("github-dark-dimmed"), true);
	assert.equal(isThemeId("unknown"), false);
	assert.equal(isThemeId(null), false);
	assert.equal(isThemeId(undefined), false);
});

it("resolves theme definitions and defaults cleanly", () => {
	assert.equal(DEFAULT_THEME_ID, "github-dark-dimmed");
	const dimmed = getTheme("github-dark-dimmed");
	assert.equal(dimmed.colorScheme, "dark");
	assert.equal(dimmed.themeColor, "#22272e");
	assert.equal(THEMES.length, THEME_IDS.length);
});

it("generates a syntactically valid head script referencing the custom attribute", () => {
	assert.ok(THEME_HEAD_SCRIPT.includes(COLOR_THEME_ATTR));
	assert.ok(THEME_HEAD_SCRIPT.includes("github-dark-dimmed"));
	// Validate JS syntax without executing browser globals.
	assert.doesNotThrow(() => new Function(THEME_HEAD_SCRIPT));
});

it("defines core Elanor semantic color overrides in themes.css", () => {
	const css = readFileSync(join(root, "themes.css"), "utf8");
	assert.ok(css.includes(`[${COLOR_THEME_ATTR}="github-dark-dimmed"]`));
	assert.ok(css.includes("--semantic-color-background-canvas: #22272e;"));
	assert.ok(css.includes("--semantic-color-background-surface: #2d333b;"));
	assert.ok(css.includes("--semantic-color-text-primary: #adbac7;"));
});
