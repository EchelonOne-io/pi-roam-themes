// Unit tests for the Themes plugin.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { it } from "node:test";
import { fileURLToPath } from "node:url";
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

it("resolves all 22 theme definitions cleanly", () => {
	assert.equal(DEFAULT_THEME_ID, "github-dark-dimmed");
	assert.equal(THEMES.length, 22);
	assert.equal(THEMES.length, THEME_IDS.length);
	for (const theme of THEMES) {
		assert.equal(getTheme(theme.id), theme);
		if (theme.id === "default") {
			assert.equal(theme.colorScheme, null);
			assert.equal(theme.themeColor, null);
		} else {
			assert.ok(theme.colorScheme === "dark" || theme.colorScheme === "light");
			assert.match(theme.themeColor ?? "", /^#[0-9a-f]{6}$/i);
		}
	}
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
