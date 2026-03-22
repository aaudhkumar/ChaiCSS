/**
 * chai-css.js — A Tailwind-style inline CSS engine
 * Reads all "chai-*" classes from DOM elements and applies them as inline styles.
 *
 * Format:  chai-{property}-{value}   (mirrors Tailwind conventions)
 * Special: chai-[--var-name]-{value} or chai-[property]-[value] for arbitrary/CSS variable values
 *
 * Usage:
 *   <script src="chai-css.js"></script>
 *   <!-- auto-runs on DOMContentLoaded -->
 *   <!-- or call: ChaiCSS.apply() manually -->
 */

(function (root) {
    "use strict";

    // ─── Scale helpers ───────────────────────────────────────────────────────────
    // Tailwind's default spacing scale (index → rem)
    const SPACE = (n) => {
        if (n === "px") return "1px";
        if (n === "0") return "0px";
        if (n === "0.5") return "0.125rem";
        if (n === "1.5") return "0.375rem";
        if (n === "2.5") return "0.625rem";
        if (n === "3.5") return "0.875rem";
        const num = parseFloat(n); // float islie kyunki tailwind hume decimal mein bhi input dene deti hai 
        return isNaN(num) ? null : `${(num / 4).toFixed(4).replace(/\.?0+$/, "")}rem`;
        // This regex is ai improvement , extra trailing zeros ko htane ke lie , kyunki toFixed(4) force krdeta h 4 decimal places tak ke lie . 
    };

    const FRAC = {
        "1/2": "50%", "1/3": "33.333333%", "2/3": "66.666667%", "1/4": "25%", "3/4": "75%", "1/5": "20%", "2/5": "40%", "3/5": "60%", "4/5": "80%", "1/6": "16.666667%", "5/6": "83.333333%", "1/12": "8.333333%", "full": "100%", "screen": "100vw", "svw": "100svw", "lvw": "100lvw", "dvw": "100dvw", "min": "min-content", "max": "max-content", "fit": "fit-content", "auto": "auto"
    };

    const H_FRAC = {
        ...FRAC,
        screen: "100vh", svh: "100svh", lvh: "100lvh", dvh: "100dvh"
    };

    const FONT_SIZE = {
        // font size and line height aek sath hi deal krli , Ai suggestion to do this but implemented it by myself -> because line height mein intersection aajayega if size inc but line height dont , better to deal both of them sath mein .
        xs: ["0.75rem", "1rem"], sm: ["0.875rem", "1.25rem"], base: ["1rem", "1.5rem"],
        lg: ["1.125rem", "1.75rem"], xl: ["1.25rem", "1.75rem"], "2xl": ["1.5rem", "2rem"],
        "3xl": ["1.875rem", "2.25rem"], "4xl": ["2.25rem", "2.5rem"], "5xl": ["3rem", "1"],
        "6xl": ["3.75rem", "1"], "7xl": ["4.5rem", "1"], "8xl": ["6rem", "1"], "9xl": ["8rem", "1"]
    };

    const FONT_WEIGHT = {
        thin: "100", extralight: "200", light: "300", normal: "400", medium: "500", semibold: "600", bold: "700", extrabold: "800", black: "900"
    };

    const LEADING = {
        none: "1", tight: "1.25", snug: "1.375", normal: "1.5", relaxed: "1.625", loose: "2", "3": ".75rem", "4": "1rem", "5": "1.25rem", "6": "1.5rem", "7": "1.75rem", "8": "2rem", "9": "2.25rem", "10": "2.5rem"
    };

    const TRACKING = {
        tighter: "-0.05em", tight: "-0.025em", normal: "0em", wide: "0.025em", wider: "0.05em", widest: "0.1em"
    };

    const ROUNDED = {
        none: "0px", sm: "0.125rem", "": "0.25rem", md: "0.375rem", lg: "0.5rem", xl: "0.75rem", "2xl": "1rem", "3xl": "1.5rem", full: "9999px"
    };

    const SHADOW = {
        // format -> [X-Offset] [Y-Offset] [Blur-Radius] [Spread-Radius] [Color] 
        // jo standard hai wahi follow kra hai 
        sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        "": "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
        md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
        lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
        xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
        "2xl": "0 25px 50px -12px rgb(0 0 0 / 0.25)",
        inner: "inset 0 2px 4px 0 rgb(0 0 0 / 0.05)",
        none: "none"
    };

    const TEXT_SHADOW = {
        // format -> [X-Offset] [Y-Offset] [Blur-Radius] [Color]
        // jo standard hai wahi follow kra hai 
        sm: "1px 1px 2px var(--tw-shadow-color, rgb(0 0 0 / 0.5))",
        "": "2px 2px 4px var(--tw-shadow-color, rgb(0 0 0 / 0.5))",
        md: "3px 3px 6px var(--tw-shadow-color, rgb(0 0 0 / 0.5))",
        lg: "4px 4px 8px var(--tw-shadow-color, rgb(0 0 0 / 0.5))",
        none: "none"
    };

    const OPACITY_MAP = (v) => {
        const n = parseFloat(v); // kyunki tailwind decimal opacity bhi allow krti hai 
        return isNaN(n) ? null : `${n / 100}`;
    };

    const BORDER_STYLE = new Set(["solid", "dashed", "dotted", "double", "hidden", "none"]);

    const OVERFLOW_V = new Set(["auto", "hidden", "clip", "visible", "scroll"]);

    const CURSOR_V = new Set(["auto", "default", "pointer", "wait", "text", "move", "help", "not-allowed", "none", "context-menu", "progress", "cell", "crosshair", "vertical-text", "alias", "copy", "no-drop", "grab", "grabbing", "all-scroll", "col-resize", "row-resize", "n-resize", "e-resize", "s-resize", "w-resize", "ne-resize", "nw-resize", "se-resize", "sw-resize", "ew-resize", "ns-resize", "nesw-resize", "nwse-resize", "zoom-in", "zoom-out"]);

    const DISPLAY_V = new Set(["block", "inline-block", "inline", "flex", "inline-flex", "table", "inline-table", "table-caption", "table-cell", "table-column", "table-column-group", "table-footer-group", "table-header-group", "table-row-group", "table-row", "flow-root", "grid", "inline-grid", "contents", "list-item", "hidden"]);

    const POSITION_V = new Set(["static", "fixed", "absolute", "relative", "sticky"]);

    const OBJECT_FIT_V = new Set(["contain", "cover", "fill", "none", "scale-down"]);

    // Color palette (Tailwind defaults - compressed)
    const C = {}; // hashmap for constant time lookups for colors ,  CP :) 
    const COLORS_RAW = {
        inherit: "inherit", current: "currentColor", transparent: "transparent",
        black: "#000", white: "#fff",
        slate: ["#f8fafc", "#f1f5f9", "#e2e8f0", "#cbd5e1", "#94a3b8", "#64748b", "#475569", "#334155", "#1e293b", "#0f172a", "#020617"],
        gray: ["#f9fafb", "#f3f4f6", "#e5e7eb", "#d1d5db", "#9ca3af", "#6b7280", "#4b5563", "#374151", "#1f2937", "#111827", "#030712"],
        zinc: ["#fafafa", "#f4f4f5", "#e4e4e7", "#d4d4d8", "#a1a1aa", "#71717a", "#52525b", "#3f3f46", "#27272a", "#18181b", "#09090b"],
        neutral: ["#fafafa", "#f5f5f5", "#e5e5e5", "#d4d4d4", "#a3a3a3", "#737373", "#525252", "#404040", "#262626", "#171717", "#0a0a0a"],
        stone: ["#fafaf9", "#f5f5f4", "#e7e5e4", "#d6d3d1", "#a8a29e", "#78716c", "#57534e", "#44403c", "#292524", "#1c1917", "#0c0a09"],
        red: ["#fef2f2", "#fee2e2", "#fecaca", "#fca5a5", "#f87171", "#ef4444", "#dc2626", "#b91c1c", "#991b1b", "#7f1d1d", "#450a0a"],
        orange: ["#fff7ed", "#ffedd5", "#fed7aa", "#fdba74", "#fb923c", "#f97316", "#ea580c", "#c2410c", "#9a3412", "#7c2d12", "#431407"],
        amber: ["#fffbeb", "#fef3c7", "#fde68a", "#fcd34d", "#fbbf24", "#f59e0b", "#d97706", "#b45309", "#92400e", "#78350f", "#451a03"],
        yellow: ["#fefce8", "#fef9c3", "#fef08a", "#fde047", "#facc15", "#eab308", "#ca8a04", "#a16207", "#854d0e", "#713f12", "#422006"],
        lime: ["#f7fee7", "#ecfccb", "#d9f99d", "#bef264", "#a3e635", "#84cc16", "#65a30d", "#4d7c0f", "#3f6212", "#365314", "#1a2e05"],
        green: ["#f0fdf4", "#dcfce7", "#bbf7d0", "#86efac", "#4ade80", "#22c55e", "#16a34a", "#15803d", "#166534", "#14532d", "#052e16"],
        emerald: ["#ecfdf5", "#d1fae5", "#a7f3d0", "#6ee7b7", "#34d399", "#10b981", "#059669", "#047857", "#065f46", "#064e3b", "#022c22"],
        teal: ["#f0fdfa", "#ccfbf1", "#99f6e4", "#5eead4", "#2dd4bf", "#14b8a6", "#0d9488", "#0f766e", "#115e59", "#134e4a", "#042f2e"],
        cyan: ["#ecfeff", "#cffafe", "#a5f3fc", "#67e8f9", "#22d3ee", "#06b6d4", "#0891b2", "#0e7490", "#155e75", "#164e63", "#083344"],
        sky: ["#f0f9ff", "#e0f2fe", "#bae6fd", "#7dd3fc", "#38bdf8", "#0ea5e9", "#0284c7", "#0369a1", "#075985", "#0c4a6e", "#082f49"],
        blue: ["#eff6ff", "#dbeafe", "#bfdbfe", "#93c5fd", "#60a5fa", "#3b82f6", "#2563eb", "#1d4ed8", "#1e40af", "#1e3a8a", "#172554"],
        indigo: ["#eef2ff", "#e0e7ff", "#c7d2fe", "#a5b4fc", "#818cf8", "#6366f1", "#4f46e5", "#4338ca", "#3730a3", "#312e81", "#1e1b4b"],
        violet: ["#f5f3ff", "#ede9fe", "#ddd6fe", "#c4b5fd", "#a78bfa", "#8b5cf6", "#7c3aed", "#6d28d9", "#5b21b6", "#4c1d95", "#2e1065"],
        purple: ["#faf5ff", "#f3e8ff", "#e9d5ff", "#d8b4fe", "#c084fc", "#a855f7", "#9333ea", "#7e22ce", "#6b21a8", "#581c87", "#3b0764"],
        fuchsia: ["#fdf4ff", "#fae8ff", "#f5d0fe", "#f0abfc", "#e879f9", "#d946ef", "#c026d3", "#a21caf", "#86198f", "#701a75", "#4a044e"],
        pink: ["#fdf2f8", "#fce7f3", "#fbcfe8", "#f9a8d4", "#f472b6", "#ec4899", "#db2777", "#be185d", "#9d174d", "#831843", "#500724"],
        rose: ["#fff1f2", "#ffe4e6", "#fecdd3", "#fda4af", "#fb7185", "#f43f5e", "#e11d48", "#be123c", "#9f1239", "#881337", "#4c0519"],
    };

    const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

    // yaha par humne C object fill krdia hai pura with name - shades of every color 
    for (const [name, val] of Object.entries(COLORS_RAW)) {
        if (typeof val === "string") {
            C[name] = val;
        }
        else {
            val.forEach((hex, i) => { C[`${name}-${SHADES[i]}`] = hex; });
        }
    }


    // Resolve color token → CSS value (supports opacity modifier: red-500/50)
    function resolveColor(token) {
        if (!token) return null;
        // Arbitrary value: [#hex] or [rgb(...)]
        if (token.startsWith("[") && token.endsWith("]")) return token.slice(1, -1).replace(/_/g, " ");

        // Opacity modifier: slate-500/75 <- ye 75 opacity hai 
        const slashIdx = token.lastIndexOf("/");
        if (slashIdx !== -1) {
            const color = token.slice(0, slashIdx);
            const alpha = parseInt(token.slice(slashIdx + 1), 10); // base 10 m convert krdega just extra safety , nothing else .
            const hex = C[color];
            if (hex && hex.startsWith("#") && !isNaN(alpha)) {
                const r = parseInt(hex.slice(1, 3), 16);
                const g = parseInt(hex.slice(3, 5), 16);
                const b = parseInt(hex.slice(5, 7), 16);
                return `rgb(${r} ${g} ${b} / ${(alpha / 100).toFixed(2)})`;
            }
            // suraj sir class , #ffffff se rgb( 255 , 255 , 255 ) convert wala 
        }
        return C[token] || null;
    }

    // Resolve arbitrary value: [value] → value (underscores → spaces)
    function arb(token) {
        if (token && token.startsWith("[") && token.endsWith("]")) return token.slice(1, -1).replace(/_/g, " ");
        return null;
    }

    // Resolve spacing: supports scale + fractions + arbitrary
    function resolveSpace(v, fracMap = FRAC) {
        if (!v) return null;
        if (v.startsWith("[") && v.endsWith("]")) return arb(v);
        // [] ke andr aaya h toh custom hoga toh arb se nikala hai usko 
        return fracMap[v] || SPACE(v);
        // simple hai toh sidha fracMap ya SPACE se uthao or bhejdo 
    }

    // ─── Core resolver: class token → { prop, value } pairs ──────────────────────
    /**
     * Given a class suffix (after "chai-"), return an array of [cssProperty, cssValue] tuples.
     * Returns null if unrecognized.
     */

    function resolve(cls) {
        // CSS variable setter: chai-[--var-name]-value  or  chai-[--var-name]-[value]
        if (cls.startsWith("[--")) {
            const close = cls.indexOf("]");
            if (close !== -1) {
                const varName = cls.slice(1, close); // --var-name
                const rest = cls.slice(close + 2);   // skip ]-
                const val = arb(rest) || rest.replace(/_/g, " ");
                if (val) return [[varName, val]];
            }
            return null;
        }

        // Arbitrary property: chai-[property]-[value]
        if (cls.startsWith("[") && !cls.startsWith("[--")) {
            const close = cls.indexOf("]");
            if (close !== -1) {
                const prop = cls.slice(1, close);
                const rest = cls.slice(close + 2);
                const val = arb(rest) || rest;
                if (prop && val) return [[prop, val]];
            }
            return null;
        }

        // ── Split into segments ──────────────────────────────────────────────────
        // We use a greedy segment parser so we can handle multi-dash tokens like "bg-red-500"
        const S = cls; // full suffix

        // Helper: remaining string after prefix
        const after = (prefix) => S.slice(prefix.length + 1); // +1 for "-" 

        // ── TEXT & FONT ────────────────────────────────────────────────────────
        if (S === "italic") return [["fontStyle", "italic"]];
        if (S === "not-italic") return [["fontStyle", "normal"]];
        if (S === "antialiased") return [["WebkitFontSmoothing", "antialiased"], ["MozOsxFontSmoothing", "grayscale"]];
        if (S === "subpixel-antialiased") return [["WebkitFontSmoothing", "auto"], ["MozOsxFontSmoothing", "auto"]];
        if (S === "underline") return [["textDecoration", "underline"]];
        if (S === "overline") return [["textDecoration", "overline"]];
        if (S === "line-through") return [["textDecoration", "line-through"]];
        if (S === "no-underline") return [["textDecoration", "none"]];
        if (S === "uppercase") return [["textTransform", "uppercase"]];
        if (S === "lowercase") return [["textTransform", "lowercase"]];
        if (S === "capitalize") return [["textTransform", "capitalize"]];
        if (S === "normal-case") return [["textTransform", "none"]];
        if (S === "truncate") return [["overflow", "hidden"], ["textOverflow", "ellipsis"], ["whiteSpace", "nowrap"]];
        if (S === "text-ellipsis") return [["textOverflow", "ellipsis"]];
        if (S === "text-clip") return [["textOverflow", "clip"]];
        if (S === "break-normal") return [["overflowWrap", "normal"], ["wordBreak", "normal"]];
        if (S === "break-words") return [["overflowWrap", "break-word"]];
        if (S === "break-all") return [["wordBreak", "break-all"]];
        if (S === "break-keep") return [["wordBreak", "keep-all"]];
        if (S === "whitespace-normal") return [["whiteSpace", "normal"]];
        if (S === "whitespace-nowrap") return [["whiteSpace", "nowrap"]];
        if (S === "whitespace-pre") return [["whiteSpace", "pre"]];
        if (S === "whitespace-pre-line") return [["whiteSpace", "pre-line"]];
        if (S === "whitespace-pre-wrap") return [["whiteSpace", "pre-wrap"]];
        if (S === "whitespace-break-spaces") return [["whiteSpace", "break-spaces"]];
        if (S === "ltr") return [["direction", "ltr"]];
        if (S === "rtl") return [["direction", "rtl"]];

        if (S.startsWith("text-")) {
            const v = after("text");
            // text-align

            if (["left", "center", "right", "justify", "start", "end"].includes(v)) return [["textAlign", v]];

            // font-size named scale
            if (FONT_SIZE[v]) {
                const [fs, lh] = FONT_SIZE[v];
                return [["fontSize", fs], ["lineHeight", lh]];
            }
            // arbitrary value: detect if it looks like a color ([#...], [rgb...], [hsl...]) → color; else → font-size

            if (v.startsWith("[") && v.endsWith("]")) {
                const inner = v.slice(1, -1);
                const isColor = inner.startsWith("#") || inner.startsWith("rgb") || inner.startsWith("hsl") || inner.startsWith("oklch") || inner === "transparent" || inner === "currentColor" || inner === "inherit";
                if (isColor) return [["color", inner]];
                return [["fontSize", inner.replace(/_/g, " ")]]; // replaces _ with spaces 
            }

            // color token (named palette + opacity modifier)
            const col = resolveColor(v);
            if (col) return [["color", col]];
            return null;
        }

        if (S.startsWith("font-")) {
            const v = after("font");
            if (FONT_WEIGHT[v]) return [["fontWeight", FONT_WEIGHT[v]]];
            if (arb(v)) return [["fontFamily", arb(v)]];
            // named font families
            const fams = {
                sans: "ui-sans-serif, system-ui, sans-serif", serif: "ui-serif, Georgia, serif", mono: "ui-monospace, SFMono-Regular, monospace"
            };
            if (fams[v]) return [["fontFamily", fams[v]]];
            return null;
        }

        if (S.startsWith("leading-")) {
            const v = after("leading");
            const val = LEADING[v] || arb(v) || SPACE(v);
            return val ? [["lineHeight", val]] : null;
        }

        if (S.startsWith("tracking-")) {
            const v = after("tracking");
            return (TRACKING[v] || arb(v)) ? [["letterSpacing", TRACKING[v] || arb(v)]] : null;
        }

        if (S.startsWith("indent-")) {
            const v = after("indent");
            const val = resolveSpace(v);
            return val ? [["textIndent", val]] : null;
        }

        if (S.startsWith("align-")) {
            const v = after("align");
            return [["verticalAlign", v]];
        }

        if (S.startsWith("decoration-")) {
            const v = after("decoration");
            const col = resolveColor(v);
            if (col) return [["textDecorationColor", col]];

            const styles = {
                solid: "solid", double: "double", dotted: "dotted", dashed: "dashed", wavy: "wavy"
            };
            if (styles[v]) return [["textDecorationStyle", styles[v]]];


            const thicknesses = {
                auto: "auto", "from-font": "from-font", "0": "0px", "1": "1px", "2": "2px", "4": "4px", "8": "8px"
            };
            if (thicknesses[v]) return [["textDecorationThickness", thicknesses[v]]];
            return null;
        }

        if (S.startsWith("underline-offset-")) {
            const v = after("underline-offset");
            return [["textUnderlineOffset", v === "auto" ? "auto" : `${v}px`]];
        }

        if (S.startsWith("list-")) {
            const v = after("list");
            const types = { none: "none", disc: "disc", decimal: "decimal", circle: "circle", square: "square" };
            if (types[v] !== undefined) return [["listStyleType", types[v]]];
            if (["inside", "outside"].includes(v)) return [["listStylePosition", v]];
            return null;
        }
        // Font Variant & Stretch
        if (S.startsWith("font-variant-")) { const v = after("font-variant"); return [["fontVariant", arb(v) || v]]; }
        if (S.startsWith("font-stretch-")) { const v = after("font-stretch"); return [["fontStretch", arb(v) || v]]; }

        // Word Spacing
        if (S.startsWith("word-spacing-")) { const v = after("word-spacing"); return [["wordSpacing", arb(v) || resolveSpace(v)]]; }

        // ── BOX MODEL & SPACING ─────────────────────────────────────────────────
        // Width
        if (S === "w-auto") return [["width", "auto"]];
        if (S === "w-screen") return [["width", "100vw"]];
        if (S === "w-svw") return [["width", "100svw"]];
        if (S === "w-full") return [["width", "100%"]];
        if (S === "w-min") return [["width", "min-content"]];
        if (S === "w-max") return [["width", "max-content"]];
        if (S === "w-fit") return [["width", "fit-content"]];
        if (S.startsWith("w-")) {
            const v = after("w");
            const val = resolveSpace(v, FRAC);
            return val ? [["width", val]] : null;
        }

        if (S === "min-w-0") return [["minWidth", "0px"]];
        if (S === "min-w-full") return [["minWidth", "100%"]];
        if (S === "min-w-min") return [["minWidth", "min-content"]];
        if (S === "min-w-max") return [["minWidth", "max-content"]];
        if (S === "min-w-fit") return [["minWidth", "fit-content"]];
        if (S.startsWith("min-w-")) {
            const v = after("min-w");
            const val = resolveSpace(v);
            return val ? [["minWidth", val]] : null;
        }

        if (S === "max-w-none") return [["maxWidth", "none"]];
        if (S === "max-w-xs") return [["maxWidth", "20rem"]];
        if (S === "max-w-sm") return [["maxWidth", "24rem"]];
        if (S === "max-w-md") return [["maxWidth", "28rem"]];
        if (S === "max-w-lg") return [["maxWidth", "32rem"]];
        if (S === "max-w-xl") return [["maxWidth", "36rem"]];
        if (S === "max-w-2xl") return [["maxWidth", "42rem"]];
        if (S === "max-w-3xl") return [["maxWidth", "48rem"]];
        if (S === "max-w-4xl") return [["maxWidth", "56rem"]];
        if (S === "max-w-5xl") return [["maxWidth", "64rem"]];
        if (S === "max-w-6xl") return [["maxWidth", "72rem"]];
        if (S === "max-w-7xl") return [["maxWidth", "80rem"]];
        if (S === "max-w-full") return [["maxWidth", "100%"]];
        if (S === "max-w-min") return [["maxWidth", "min-content"]];
        if (S === "max-w-max") return [["maxWidth", "max-content"]];
        if (S === "max-w-fit") return [["maxWidth", "fit-content"]];
        if (S === "max-w-screen") return [["maxWidth", "100vw"]];
        if (S === "max-w-prose") return [["maxWidth", "65ch"]];
        if (S.startsWith("max-w-")) {
            const v = after("max-w");
            const val = resolveSpace(v);
            return val ? [["maxWidth", val]] : null;
        }

        // Height
        if (S === "h-auto") return [["height", "auto"]];
        if (S === "h-screen") return [["height", "100vh"]];
        if (S === "h-svh") return [["height", "100svh"]];
        if (S === "h-lvh") return [["height", "100lvh"]];
        if (S === "h-dvh") return [["height", "100dvh"]];
        if (S === "h-full") return [["height", "100%"]];
        if (S === "h-min") return [["height", "min-content"]];
        if (S === "h-max") return [["height", "max-content"]];
        if (S === "h-fit") return [["height", "fit-content"]];
        if (S.startsWith("h-")) {
            const v = after("h");
            const val = resolveSpace(v, H_FRAC);
            return val ? [["height", val]] : null;
        }

        if (S === "min-h-0") return [["minHeight", "0px"]];
        if (S === "min-h-full") return [["minHeight", "100%"]];
        if (S === "min-h-screen") return [["minHeight", "100vh"]];
        if (S === "min-h-svh") return [["minHeight", "100svh"]];
        if (S === "min-h-dvh") return [["minHeight", "100dvh"]];
        if (S === "min-h-min") return [["minHeight", "min-content"]];
        if (S === "min-h-max") return [["minHeight", "max-content"]];
        if (S === "min-h-fit") return [["minHeight", "fit-content"]];
        if (S.startsWith("min-h-")) {
            const v = after("min-h");
            const val = resolveSpace(v);
            return val ? [["minHeight", val]] : null;
        }

        if (S === "max-h-none") return [["maxHeight", "none"]];
        if (S === "max-h-full") return [["maxHeight", "100%"]];
        if (S === "max-h-screen") return [["maxHeight", "100vh"]];
        if (S === "max-h-svh") return [["maxHeight", "100svh"]];
        if (S === "max-h-dvh") return [["maxHeight", "100dvh"]];
        if (S.startsWith("max-h-")) {
            const v = after("max-h");
            const val = resolveSpace(v);
            return val ? [["maxHeight", val]] : null;
        }

        // Margin
        if (S === "m-auto") return [["margin", "auto"]];
        if (S === "mx-auto") return [["marginLeft", "auto"], ["marginRight", "auto"]];
        if (S === "my-auto") return [["marginTop", "auto"], ["marginBottom", "auto"]];
        if (S === "mt-auto") return [["marginTop", "auto"]];
        if (S === "mr-auto") return [["marginRight", "auto"]];
        if (S === "mb-auto") return [["marginBottom", "auto"]];
        if (S === "ml-auto") return [["marginLeft", "auto"]];
        // negative margins
        const negMargin = S.match(/^-m([xytbrl]?)-(.+)$/);
        // yaha regex se hum find krenge if string is "-m and x , y , t , t , b , r, l then ask fot '-' then capture everything until end  "
        // negMargin = ["-mt-4", "t", "4"] for "-mt-4"
        if (negMargin) {
            const [, axis, v] = negMargin;
            const val = resolveSpace(v);
            if (!val) return null;
            const neg = val === "0px" ? "0px" : `-${val}`;
            // ye -0px hone se rokega ^ 
            const map = {
                x: [["marginLeft", neg], ["marginRight", neg]], y: [["marginTop", neg], ["marginBottom", neg]], t: [["marginTop", neg]], r: [["marginRight", neg]], b: [["marginBottom", neg]], l: [["marginLeft", neg]], "": [["margin", neg]]
            };
            return map[axis] || null;
        }
        if (S.startsWith("m-")) {
            const v = after("m");
            const val = resolveSpace(v);
            return val ? [["margin", val]] : null;
        }
        if (S.startsWith("mx-")) {
            const v = after("mx");
            const val = resolveSpace(v);
            return val ? [["marginLeft", val], ["marginRight", val]] : null;
        }
        if (S.startsWith("my-")) {
            const v = after("my");
            const val = resolveSpace(v);
            return val ? [["marginTop", val], ["marginBottom", val]] : null;
        }
        if (S.startsWith("mt-")) {
            const v = after("mt");
            const val = resolveSpace(v); return val ? [["marginTop", val]] : null;
        }
        if (S.startsWith("mr-")) {
            const v = after("mr");
            const val = resolveSpace(v); return val ? [["marginRight", val]] : null;
        }
        if (S.startsWith("mb-")) {
            const v = after("mb");
            const val = resolveSpace(v); return val ? [["marginBottom", val]] : null;
        }
        if (S.startsWith("ml-")) {
            const v = after("ml");
            const val = resolveSpace(v); return val ? [["marginLeft", val]] : null;
        }
        if (S.startsWith("ms-")) {
            const v = after("ms");
            const val = resolveSpace(v); return val ? [["marginInlineStart", val]] : null;
        }
        if (S.startsWith("me-")) {
            const v = after("me");
            const val = resolveSpace(v);
            return val ? [["marginInlineEnd", val]] : null;
        }

        // Padding
        if (S.startsWith("p-")) {
            const v = after("p");
            const val = resolveSpace(v);
            return val ? [["padding", val]] : null;
        }
        if (S.startsWith("px-")) {
            const v = after("px");
            const val = resolveSpace(v);
            return val ? [["paddingLeft", val], ["paddingRight", val]] : null;
        }
        if (S.startsWith("py-")) {
            const v = after("py");
            const val = resolveSpace(v);
            return val ? [["paddingTop", val], ["paddingBottom", val]] : null;
        }
        if (S.startsWith("pt-")) {
            const v = after("pt");
            const val = resolveSpace(v);
            return val ? [["paddingTop", val]] : null;
        }
        if (S.startsWith("pr-")) {
            const v = after("pr");
            const val = resolveSpace(v);
            return val ? [["paddingRight", val]] : null;
        }
        if (S.startsWith("pb-")) {
            const v = after("pb");
            const val = resolveSpace(v);
            return val ? [["paddingBottom", val]] : null;
        }
        if (S.startsWith("pl-")) {
            const v = after("pl");
            const val = resolveSpace(v);
            return val ? [["paddingLeft", val]] : null;
        }
        if (S.startsWith("ps-")) {
            const v = after("ps");
            const val = resolveSpace(v);
            return val ? [["paddingInlineStart", val]] : null;
        }
        if (S.startsWith("pe-")) {
            const v = after("pe");
            const val = resolveSpace(v);
            return val ? [["paddingInlineEnd", val]] : null;
        }

        // Border
        if (S === "border") return [["borderWidth", "1px"]];
        if (S === "border-0") return [["borderWidth", "0px"]];
        if (S === "border-2") return [["borderWidth", "2px"]];
        if (S === "border-4") return [["borderWidth", "4px"]];
        if (S === "border-8") return [["borderWidth", "8px"]];
        if (S === "border-t") return [["borderTopWidth", "1px"]];
        if (S === "border-r") return [["borderRightWidth", "1px"]];
        if (S === "border-b") return [["borderBottomWidth", "1px"]];
        if (S === "border-l") return [["borderLeftWidth", "1px"]];
        if (S.startsWith("border-t-")) {
            const v = after("border-t");
            const col = resolveColor(v);
            if (col) return [["borderTopColor", col]];
            if (/^\d+$/.test(v) || v.startsWith("[")) return [["borderTopWidth", arb(v) || `${v}px`]];
            return null;
        }
        if (S.startsWith("border-r-")) {
            const v = after("border-r");
            const col = resolveColor(v);
            if (col) return [["borderRightColor", col]];
            if (/^\d+$/.test(v) || v.startsWith("[")) return [["borderRightWidth", arb(v) || `${v}px`]];
            return null;
        }
        if (S.startsWith("border-b-")) {
            const v = after("border-b");
            const col = resolveColor(v);
            if (col) return [["borderBottomColor", col]];
            if (/^\d+$/.test(v) || v.startsWith("[")) return [["borderBottomWidth", arb(v) || `${v}px`]];
            return null;
        }
        if (S.startsWith("border-l-")) {
            const v = after("border-l");
            const col = resolveColor(v);
            if (col) return [["borderLeftColor", col]];
            if (/^\d+$/.test(v) || v.startsWith("[")) return [["borderLeftWidth", arb(v) || `${v}px`]];
            return null;
        }
        if (S.startsWith("border-x-")) {
            const v = after("border-x");
            const col = resolveColor(v);
            if (col) return [["borderLeftColor", col], ["borderRightColor", col]];
            if (/^\d+$/.test(v) || v.startsWith("[")) {  // regex check if it is a pure integer or not 
                const w = arb(v) || `${v}px`;
                return [["borderLeftWidth", w], ["borderRightWidth", w]];
            }
            return null;
        }
        if (S.startsWith("border-y-")) {
            const v = after("border-y");
            const col = resolveColor(v);
            if (col) return [["borderTopColor", col], ["borderBottomColor", col]];
            if (/^\d+$/.test(v) || v.startsWith("[")) {
                const w = arb(v) || `${v}px`;
                return [["borderTopWidth", w], ["borderBottomWidth", w]];
            }
            return null;
        }
        if (S.startsWith("border-")) {
            const v = after("border");
            if (BORDER_STYLE.has(v)) return [["borderStyle", v]];
            const col = resolveColor(v);
            if (col) return [["borderColor", col]];
            const arbV = arb(v);
            if (arbV) return [["borderWidth", arbV]];
            const radK = v.startsWith("rounded") ? null : v; // handled below
            if (/^\d+$/.test(v)) return [["borderWidth", `${v}px`]];
            return null;
        }

        // Border radius
        if (S === "rounded") return [["borderRadius", "0.25rem"]];
        if (S.startsWith("rounded-")) {
            const v = after("rounded");
            // sides: t, r, b, l, tl, tr, br, bl, s, e, ss, se, es, ee
            const sideMap = {
                t: ["borderTopLeftRadius", "borderTopRightRadius"], r: ["borderTopRightRadius", "borderBottomRightRadius"], b: ["borderBottomLeftRadius", "borderBottomRightRadius"], l: ["borderTopLeftRadius", "borderBottomLeftRadius"], tl: ["borderTopLeftRadius"], tr: ["borderTopRightRadius"], br: ["borderBottomRightRadius"], bl: ["borderBottomLeftRadius"]
            };
            for (const [side, props] of Object.entries(sideMap)) {
                const prefix = `${side}-`;
                if (v.startsWith(prefix)) {
                    const size = v.slice(prefix.length);
                    const val = ROUNDED[size] || arb(size);
                    if (val) return props.map(p => [p, val]);
                }
                // chai-rounded-t (no size)
                if (v === side) {
                    return props.map(p => [p, ROUNDED[""]]);
                }
            }
            const val = ROUNDED[v] || arb(v);
            return val ? [["borderRadius", val]] : null;
        }

        // Box sizing
        if (S === "box-border") return [["boxSizing", "border-box"]];
        if (S === "box-content") return [["boxSizing", "content-box"]];

        // Outline
        if (S === "outline-none") return [["outline", "2px solid transparent"], ["outlineOffset", "2px"]];
        if (S === "outline") return [["outline", "1px solid"]];
        if (S.startsWith("outline-")) {
            const v = after("outline");
            if (BORDER_STYLE.has(v)) return [["outlineStyle", v]];
            const col = resolveColor(v);
            if (col) return [["outlineColor", col]];
            if (/^\d+$/.test(v)) return [["outlineWidth", `${v}px`]];
            const arbV = arb(v);
            if (arbV) return [["outline", arbV]];
            return null;
        }
        if (S.startsWith("outline-offset-")) {
            const v = after("outline-offset");
            return [["outlineOffset", `${v}px`]];
        }

        // Overflow
        if (S === "overflow-hidden") return [["overflow", "hidden"]];
        if (S.startsWith("overflow-x-")) {
            const v = after("overflow-x");
            return OVERFLOW_V.has(v) ? [["overflowX", v]] : null;
        }
        if (S.startsWith("overflow-y-")) {
            const v = after("overflow-y");
            return OVERFLOW_V.has(v) ? [["overflowY", v]] : null;
        }
        if (S.startsWith("overflow-")) {
            const v = after("overflow");
            return OVERFLOW_V.has(v) ? [["overflow", v]] : null;
        }

        // ── LAYOUT & POSITIONING ─────────────────────────────────────────────────
        if (S === "block") return [["display", "block"]];
        if (S === "inline-block") return [["display", "inline-block"]];
        if (S === "inline") return [["display", "inline"]];
        if (S === "hidden") return [["display", "none"]];
        if (S === "contents") return [["display", "contents"]];
        if (S === "flow-root") return [["display", "flow-root"]];
        if (S === "list-item") return [["display", "list-item"]];
        if (S.startsWith("display-")) {
            const v = after("display");
            if (DISPLAY_V.has(v)) return [["display", v]];
        }
        if (DISPLAY_V.has(S)) return [["display", S === "hidden" ? "none" : S]];

        if (S === "visible") return [["visibility", "visible"]];
        if (S === "invisible") return [["visibility", "hidden"]];
        if (S === "collapse") return [["visibility", "collapse"]];

        if (S.startsWith("opacity-")) {
            const v = after("opacity");
            const val = arb(v) || OPACITY_MAP(v);
            return val ? [["opacity", val]] : null;
        }

        if (POSITION_V.has(S)) return [["position", S]];

        // Inset / top / right / bottom / left
        if (S === "inset-auto") return [["top", "auto"], ["right", "auto"], ["bottom", "auto"], ["left", "auto"]];
        if (S.startsWith("inset-x-")) {
            const v = after("inset-x");
            const val = resolveSpace(v);
            return val ? [["left", val], ["right", val]] : null;
        }
        if (S.startsWith("inset-y-")) {
            const v = after("inset-y");
            const val = resolveSpace(v);
            return val ? [["top", val], ["bottom", val]] : null;
        }
        if (S.startsWith("inset-")) {
            const v = after("inset");
            const val = resolveSpace(v);
            return val ? [["top", val], ["right", val], ["bottom", val], ["left", val]] : null;
        }
        if (S.startsWith("top-")) {
            const v = after("top");
            const val = resolveSpace(v);
            return val ? [["top", val]] : null;
        }
        if (S.startsWith("right-")) {
            const v = after("right");
            const val = resolveSpace(v);
            return val ? [["right", val]] : null;
        }
        if (S.startsWith("bottom-")) {
            const v = after("bottom");
            const val = resolveSpace(v);
            return val ? [["bottom", val]] : null;
        }
        if (S.startsWith("left-")) {
            const v = after("left");
            const val = resolveSpace(v);
            return val ? [["left", val]] : null;
        }
        if (S.startsWith("start-")) {
            const v = after("start");
            const val = resolveSpace(v);
            return val ? [["insetInlineStart", val]] : null;
        }
        if (S.startsWith("end-")) {
            const v = after("end");
            const val = resolveSpace(v);
            return val ? [["insetInlineEnd", val]] : null;
        }

        if (S.startsWith("z-")) {
            const v = after("z");
            const val = arb(v) || (v === "auto" ? "auto" : v);
            return [["zIndex", val]];
        }

        if (S === "float-start") return [["float", "inline-start"]];
        if (S === "float-end") return [["float", "inline-end"]];
        if (S === "float-left") return [["float", "left"]];
        if (S === "float-right") return [["float", "right"]];
        if (S === "float-none") return [["float", "none"]];
        if (S === "clear-start") return [["clear", "inline-start"]];
        if (S === "clear-end") return [["clear", "inline-end"]];
        if (S === "clear-left") return [["clear", "left"]];
        if (S === "clear-right") return [["clear", "right"]];
        if (S === "clear-both") return [["clear", "both"]];
        if (S === "clear-none") return [["clear", "none"]];

        if (S.startsWith("object-")) {
            const v = after("object");
            if (OBJECT_FIT_V.has(v)) return [["objectFit", v]];
            const positions = ["bottom", "center", "left", "right", "top", "left-bottom", "left-top", "right-bottom", "right-top"];
            if (positions.includes(v)) return [["objectPosition", v.replace("-", " ")]];
            const arbV = arb(v);
            if (arbV) return [["objectPosition", arbV]];
        }

        if (S.startsWith("aspect-")) {
            const v = after("aspect");
            const vals = { auto: "auto", square: "1/1", video: "16/9" };
            return [["aspectRatio", vals[v] || arb(v) || v]];
        }

        if (S === "resize-none") return [["resize", "none"]];
        if (S === "resize-y") return [["resize", "vertical"]];
        if (S === "resize-x") return [["resize", "horizontal"]];
        if (S === "resize") return [["resize", "both"]];

        if (S.startsWith("cursor-")) {
            const v = after("cursor");
            return (CURSOR_V.has(v) || arb(v)) ? [["cursor", arb(v) || v]] : null;
        }
        if (S === "pointer-events-none") return [["pointerEvents", "none"]];
        if (S === "pointer-events-auto") return [["pointerEvents", "auto"]];

        if (S === "isolation-auto") return [["isolation", "auto"]];
        if (S === "isolate") return [["isolation", "isolate"]];

        if (S.startsWith("will-change-")) {
            const v = after("will-change");
            const vals = { auto: "auto", scroll: "scroll-position", contents: "contents", transform: "transform" };
            return [["willChange", vals[v] || v]];
        }

        if (S.startsWith("clip-path-")) {
            const v = after("clip-path");
            return [["clipPath", arb(v) || v]];
        }

        if (S.startsWith("content-visibility-")) {
            const v = after("content-visibility");
            return [["contentVisibility", v]];
        }

        if (S.startsWith("contain-")) {
            const v = after("contain");
            return [["contain", v]];
        }

        if (S.startsWith("box-decoration-")) {
            const v = after("box-decoration");
            return [["boxDecorationBreak", v]];
        }

        // ── FLEXBOX ──────────────────────────────────────────────────────────────
        if (S === "flex") return [["display", "flex"]];
        if (S === "inline-flex") return [["display", "inline-flex"]];
        if (S === "flex-row") return [["flexDirection", "row"]];
        if (S === "flex-row-reverse") return [["flexDirection", "row-reverse"]];
        if (S === "flex-col") return [["flexDirection", "column"]];
        if (S === "flex-col-reverse") return [["flexDirection", "column-reverse"]];
        if (S === "flex-wrap") return [["flexWrap", "wrap"]];
        if (S === "flex-wrap-reverse") return [["flexWrap", "wrap-reverse"]];
        if (S === "flex-nowrap") return [["flexWrap", "nowrap"]];
        if (S === "flex-1") return [["flex", "1 1 0%"]];
        if (S === "flex-auto") return [["flex", "1 1 auto"]];
        if (S === "flex-initial") return [["flex", "0 1 auto"]];
        if (S === "flex-none") return [["flex", "none"]];
        if (S.startsWith("flex-")) {
            const v = after("flex");
            return arb(v) ? [["flex", arb(v)]] : null;
        }

        if (S.startsWith("justify-items-")) {
            const v = after("justify-items");
            return [["justifyItems", v]];
        }
        if (S.startsWith("justify-self-")) {
            const v = after("justify-self");
            return [["justifySelf", v]];
        }
        if (S.startsWith("justify-content-") || S.startsWith("justify-")) {
            const v = S.startsWith("justify-content-") ? after("justify-content") : after("justify");
            const m = {
                start: "flex-start", end: "flex-end", center: "center", between: "space-between", around: "space-around", evenly: "space-evenly", stretch: "stretch", normal: "normal"
            };
            return m[v] ? [["justifyContent", m[v]]] : null;
        }

        if (S.startsWith("items-")) {
            const v = after("items");
            const m = { start: "flex-start", end: "flex-end", center: "center", baseline: "baseline", stretch: "stretch" };
            return (m[v] || arb(v)) ? [["alignItems", m[v] || arb(v)]] : null;
        }
        if (S.startsWith("content-")) {
            const v = after("content");
            const m = { start: "flex-start", end: "flex-end", center: "center", between: "space-between", around: "space-around", evenly: "space-evenly", baseline: "baseline", stretch: "stretch", normal: "normal" };
            return m[v] ? [["alignContent", m[v]]] : (arb(v) ? [["alignContent", arb(v)]] : null);
        }
        if (S.startsWith("self-")) {
            const v = after("self");
            const m = { auto: "auto", start: "flex-start", end: "flex-end", center: "center", stretch: "stretch", baseline: "baseline" };
            return m[v] ? [["alignSelf", m[v]]] : null;
        }

        if (S.startsWith("grow-")) {
            const v = after("grow");
            return [["flexGrow", v === "0" ? "0" : arb(v) || v]];
        }
        if (S === "grow") return [["flexGrow", "1"]];
        if (S.startsWith("shrink-")) {
            const v = after("shrink");
            return [["flexShrink", v === "0" ? "0" : arb(v) || v]];
        }
        if (S === "shrink") return [["flexShrink", "1"]];
        if (S.startsWith("basis-")) {
            const v = after("basis");
            const val = resolveSpace(v, FRAC);
            return val ? [["flexBasis", val]] : null;
        }
        if (S.startsWith("order-")) {
            const v = after("order");
            const m = { first: "-9999", last: "9999", none: "0" };
            return [["order", m[v] || arb(v) || v]];
        }

        // ── GRID ────────────────────────────────────────────────────────────────
        if (S === "grid") return [["display", "grid"]];
        if (S === "inline-grid") return [["display", "inline-grid"]];
        if (S.startsWith("grid-cols-")) {
            const v = after("grid-cols");
            if (v === "none") return [["gridTemplateColumns", "none"]];
            if (v === "subgrid") return [["gridTemplateColumns", "subgrid"]];
            if (arb(v)) return [["gridTemplateColumns", arb(v)]];
            return [["gridTemplateColumns", `repeat(${v}, minmax(0, 1fr))`]];
        }
        if (S.startsWith("grid-rows-")) {
            const v = after("grid-rows");
            if (v === "none") return [["gridTemplateRows", "none"]];
            if (v === "subgrid") return [["gridTemplateRows", "subgrid"]];
            if (arb(v)) return [["gridTemplateRows", arb(v)]];
            return [["gridTemplateRows", `repeat(${v}, minmax(0, 1fr))`]];
        }
        if (S.startsWith("grid-areas-")) {
            const v = after("grid-areas");
            return [["gridTemplateAreas", arb(v) || v]];
        }
        if (S.startsWith("col-span-")) {
            const v = after("col-span");
            if (v === "full") return [["gridColumn", "1/-1"]];
            return [["gridColumn", `span ${v}/span ${v}`]];
        }
        if (S.startsWith("col-start-")) {
            const v = after("col-start");
            return [["gridColumnStart", v === "auto" ? "auto" : arb(v) || v]];
        }
        if (S.startsWith("col-end-")) {
            const v = after("col-end");
            return [["gridColumnEnd", v === "auto" ? "auto" : arb(v) || v]];
        }
        if (S.startsWith("col-")) {
            const v = after("col");
            return arb(v) ? [["gridColumn", arb(v)]] : null;
        }
        if (S.startsWith("row-span-")) {
            const v = after("row-span");
            if (v === "full") return [["gridRow", "1/-1"]];
            return [["gridRow", `span ${v}/span ${v}`]];
        }
        if (S.startsWith("row-start-")) {
            const v = after("row-start");
            return [["gridRowStart", arb(v) || v]];
        }
        if (S.startsWith("row-end-")) {
            const v = after("row-end");
            return [["gridRowEnd", arb(v) || v]];
        }
        if (S.startsWith("row-")) {
            const v = after("row");
            return arb(v) ? [["gridRow", arb(v)]] : null;
        }
        if (S.startsWith("auto-cols-")) {
            const v = after("auto-cols");
            const m = {
                auto: "auto", min: "min-content", max: "max-content", fr: "minmax(0,1fr)"
            };
            return [["gridAutoColumns", m[v] || arb(v) || v]];
        }
        if (S.startsWith("auto-rows-")) {
            const v = after("auto-rows");
            const m = {
                auto: "auto", min: "min-content", max: "max-content", fr: "minmax(0,1fr)"
            };
            return [["gridAutoRows", m[v] || arb(v) || v]];
        }
        if (S === "grid-flow-row") return [["gridAutoFlow", "row"]];
        if (S === "grid-flow-col") return [["gridAutoFlow", "column"]];
        if (S === "grid-flow-dense") return [["gridAutoFlow", "dense"]];
        if (S === "grid-flow-row-dense") return [["gridAutoFlow", "row dense"]];
        if (S === "grid-flow-col-dense") return [["gridAutoFlow", "column dense"]];
        if (S.startsWith("place-content-")) {
            const v = after("place-content");
            const m = {
                center: "center", start: "start", end: "end", between: "space-between", around: "space-around", evenly: "space-evenly", baseline: "baseline", stretch: "stretch"
            };
            return [["placeContent", m[v] || v]];
        }
        if (S.startsWith("place-items-")) {
            const v = after("place-items");
            return [["placeItems", v]];
        }
        if (S.startsWith("place-self-")) {
            const v = after("place-self");
            return [["placeSelf", v]];
        }

        // Gap
        if (S.startsWith("gap-x-")) {
            const v = after("gap-x");
            const val = resolveSpace(v);
            return val ? [["columnGap", val]] : null;
        }
        if (S.startsWith("gap-y-")) {
            const v = after("gap-y");
            const val = resolveSpace(v);
            return val ? [["rowGap", val]] : null;
        }
        if (S.startsWith("gap-")) {
            const v = after("gap");
            const val = resolveSpace(v);
            return val ? [["gap", val]] : null;
        }

        // ── BACKGROUND & BORDERS ─────────────────────────────────────────────────
        if (S.startsWith("bg-")) {
            const v = after("bg");
            // gradient direction shorthand: bg-gradient-to-{dir}
            if (v.startsWith("gradient-to-")) {
                const dirMap = {
                    r: "to right", l: "to left", t: "to top", b: "to bottom", tr: "to top right", tl: "to top left", br: "to bottom right", bl: "to bottom left"
                };
                const dir = v.slice("gradient-to-".length);
                const d = dirMap[dir] || `to ${dir}`; // ya toh map se nikalo ya fir hardcode krde chup chap 
                return [["backgroundImage", `linear-gradient(${d}, var(--tw-gradient-stops, var(--tw-gradient-from, transparent), var(--tw-gradient-to, transparent)))`]];
                // this code is by ai , ye from wale mein 1st color and to wale m second color dalkr bhej dega , i used it below as well ; 
            }
            const col = resolveColor(v);
            if (col) return [["backgroundColor", col]];
            const bgSize = { auto: "auto", cover: "cover", contain: "contain" };
            if (bgSize[v]) return [["backgroundSize", bgSize[v]]];
            const bgRepeat = { repeat: "repeat", "no-repeat": "no-repeat", "repeat-x": "repeat-x", "repeat-y": "repeat-y", "repeat-round": "round", "repeat-space": "space" };
            if (bgRepeat[v]) return [["backgroundRepeat", bgRepeat[v]]];
            const bgAttach = { fixed: "fixed", local: "local", scroll: "scroll" };
            if (bgAttach[v]) return [["backgroundAttachment", bgAttach[v]]];
            const bgClip = { border: "border-box", padding: "padding-box", content: "content-box", text: "text" };
            if (bgClip[v]) return [["backgroundClip", bgClip[v]]];
            const bgOrigin = { border: "border-box", padding: "padding-box", content: "content-box" };
            if (bgOrigin[v]) return [["backgroundOrigin", bgOrigin[v]]];
            const bgPos = { bottom: "bottom", center: "center", left: "left", right: "right", top: "top", "left-bottom": "left bottom", "left-top": "left top", "right-bottom": "right bottom", "right-top": "right top" };
            if (bgPos[v]) return [["backgroundPosition", bgPos[v]]];
            if (v === "none") return [["backgroundImage", "none"]];
            if (v === "inherit") return [["backgroundColor", "inherit"]];
            if (v === "transparent") return [["backgroundColor", "transparent"]];
            if (arb(v)) return [["background", arb(v)]];
            return null;
        }

        if (S.startsWith("from-")) {
            const col = resolveColor(after("from"));
            if (!col) return null;
            return [["--tw-gradient-from", col], ["--tw-gradient-stops", `var(--tw-gradient-from), var(--tw-gradient-to, transparent)`]];
        }
        if (S.startsWith("via-")) {
            const col = resolveColor(after("via"));
            if (!col) return null;
            return [["--tw-gradient-stops", `var(--tw-gradient-from, transparent), ${col}, var(--tw-gradient-to, transparent)`]];
        }
        if (S.startsWith("to-")) {
            const col = resolveColor(after("to"));
            if (!col) return null;
            return [["--tw-gradient-to", col]];
        }

        if (S === "border-collapse") return [["borderCollapse", "collapse"]];
        if (S === "border-separate") return [["borderCollapse", "separate"]];
        if (S.startsWith("border-spacing-")) {
            const v = after("border-spacing");
            const val = resolveSpace(v);
            return val ? [["borderSpacing", val]] : null;
        }

        // ── EFFECTS ──────────────────────────────────────────────────────────────
        if (S.startsWith("shadow-")) {
            const v = after("shadow");
            if (SHADOW[v] !== undefined) return [["boxShadow", SHADOW[v]]];
            if (arb(v)) return [["boxShadow", arb(v)]];
            const col = resolveColor(v);
            if (col) return [["--tw-shadow-color", col]];
            return null;
        }
        if (S === "shadow") return [["boxShadow", SHADOW[""]]];

        if (S.startsWith("ring-")) {
            const v = after("ring");
            if (v === "0") return [["boxShadow", "none"]];
            if (v === "inset") return [["--tw-ring-inset", "inset"]];
            if (/^\d+$/.test(v)) return [["boxShadow", `var(--tw-ring-inset,) 0 0 0 ${v}px var(--tw-ring-color, rgb(147 197 253 / 0.5))`]];
            const col = resolveColor(v);
            if (col) return [["--tw-ring-color", col]];
            if (v === "offset-0") return [["--tw-ring-offset-width", "0px"]];
            if (v.startsWith("offset-")) return [["--tw-ring-offset-width", `${after("ring-offset")}px`]];
            return null;
        }
        if (S === "ring") return [["boxShadow", "var(--tw-ring-inset,) 0 0 0 3px var(--tw-ring-color, rgb(147 197 253 / 0.5))"]];

        if (S.startsWith("blur-")) {
            const v = after("blur");
            const m = { none: "0", sm: "4px", "": "8px", md: "12px", lg: "16px", xl: "24px", "2xl": "40px", "3xl": "64px" };
            const val = m[v] || arb(v); return val ? [["filter", `blur(${val})`]] : null;
        }
        if (S === "blur") return [["filter", "blur(8px)"]];
        if (S.startsWith("brightness-")) {
            const v = after("brightness"); return [["filter", `brightness(${v}%)`]];
        }
        if (S.startsWith("contrast-")) {
            const v = after("contrast"); return [["filter", `contrast(${v}%)`]];
        }
        if (S.startsWith("grayscale-")) {
            const v = after("grayscale"); return [["filter", `grayscale(${v}%)`]];
        }
        if (S === "grayscale") return [["filter", "grayscale(100%)"]];
        if (S.startsWith("hue-rotate-")) {
            const v = after("hue-rotate");
            return [["filter", `hue-rotate(${arb(v) || v + "deg"})`]];
        }
        if (S.startsWith("invert-")) {
            const v = after("invert");
            return [["filter", `invert(${v}%)`]];
        }
        if (S === "invert") return [["filter", "invert(100%)"]];
        if (S.startsWith("saturate-")) {
            const v = after("saturate");
            return [["filter", `saturate(${v}%)`]];
        }
        if (S.startsWith("sepia-")) {
            const v = after("sepia");
            return [["filter", `sepia(${v}%)`]];
        }
        if (S === "sepia") return [["filter", "sepia(100%)"]];
        if (S === "filter-none") return [["filter", "none"]];
        if (S.startsWith("drop-shadow-")) {
            const v = after("drop-shadow");
            const m = { sm: "drop-shadow(0 1px 1px rgb(0 0 0/0.05))", "": "drop-shadow(0 1px 2px rgb(0 0 0/0.1)) drop-shadow(0 1px 1px rgb(0 0 0/0.06))", md: "drop-shadow(0 4px 3px rgb(0 0 0/0.07)) drop-shadow(0 2px 2px rgb(0 0 0/0.06))", lg: "drop-shadow(0 10px 8px rgb(0 0 0/0.04)) drop-shadow(0 4px 3px rgb(0 0 0/0.1))", xl: "drop-shadow(0 20px 13px rgb(0 0 0/0.03)) drop-shadow(0 8px 5px rgb(0 0 0/0.08))", "2xl": "drop-shadow(0 25px 25px rgb(0 0 0/0.15))", none: "drop-shadow(0 0 #0000)" };
            const val = m[v] || arb(v);
            return val ? [["filter", val]] : null;
        }
        if (S === "backdrop-blur") return [["backdropFilter", "blur(8px)"]];
        if (S.startsWith("backdrop-blur-")) {
            const v = after("backdrop-blur");
            const m = { none: "0", sm: "4px", "": "8px", md: "12px", lg: "16px", xl: "24px", "2xl": "40px", "3xl": "64px" };
            return [["backdropFilter", `blur(${m[v] || arb(v) || v})`]];
        }

        // Text Shadow
        if (S.startsWith("text-shadow-")) {
            const v = after("text-shadow");
            if (TEXT_SHADOW[v] !== undefined) return [["textShadow", TEXT_SHADOW[v]]];
            if (arb(v)) return [["textShadow", arb(v)]];
            const col = resolveColor(v);
            if (col) return [["--tw-shadow-color", col]];
            return null;
        }
        if (S === "text-shadow") return [["textShadow", TEXT_SHADOW[""]]];

        // Mix Blend Mode
        if (S.startsWith("mix-blend-")) {
            const v = after("mix-blend");
            const m = new Set(["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity", "plus-lighter"]);
            return (m.has(v) || arb(v)) ? [["mixBlendMode", arb(v) || v]] : null;
        }

        // ── TRANSFORMS ───────────────────────────────────────────────────────────
        if (S === "transform-none") return [["transform", "none"]];
        if (S.startsWith("scale-x-")) {
            const v = after("scale-x");
            return [["--tw-scale-x", `${parseInt(v) / 100}`], ["transform", "scaleX(var(--tw-scale-x))"]];
        }
        if (S.startsWith("scale-y-")) {
            const v = after("scale-y");
            return [["--tw-scale-y", `${parseInt(v) / 100}`], ["transform", "scaleY(var(--tw-scale-y))"]];
        }
        if (S.startsWith("scale-")) {
            const v = after("scale");
            const s = arb(v) || `${parseInt(v) / 100}`;
            return [["transform", `scale(${s})`]];
        }
        if (S.startsWith("rotate-")) {
            const v = after("rotate");
            return [["transform", `rotate(${arb(v) || v + "deg"})`]];
        }
        if (S.startsWith("translate-x-")) {
            const v = after("translate-x");
            const val = resolveSpace(v);
            return val ? [["transform", `translateX(${val})`]] : null;
        }
        if (S.startsWith("translate-y-")) {
            const v = after("translate-y");
            const val = resolveSpace(v);
            return val ? [["transform", `translateY(${val})`]] : null;
        }
        if (S.startsWith("skew-x-")) {
            const v = after("skew-x");
            return [["transform", `skewX(${arb(v) || v + "deg"})`]];
        }
        if (S.startsWith("skew-y-")) {
            const v = after("skew-y");
            return [["transform", `skewY(${arb(v) || v + "deg"})`]];
        }
        if (S.startsWith("origin-")) {
            const v = after("origin");
            const m = { center: "center", top: "top", "top-right": "top right", right: "right", "bottom-right": "bottom right", bottom: "bottom", "bottom-left": "bottom left", left: "left", "top-left": "top left" };
            return [["transformOrigin", m[v] || arb(v) || v]];
        }

        // ── TRANSITIONS & ANIMATION ──────────────────────────────────────────────
        if (S === "transition") return [["transition", "color 150ms cubic-bezier(0.4,0,0.2,1), background-color 150ms cubic-bezier(0.4,0,0.2,1), border-color 150ms cubic-bezier(0.4,0,0.2,1), text-decoration-color 150ms cubic-bezier(0.4,0,0.2,1), fill 150ms cubic-bezier(0.4,0,0.2,1), stroke 150ms cubic-bezier(0.4,0,0.2,1), opacity 150ms cubic-bezier(0.4,0,0.2,1), box-shadow 150ms cubic-bezier(0.4,0,0.2,1), transform 150ms cubic-bezier(0.4,0,0.2,1), filter 150ms cubic-bezier(0.4,0,0.2,1), backdrop-filter 150ms cubic-bezier(0.4,0,0.2,1)"]];
        if (S === "transition-none") return [["transition", "none"]];
        if (S === "transition-all") return [["transition", "all 150ms cubic-bezier(0.4,0,0.2,1)"]];
        if (S === "transition-colors") return [["transition", "color 150ms cubic-bezier(0.4,0,0.2,1), background-color 150ms cubic-bezier(0.4,0,0.2,1), border-color 150ms cubic-bezier(0.4,0,0.2,1), text-decoration-color 150ms cubic-bezier(0.4,0,0.2,1), fill 150ms cubic-bezier(0.4,0,0.2,1), stroke 150ms cubic-bezier(0.4,0,0.2,1)"]];
        if (S === "transition-opacity") return [["transition", "opacity 150ms cubic-bezier(0.4,0,0.2,1)"]];
        if (S === "transition-shadow") return [["transition", "box-shadow 150ms cubic-bezier(0.4,0,0.2,1)"]];
        if (S === "transition-transform") return [["transition", "transform 150ms cubic-bezier(0.4,0,0.2,1), filter 150ms cubic-bezier(0.4,0,0.2,1), backdrop-filter 150ms cubic-bezier(0.4,0,0.2,1)"]];
        if (S.startsWith("transition-")) {
            const v = after("transition");
            return arb(v) ? [["transition", arb(v)]] : null;
        }

        if (S.startsWith("duration-")) {
            const v = after("duration");
            return [["transitionDuration", arb(v) || `${v}ms`]];
        }
        if (S.startsWith("ease-")) {
            const v = after("ease");
            const m = {
                linear: "linear", in: "cubic-bezier(0.4,0,1,1)", out: "cubic-bezier(0,0,0.2,1)", "in-out": "cubic-bezier(0.4,0,0.2,1)"
            };
            return [["transitionTimingFunction", m[v] || arb(v) || v]];
        }
        if (S.startsWith("delay-")) {
            const v = after("delay");
            return [["transitionDelay", arb(v) || `${v}ms`]];
        }

        if (S === "animate-none") return [["animation", "none"]];
        if (S === "animate-spin") return [["animation", "spin 1s linear infinite"]];
        if (S === "animate-ping") return [["animation", "ping 1s cubic-bezier(0,0,0.2,1) infinite"]];
        if (S === "animate-pulse") return [["animation", "pulse 2s cubic-bezier(0.4,0,0.6,1) infinite"]];
        if (S === "animate-bounce") return [["animation", "bounce 1s infinite"]];
        if (S.startsWith("animate-")) {
            const v = after("animate");
            return arb(v) ? [["animation", arb(v)]] : null;
        }

        // ── SIZING HELPERS ───────────────────────────────────────────────────────
        if (S === "container") return [["width", "100%"]]; // simplified

        // ── ACCESSIBILITY ────────────────────────────────────────────────────────
        if (S === "sr-only") return [["position", "absolute"], ["width", "1px"], ["height", "1px"], ["padding", "0"], ["margin", "-1px"], ["overflow", "hidden"], ["clip", "rect(0,0,0,0)"], ["whiteSpace", "nowrap"], ["borderWidth", "0"]];
        if (S === "not-sr-only") return [["position", "static"], ["width", "auto"], ["height", "auto"], ["padding", "0"], ["margin", "0"], ["overflow", "visible"], ["clip", "auto"], ["whiteSpace", "normal"]];

        // ── MISC ─────────────────────────────sc────────────────────────────────────
        if (S.startsWith("columns-")) {
            const v = after("columns");
            const m = { auto: "auto", "1": "1", "2": "2", "3": "3", "4": "4", "5": "5", "6": "6", "7": "7", "8": "8", "9": "9", "10": "10", "11": "11", "12": "12", "3xs": "16rem", "2xs": "18rem", "xs": "20rem", "sm": "24rem", "md": "28rem", "lg": "32rem", "xl": "36rem", "2xl": "42rem", "3xl": "48rem", "4xl": "56rem", "5xl": "64rem", "6xl": "72rem", "7xl": "80rem" };
            return [["columns", m[v] || arb(v) || v]];
        }
        if (S.startsWith("break-before-")) return [["breakBefore", after("break-before")]];
        if (S.startsWith("break-after-")) return [["breakAfter", after("break-after")]];
        if (S.startsWith("break-inside-")) return [["breakInside", after("break-inside")]];

        if (S === "table-auto") return [["tableLayout", "auto"]];
        if (S === "table-fixed") return [["tableLayout", "fixed"]];

        if (S.startsWith("accent-")) {
            const col = resolveColor(after("accent")); return col ? [["accentColor", col]] : null;
        }
        if (S.startsWith("caret-")) {
            const col = resolveColor(after("caret")); return col ? [["caretColor", col]] : null;
        }

        if (S.startsWith("fill-")) {
            const col = resolveColor(after("fill")); return col ? [["fill", col]] : null;
        }
        if (S.startsWith("stroke-")) {
            const v = after("stroke");
            const col = resolveColor(v);
            if (col) return [["stroke", col]];
            if (/^\d+$/.test(v)) return [["strokeWidth", v]];
            return null;
        }

        if (S.startsWith("appearance-")) return [["appearance", after("appearance")]];
        if (S === "select-none") return [["userSelect", "none"]];
        if (S === "select-text") return [["userSelect", "text"]];
        if (S === "select-all") return [["userSelect", "all"]];
        if (S === "select-auto") return [["userSelect", "auto"]];

        if (S.startsWith("touch-")) {
            const v = after("touch");
            return [["touchAction", v.replace(/-/g, " ")]];
        }
        if (S.startsWith("scroll-")) {
            const v = after("scroll");
            if (v === "smooth") return [["scrollBehavior", "smooth"]];
            if (v === "auto") return [["scrollBehavior", "auto"]];
            if (v.startsWith("m-")) {
                const val = resolveSpace(v.slice(2));
                return val ? [["scrollMargin", val]] : null;
            }
            if (v.startsWith("p-")) {
                const val = resolveSpace(v.slice(2));
                return val ? [["scrollPadding", val]] : null;
            }
            if (v === "snap-none") return [["scrollSnapType", "none"]];
            if (v.includes("snap")) return [["scrollSnapType", v.replace("snap-", "")]];
            if (v.startsWith("snap-align-")) return [["scrollSnapAlign", v.slice(11)]];
            return null;
        }

        // Spacing between children (divide)
        if (S.startsWith("divide-x-")) {
            const v = after("divide-x");
            const val = v ? `${v}px` : "1px";
            return [["--tw-divide-x-reverse", "0"], ["borderRightWidth", `calc(${val} * var(--tw-divide-x-reverse))`], ["borderLeftWidth", `calc(${val} * calc(1 - var(--tw-divide-x-reverse)))`]];
        }
        if (S.startsWith("divide-y-")) {
            const v = after("divide-y");
            const val = v ? `${v}px` : "1px";
            return [["--tw-divide-y-reverse", "0"], ["borderBottomWidth", `calc(${val} * var(--tw-divide-y-reverse))`], ["borderTopWidth", `calc(${val} * calc(1 - var(--tw-divide-y-reverse)))`]];
        }
        if (S.startsWith("divide-")) {
            const v = after("divide");
            if (BORDER_STYLE.has(v)) return [["borderStyle", v]]; const col = resolveColor(v); if (col) return [["borderColor", col]]; return null;
        }

        if (S.startsWith("space-x-")) {
            const v = after("space-x");
            const val = resolveSpace(v);
            return val ? [["--tw-space-x-reverse", "0"], ["marginRight", `calc(${val} * var(--tw-space-x-reverse))`], ["marginLeft", `calc(${val} * calc(1 - var(--tw-space-x-reverse)))`]] : null;
        }
        if (S.startsWith("space-y-")) {
            const v = after("space-y");
            const val = resolveSpace(v);
            return val ? [["--tw-space-y-reverse", "0"], ["marginBottom", `calc(${val} * var(--tw-space-y-reverse))`], ["marginTop", `calc(${val} * calc(1 - var(--tw-space-y-reverse)))`]] : null;
        }

        return null;
    }

    // ─── Main engine ─────────────────────────────────────────────────────────────
    const PREFIX = "chai-";
    const PREFIX_LEN = PREFIX.length;
    // ─── Memory-Safe LRU Cache ─────────────────────────────────────────────────
    class LRUCache {
        constructor(maxSize = 2500) {
            this.cache = new Map();
            this.maxSize = maxSize;
        }

        has(key) {
            return this.cache.has(key);
        }

        get(key) {
            if (!this.cache.has(key)) return undefined;
            // Extract, delete, and re-insert to push it to the "most recently used" end
            const val = this.cache.get(key);
            this.cache.delete(key);
            this.cache.set(key, val);
            return val;
        }

        set(key, value) {
            if (this.cache.has(key)) {
                this.cache.delete(key);
            } else if (this.cache.size >= this.maxSize) {
                // Evict the oldest/least recently used item (the first key in the Map)
                this.cache.delete(this.cache.keys().next().value);
            }
            this.cache.set(key, value);
        }

        clear() {
            this.cache.clear();
        }
    }

    // Initialize with a strict 2,500 class limit to prevent browser memory bloat
    const CACHE = new LRUCache(2500); // class token → resolved styles

    function applyToElement(el) {
        const classes = el.classList;
        if (!classes.length) return;

        for (let i = 0; i < classes.length; i++) {
            const cls = classes[i];
            if (!cls.startsWith(PREFIX)) continue;

            const token = cls.slice(PREFIX_LEN);
            if (!token) continue;

            // dp use kro , efficiency hi rhegi , TC kam hojayegi 
            let pairs;
            if (CACHE.has(token)) {
                pairs = CACHE.get(token);
            } else {
                pairs = resolve(token);
                CACHE.set(token, pairs);
            }

            if (!pairs) continue;

            // set property ko kebab case chahiye like background-color 
            // inbuilt prop uses the camel case syntax 
            for (let j = 0; j < pairs.length; j++) {
                const [prop, val] = pairs[j];
                if (prop.startsWith("--")) {
                    el.style.setProperty(prop, val);
                } else {
                    el.style[prop] = val;
                }
            }
        }
    }

    function applyAll() {
        const els = document.querySelectorAll('[class]');  // NodeList return krega 
        /*  why not use querySelectorAll('*') 
         ->  kyunki hume sirf wahi chahiye jinke pas class attirbute ho , 
          '*' se sabhi element aajayenge even if they dont have any class attribute -> isse big pages mein high optimisation rhega as hum  sirf class attribute rakhne wale elements pr hi iterate krenge 
        */
        for (let i = 0; i < els.length; i++) applyToElement(els[i]);
    }

    // MutationObserver for dynamic updates
    function observe() {
        const mo = new MutationObserver((mutations) => {
            for (const m of mutations) {
                if (m.type === "attributes" && m.attributeName === "class") {
                    applyToElement(m.target);
                } else if (m.type === "childList") {
                    m.addedNodes.forEach(n => {
                        if (n.nodeType !== 1) return;
                        applyToElement(n);
                        n.querySelectorAll('[class]').forEach(applyToElement);
                    });
                }
            }
        });
        mo.observe(document.body, { attributes: true, attributeFilter: ["class"], childList: true, subtree: true });
        return mo;
    }

    const ChaiCSS = { apply: applyAll, applyToElement, observe, clearCache: () => CACHE.clear(), resolveClass: resolve };

    // Auto-run
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => { applyAll(); observe(); });
    } else {
        applyAll();
        observe();
    }

    root.ChaiCSS = ChaiCSS;
    // debugging ke lie use kia hai 

})(window);
