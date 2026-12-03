import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { getShapeColor, getShapeColorToken, SHAPE_CATALOG } from "./shapeCatalog";

const designTokens = readFileSync(resolve("src/styles/design-tokens.css"), "utf8");
const entryPoint = readFileSync(resolve("src/main.tsx"), "utf8");
const html = readFileSync(resolve("index.html"), "utf8");
const appComponent = readFileSync(resolve("src/App.tsx"), "utf8");
const appStyles = readFileSync(resolve("src/App.css"), "utf8");
const celebrationStyles = readFileSync(resolve("src/styles/celebration-message.css"), "utf8");
const settingsStyles = readFileSync(resolve("src/styles/settings-panel.css"), "utf8");
const muteStyles = readFileSync(resolve("src/styles/mute-toggle.css"), "utf8");

describe("Story 4-1: Design Tokens System", () => {
  it("defines eight primary shape color roles and required visual foundation tokens", () => {
    const requiredTokens: Record<string, string> = {
      "--color-shape-red": "#c73c27",
      "--color-shape-blue": "#1958d9",
      "--color-shape-yellow": "#b87700",
      "--color-shape-green": "#1a7a4a",
      "--color-shape-purple": "#6a2fb8",
      "--color-shape-pink": "#b81357",
      "--color-shape-orange": "#d85c00",
      "--color-shape-teal": "#0a7c7e",
      "--color-shape-blue-alt": "#2d47b1",
      "--color-background": "#FAFAFA",
      "--font-size-display": "32px",
      "--font-size-body": "16px",
      "--font-size-small": "12px",
      "--spacing-xs": "4px",
      "--spacing-sm": "8px",
      "--spacing-md": "16px",
      "--spacing-lg": "24px",
      "--spacing-xl": "32px",
      "--duration-fast": "300ms",
      "--duration-normal": "400ms",
      "--duration-slow": "500ms",
      "--easing-smooth": "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
    };

    for (const [name, value] of Object.entries(requiredTokens)) {
      expect(designTokens).toMatch(new RegExp(`${name}:\\s*${value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")};`));
    }

    expect(designTokens).toContain("--color-ink: #3a3550;");
    expect(designTokens).toContain("--color-accent: #7657c7;");
    expect(designTokens).toContain(
      '--font-family: "Quicksand", "Rubik", "Trebuchet MS", "Arial Rounded MT Bold", sans-serif;',
    );
    expect(entryPoint).toContain('import "./styles/design-tokens.css";');
  });

  it("loads bundled Quicksand and Rubik font files without remote font requests", () => {
    for (const [family, file] of [["Quicksand", "quicksand-latin.woff2"], ["Rubik", "rubik-latin.woff2"]]) {
      expect(designTokens).toContain(`font-family: "${family}";`);
      expect(designTokens).toContain(`url("/fonts/${file}") format("woff2")`);
      expect(existsSync(resolve("public/fonts", file))).toBe(true);
    }

    expect(html).toContain('href="/fonts/quicksand-latin.woff2"');
    expect(html).not.toContain('href="/fonts/rubik-latin.woff2"');
    expect(designTokens).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/i);
  });

  it("keeps the palette RGB shadow channels synchronized with the selection color", () => {
    const color = designTokens.match(/--color-selection:\s*#([\da-fA-F]{6});/)?.[1];
    const rgb = designTokens.match(/--color-selection-rgb:\s*([\d,\s]+);/)?.[1];

    expect(color).toBeDefined();
    expect(rgb).toBeDefined();
    expect(rgb!.split(",").map(Number)).toEqual([
      parseInt(color!.slice(0, 2), 16),
      parseInt(color!.slice(2, 4), 16),
      parseInt(color!.slice(4, 6), 16),
    ]);
  });

  it("uses shared tokens in the migrated global and component styles", () => {
    expect(appComponent).toContain("getShapeColorToken(item.shapeId)");
    expect(appStyles).toContain("font-family: var(--font-family);");
    expect(appStyles).toContain("animation: snap-to-silhouette var(--duration-normal) var(--easing-smooth)");
    expect(appStyles).toContain("var(--color-selection)");
    expect(celebrationStyles).toContain("font-family: var(--font-family);");
    expect(settingsStyles).toContain("font-size: var(--font-size-body);");
    expect(muteStyles).toContain("top: var(--spacing-md);");
  });

  it("preserves the shape catalog as the source of dynamic per-shape colors", () => {
    const paletteBindings = {
      red: "circle",
      blue: "square",
      yellow: "triangle",
      green: "rectangle",
      purple: "oval",
      pink: "heart",
      orange: "star",
      teal: "diamond",
    } as const;

    for (const [role, shapeId] of Object.entries(paletteBindings)) {
      const tokenValue = designTokens.match(
        new RegExp(`--color-shape-${role}:\\s*(#[\\da-fA-F]+);`),
      )?.[1];
      expect(tokenValue).toBe(getShapeColor(shapeId));
    }

    expect(SHAPE_CATALOG.map(({ id, color }) => [id, color])).toEqual([
      ["circle", "#c73c27"],
      ["square", "#1958d9"],
      ["triangle", "#b87700"],
      ["rectangle", "#1a7a4a"],
      ["oval", "#6a2fb8"],
      ["star", "#d85c00"],
      ["heart", "#b81357"],
      ["diamond", "#0a7c7e"],
      ["hexagon", "#2d47b1"],
    ]);

    expect(SHAPE_CATALOG.map(({ id }) => getShapeColorToken(id))).toEqual([
      "var(--color-shape-red)",
      "var(--color-shape-blue)",
      "var(--color-shape-yellow)",
      "var(--color-shape-green)",
      "var(--color-shape-purple)",
      "var(--color-shape-orange)",
      "var(--color-shape-pink)",
      "var(--color-shape-teal)",
      "var(--color-shape-blue-alt)",
    ]);
  });
});
