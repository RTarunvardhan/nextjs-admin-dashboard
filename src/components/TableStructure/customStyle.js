/**
 * FILE: customStyle.js
 * PURPOSE: Centralized styling definitions for the CustomTable component.
 *
 * ╔══════════════════════════════════════════════════════════════╗
 * ║           GLASSMORPHISM / 3D THEME DESIGN SYSTEM            ║
 * ╠══════════════════════════════════════════════════════════════╣
 * ║  Design Language: Frosted-glass panels floating over a      ║
 * ║  deep dark-navy background, with subtle neon-indigo glows,  ║
 * ║  translucent layers, and 3-D lift shadows.                  ║
 * ║                                                              ║
 * ║  Color Palette:                                              ║
 * ║    Background base  → #0a0f1e  (deep navy)                  ║
 * ║    Glass surface    → rgba(255,255,255, 0.06-0.12)          ║
 * ║    Glass border     → rgba(255,255,255, 0.12-0.18)          ║
 * ║    Accent / glow    → #6366f1  (indigo-500)                 ║
 * ║    Text primary     → #e2e8f0  (slate-200)                  ║
 * ║    Text muted       → #94a3b8  (slate-400)                  ║
 * ╚══════════════════════════════════════════════════════════════╝
 *
 * EXPORTED ITEMS
 * ──────────────
 * useStyles        – MUI `styled` object-map for layout / row / header utilities
 * styleSelectCell  – react-select styles for inline cell dropdowns
 * styleSelectFltr  – react-select styles for header filter row dropdowns
 * styleSelectDPD   – react-select styles for wider toolbar dropdowns
 * WhiteCell        – Styled MUI TableCell used in the aggregate total row
 */

import { TableCell } from "@mui/material";
import { styled } from "@mui/material/styles";

/* ─────────────────────────────────────────────────────────────────────────────
   1.  MAIN LAYOUT / ROW STYLES  (useStyles)
   ─────────────────────────────────────────────────────────────────────────── */
