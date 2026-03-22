# ChaiCSS Engine

## Overview

ChaiCSS is a lightning-fast, zero-build, client-side CSS utility engine. It supports more than 2500+ classes and over 120+ css properties . It acts as a runtime interpreter that reads Tailwind-style utility classes directly from your DOM and instantly injects them as inline styles. 

Engineered with a competitive programming mindset for strict performance and a low memory footprint, the engine completely bypasses the need for a Node.js build step or massive CSS stylesheets. 

### Core Engineering Features:
* **O(1) Resolution:** Deeply nested color palettes and scales are flattened into single-level hash maps upon initialization, guaranteeing constant-time lookups.
* **LRU Caching (Dynamic Programming):** A custom Least Recently Used (LRU) cache prevents memory leaks by memoizing up to 2,500 parsed class pairs, ensuring repeated classes are applied in 0ms without re-running regex or string parsing.
* **Real-time DOM Observation:** A lightweight `MutationObserver` watches the DOM, meaning components injected dynamically via JavaScript are styled the exact millisecond they render.

---

## Installation

Simply drop the script into your HTML file. The engine will automatically 
initialize on `DOMContentLoaded`.

``<script src="chaicss.js"></script>``


## Syntax Reference Table

| Category | Class Syntax | Example Usage | What it Does / CSS Output |
| :--- | :--- | :--- | :--- |
| **Global Modifiers** | `chai--{property}` | `chai--mt-4` | Applies a negative value (e.g., `margin-top: -1rem`). |
| | `chai-{color}/{opacity}` | `chai-bg-red-500/50` | Applies a color with a specific opacity percentage. |
| | `chai-{prefix}-[{value}]` | `chai-w-[320px]` | **Arbitrary Value:** Injects exact custom CSS values. |
| | `chai-[{prop}]-[{value}]` | `chai-[mask-type]-[none]` | **Arbitrary Property:** Applies custom CSS properties not natively supported. |
| **Layout & Display** | `chai-{display}` | `chai-flex`, `chai-hidden` | Sets standard display properties (`flex`, `grid`, `block`, `none`). |
| | `chai-{position}` | `chai-absolute`, `chai-sticky` | Sets positioning context. |
| | `chai-z-{number}` | `chai-z-50` | Sets the z-index stacking order. |
| **Flexbox & Grid** | `chai-flex-{direction}` | `chai-flex-col` | Sets the flex direction (`row`, `col`, etc.). |
| | `chai-grid-cols-{n}` | `chai-grid-cols-3` | Creates a grid with `n` equal-width columns. |
| | `chai-gap-{size}` | `chai-gap-4`, `chai-gap-x-2` | Applies spacing between flex/grid children. |
| | `chai-items-{align}` | `chai-items-center` | Aligns cross-axis items (`center`, `start`, `stretch`). |
| | `chai-justify-{align}` | `chai-justify-between` | Aligns main-axis items (`center`, `between`, `start`). |
| **Spacing** | `chai-p{side}-{size}` | `chai-px-4`, `chai-pt-2` | Padding. `x` (left/right), `y` (top/bottom), `t`, `b`, `l`, `r`. |
| | `chai-m{side}-{size}` | `chai-mt-6`, `chai-mx-auto` | Margins. Follows the same side abbreviations as padding. |
| **Sizing** | `chai-w-{size}` | `chai-w-full`, `chai-w-64` | Width. Accepts scale numbers, `full` (100%), or `screen` (100vw). |
| | `chai-h-{size}` | `chai-h-screen`, `chai-h-auto` | Height. Accepts scale numbers, `full` (100%), or `screen` (100vh). |
| **Typography** | `chai-text-{size}` | `chai-text-2xl` | Sets both `font-size` and proportionate `line-height` simultaneously. |
| | `chai-font-{weight}` | `chai-font-bold`, `chai-font-light` | Sets font weight (`thin` to `black`). |
| | `chai-text-{color}` | `chai-text-slate-200` | Sets text color. |
| | `chai-text-{align}` | `chai-text-center` | Sets text alignment (`left`, `center`, `right`, `justify`). |
| **Backgrounds** | `chai-bg-{color}` | `chai-bg-indigo-600` | Sets background color. |
| | `chai-bg-gradient-to-{dir}`| `chai-bg-gradient-to-r` | Initializes a gradient direction (e.g., `r` for right, `br` for bottom-right). |
| | `chai-from-{color}` | `chai-from-red-500` | Sets the starting gradient color. |
| | `chai-to-{color}` | `chai-to-blue-500` | Sets the ending gradient color. |
| **Borders & Radii** | `chai-border-{size}` | `chai-border`, `chai-border-2` | Sets uniform border thickness in pixels. |
| | `chai-border-{color}` | `chai-border-slate-800` | Sets border color. |
| | `chai-rounded-{size}` | `chai-rounded-lg`, `chai-rounded-full`| Sets border radius. Can target sides (e.g., `chai-rounded-t-md`). |
| **Effects** | `chai-shadow-{size}` | `chai-shadow-xl` | Applies a layered box-shadow. Can target colors (`chai-shadow-red-500`). |
| | `chai-opacity-{value}` | `chai-opacity-75` | Sets element opacity (0-100 scale). |
| | `chai-blur-{size}` | `chai-blur-md` | Applies a Gaussian blur filter. |

<hr>

### Why chaiCSS?
* No config needed
* No build tools
* Tailwind-like experience
* Great for prototypes & small projects


###  License

MIT License © chaiCSS

###  Contribute

Feel free to contribute, suggest features, or improve the library!