export const useStyles = styled({

    /**
     * maindiv
     * ───────
     * The outermost wrapper div rendered in the consuming screen.
     * Hides columns 26-28 (SR_NO and hidden system columns) via nth-child selectors.
     * No visual change here – layout-only rule preserved from original.
     */
    maindiv: {
        position: "relative",
        margin: "40px 0px 0px 10px",
        "& table": {
            "& tr": {
                // Hide internal system/utility columns that should not be visible to users
                "& td:nth-child(26)": { display: "none" },
                "& td:nth-child(27)": { display: "none" },
                "& td:nth-child(28)": { display: "none" },
            },
        },
    },

    /**
     * tableRow
     * ────────
     * Applied to every <TableRow> in the body.
     *
     * GLASS CHANGE ✦
     *   • Hover now shows a translucent indigo wash (glass sheen effect)
     *     instead of the old opaque purple.
     *   • `transform: translateY(-1px)` gives a subtle 3-D lift on hover,
     *     reinforcing the floating-card aesthetic.
     *   • `box-shadow` on hover simulates light catching the glass edge.
     */
    tableRow: {
        cursor: "pointer",
        transition: "all 0.22s cubic-bezier(0.4, 0, 0.2, 1)",

        "&:hover": {
            // Translucent indigo wash – glass sheen
            background: "rgba(99, 102, 241, 0.10)",
            // Lift the row as if it's a glass card rising off the surface
            transform: "translateY(-1px)",
            // Neon-edged shadow that glows slightly indigo
            boxShadow: "0 4px 20px rgba(99, 102, 241, 0.18), inset 0 0 0 1px rgba(99,102,241,0.15)",
        },
    },

    /**
     * float_child
     * ───────────
     * Inline-block utility for header child elements (sort icon, label, etc.).
     * No visual change – spacing preserved.
     */
    float_child: {
        display: "inline-block",
        marginBottom: "0.1rem",
        marginLeft: "0.5rem",
    },

    /**
     * SearchHead  (inline-filter sticky row)
     * ────────────────────────────────────────
     * Keeps the filter row pinned just below the column-header row.
     *
     * GLASS CHANGE ✦
     *   • Background changed from a flat dark color to a deeply blurred glass
     *     panel: `rgba(10, 15, 30, 0.75)` + `backdropFilter: blur(16px)`.
     *   • A thin translucent bottom border separates it from the table body.
     */
    SearchHead: {
        position: "sticky",
        top: "26px",
        zIndex: 3,
        // Frosted-glass dark panel
        background: "rgba(10, 15, 30, 0.75)",
        backdropFilter: "blur(16px) saturate(180%)",
        // Subtle glass edge at the bottom
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    },

    /**
     * CountRow  (aggregate / total sticky row)
     * ─────────────────────────────────────────
     * Sticky row at the bottom of the table body that shows column sums.
     *
     * GLASS CHANGE ✦
     *   • Replaced the flat crimson `#a51e1e` background with a semi-opaque
     *     rose-glass surface so the background scenery bleeds through.
     *   • Added `backdropFilter` + a glowing top border for visual separation.
     */
    CountRow: {
        position: "sticky",
        top: "135px",
        bottom: "1px",
        // Semi-transparent rose glass instead of flat crimson
        background: "rgba(165, 30, 30, 0.55)",
        backdropFilter: "blur(12px)",
        borderTop: "1px solid rgba(255, 120, 120, 0.25)",
        boxShadow: "0 -2px 12px rgba(165, 30, 30, 0.3)",
    },

    /**
     * resetfilter
     * ───────────
     * Compact padding for the "Reset Filters" icon button.
     * No visual change – preserved from original.
     */
    resetfilter: {
        padding: "6px 6px !important",
    },

    /**
     * TableCell  (header cell base)
     * ──────────────────────────────
     * Base styles applied to header <TableCell> elements via className.
     *
     * GLASS CHANGE ✦
     *   • Text color lightened slightly for legibility on dark glass.
     */
    TableCell: {
        color: "#e2e8f0",          // slate-200  (slightly softer than pure white)
        padding: "6px 6px !important",
        lineHeight: "1.2rem !important",
    },

    /**
     * header_child
     * ────────────
     * Inline-block container for each element inside a header cell
     * (label text, sort icon, info icon).
     * No visual change – spacing preserved.
     */
    header_child: {
        display: "inline-block",
        padding: "0rem 0.2rem",
        verticalAlign: "middle",
    },
});

/* ─────────────────────────────────────────────────────────────────────────────
   2.  REACT-SELECT STYLES
   ─────────────────────────────────────────────────────────────────────────── */

/**
 * styleSelectCell
 * ───────────────
 * Compact react-select styles used inside editable body cells (dropdown columns).
 *
 * GLASS CHANGE ✦
 *   • `control` background → translucent white so the glass table surface shows through.
 *   • Removed hard borders; replaced with a soft rgba border + subtle glow on focus.
 *   • Menu list gets a frosted-dark background to match the panel theme.
 */
export const styleSelectCell = {
    control: (base) => ({
        ...base,
        fontSize: "12px",
        minHeight: "20px",
        textAlign: "center",
        borderRadius: "6px",
        // Frosted glass control surface
        background: "rgba(255, 255, 255, 0.08)",
        backdropFilter: "blur(8px)",
        border: "1px solid rgba(255, 255, 255, 0.15)",
        boxShadow: "none",
        "&:hover": {
            border: "1px solid rgba(99, 102, 241, 0.5)",
        },
    }),
    dropdownIndicator: (base) => ({ ...base, padding: 0, color: "#94a3b8" }),
    clearIndicator: (base) => ({
        ...base,
        paddingTop: 0,
        paddingBottom: 0,
        color: "#94a3b8",
    }),
    valueContainer: (provided) => ({
        ...provided,
        height: "20px",
        paddingTop: "0",
        paddingBottom: "0",
    }),
    singleValue: (provided) => ({
        ...provided,
        color: "#e2e8f0",  // light text on dark glass
    }),
    input: (provided) => ({
        ...provided,
        width: "100%",
        justifyContent: "left",
        color: "#e2e8f0",
    }),
    option: (provided, state) => ({
        ...provided,
        fontSize: "12px",
        // Selected option gets an indigo glass wash
        background: state.isSelected
            ? "rgba(99, 102, 241, 0.4)"
            : state.isFocused
                ? "rgba(99, 102, 241, 0.15)"
                : "transparent",
        color: "#e2e8f0",
    }),
    menu: (base) => ({
        ...base,
        borderRadius: "8px",
        marginTop: "2px",
        textAlign: "center",
        // Frosted-dark menu panel
        background: "rgba(15, 23, 42, 0.92)",
        backdropFilter: "blur(20px)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
    }),
    menuList: (base) => ({
        ...base,
        padding: "4px",
        textAlign: "center",
    }),
};

/**
 * styleSelectFltr
 * ───────────────
 * Minimal react-select styles used in the inline filter row
 * (the thin input row just below the column headers).
 *
 * GLASS CHANGE ✦
 *   • `control` border changed from solid gray to a translucent glass line
 *     that glows indigo on hover/focus.
 *   • Placeholder text color softened to match the dark glass context.
 *   • Menu matches the same frosted-dark panel used in styleSelectCell.
 */
export const styleSelectFltr = {
    control: (base) => ({
        ...base,
        fontSize: "12px",
        minHeight: "20px",
        textAlign: "center",
        borderRadius: "0px",
        border: 0,
        // Thin frosted glass bottom border (replaces the plain gray line)
        borderBottom: "1px solid rgba(255, 255, 255, 0.18)",
        background: "transparent",
        boxShadow: "none",
        "&:hover": {
            // Indigo glow on hover to signal interactivity
            borderBottom: "1px solid rgba(99, 102, 241, 0.6)",
        },
    }),
    dropdownIndicator: (base) => ({ ...base, padding: 0, color: "#64748b" }),
    clearIndicator: (base) => ({
        ...base,
        paddingTop: 0,
        paddingBottom: 0,
        color: "#64748b",
    }),
    valueContainer: (provided) => ({
        ...provided,
        height: "20px",
        padding: "0",
        alignItems: "center",
    }),
    singleValue: (provided) => ({
        ...provided,
        lineHeight: "20px",
        color: "#cbd5e1",  // slightly muted slate for filter values
    }),
    input: (provided) => ({
        ...provided,
        width: "120px",
        justifyContent: "left",
        margin: "0",
        padding: "0",
        lineHeight: "20px",
        color: "#e2e8f0",
    }),
    option: (provided, state) => ({
        ...provided,
        fontSize: "12px",
        background: state.isSelected
            ? "rgba(99, 102, 241, 0.4)"
            : state.isFocused
                ? "rgba(99, 102, 241, 0.15)"
                : "transparent",
        color: "#e2e8f0",
    }),
    menu: (base) => ({
        ...base,
        borderRadius: "8px",
        marginTop: "0",
        textAlign: "center",
        // Frosted-dark panel  (same as styleSelectCell menu)
        background: "rgba(15, 23, 42, 0.92)",
        backdropFilter: "blur(20px)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
    }),
    menuList: (base) => ({
        ...base,
        padding: "4px",
        textAlign: "center",
    }),
    placeholder: (provided) => ({
        ...provided,
        fontSize: "12px",
        lineHeight: "20px",
        position: "absolute",
        top: "50%",
        transform: "translateY(-50%)",
        // Softer placeholder on the dark glass surface
        color: "rgba(148, 163, 184, 0.7)",
    }),
};

/**
 * styleSelectDPD
 * ──────────────
 * Wider react-select styles used in toolbar/header-area dropdowns
 * (e.g., switch/filter dropdowns outside the table grid itself).
 *
 * GLASS CHANGE ✦
 *   • `control` background → frosted glass panel with indigo border glow.
 *   • `singleValue` / `option` text colors updated for dark backgrounds.
 *   • Menu panel matches the shared frosted-dark design language.
 */
export const styleSelectDPD = {
    control: (base) => ({
        ...base,
        width: "200px",
        fontSize: "12px",
        minHeight: "30px",
        marginBottom: "0px",
        // Glass surface with soft indigo-tinted border
        background: "rgba(255, 255, 255, 0.07)",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(99, 102, 241, 0.25)",
        paddingBottom: "0px",
        // Layered 3-D shadow for depth
        boxShadow:
            "rgba(0, 0, 0, 0.3) 0px 2px 6px, rgba(99, 102, 241, 0.08) 0px 0px 0px 1px inset",
        "&:hover": {
            border: "1px solid rgba(99, 102, 241, 0.55)",
        },
    }),
    clearIndicator: (base) => ({ ...base, padding: 0, color: "#94a3b8" }),
    dropdownIndicator: (base) => ({ ...base, padding: 1, color: "#94a3b8" }),
    input: (provided) => ({ ...provided, color: "#e2e8f0" }),
    option: (provided, state) => ({
        ...provided,
        fontSize: "11px",
        textAlign: "left",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        overflowWrap: "break-word",
        width: "200px",
        background: state.isSelected
            ? "rgba(99, 102, 241, 0.4)"
            : state.isFocused
                ? "rgba(99, 102, 241, 0.15)"
                : "transparent",
        color: "#e2e8f0",
    }),
    menu: (base) => ({
        ...base,
        borderRadius: "8px",
        marginTop: 0,
        zIndex: 9999,
        // Frosted-dark panel
        background: "rgba(15, 23, 42, 0.95)",
        backdropFilter: "blur(20px)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        boxShadow: "0 12px 40px rgba(0, 0, 0, 0.5)",
    }),
    menuList: (base) => ({ ...base, padding: "4px" }),
    singleValue: (provided) => ({
        ...provided,
        color: "#e2e8f0",  // light text on dark glass control
    }),
    valueContainer: (provided) => ({
        ...provided,
        minHeight: "30px",
        height: "30px",
        paddingTop: "0px",
        paddingBottom: "0px",
    }),
};

/* ─────────────────────────────────────────────────────────────────────────────
   3.  STYLED MUI TABLE CELL  (WhiteCell → GlassCell)
   ─────────────────────────────────────────────────────────────────────────── */

/**
 * WhiteCell  (now a frosted-glass aggregate cell)
 * ─────────────────────────────────────────────────
 * Used in the aggregate/total row at the bottom of the table body.
 * The export name is kept as `WhiteCell` to avoid breaking existing imports.
 *
 * GLASS CHANGE ✦
 *   • Background changed from hard white to a softly lit frosted surface:
 *     `rgba(255, 255, 255, 0.06)` with a matching `backdropFilter`.
 *   • Border uses the same translucent glass-edge motif as the rest of the theme.
 *   • Text color updated to stay legible against the dark glass.
 */
export const WhiteCell = styled(TableCell)(({ theme }) => ({
    // Frosted glass aggregate cell (replaces the original white cell)
    background: "rgba(255, 255, 255, 0.06)",
    backdropFilter: "blur(8px)",
    color: "#e2e8f0",

    // Thin translucent right border (consistent with the body cell grid lines)
    borderRight: "1px solid rgba(255, 255, 255, 0.08)",
    borderColor: "rgba(255, 255, 255, 0.06)",

    "&:not(:last-child)": {
        borderRight: "1px solid rgba(255, 255, 255, 0.08)",
    },
}));