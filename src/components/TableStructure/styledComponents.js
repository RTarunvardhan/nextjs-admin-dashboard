/**
 * FILE: styledComponents.js
 * PURPOSE: Reusable styled MUI components shared across CustomTable.
 *
 * ╔══════════════════════════════════════════════════════════════╗
 * ║           GLASSMORPHISM / 3D THEME – STYLED COMPONENTS      ║
 * ╠══════════════════════════════════════════════════════════════╣
 * ║  Every component in this file follows the same design rule: ║
 * ║                                                              ║
 * ║  Surface  = semi-transparent glass layer                    ║
 * ║  Edge     = thin rgba(255,255,255,0.12) border              ║
 * ║  Depth    = multi-stop box-shadow with indigo glow          ║
 * ║  Text     = #e2e8f0 (light) or #1e293b (dark headers)       ║
 * ║  Accent   = #6366f1 (indigo)                                ║
 * ╚══════════════════════════════════════════════════════════════╝
 *
 * EXPORTED ITEMS
 * ──────────────
 * StyledTableCell     – Sticky column-header cells  (dark frosted glass)
 * StyledTableCellBody – Regular body cells          (transparent / subtle border)
 * TableInlineFltr     – Inline filter row cells     (transparent, dark text)
 * PaperComponent      – Draggable MUI Paper wrapper (unchanged – utility only)
 */

import { Paper, styled, TableCell, tableCellClasses } from "@mui/material";

// Draggable Dialog imports (functionality unchanged)
import Draggable from "react-draggable";
import { useRef } from "react";

/* ─────────────────────────────────────────────────────────────────────────────
   1.  COLUMN HEADER CELLS  (StyledTableCell)
   ─────────────────────────────────────────────────────────────────────────── */

/**
 * StyledTableCell
 * ───────────────
 * Applied to <TableCell> elements inside <TableHead>.
 * These are the sticky column headers at the very top of the table.
 *
 * GLASS CHANGE ✦
 *   HEAD
 *     • Background → deep navy frosted glass panel:
 *       `linear-gradient(135deg, rgba(10,15,30,0.85), rgba(15,23,42,0.90))`
 *       with `backdropFilter: blur(20px) saturate(180%)`.
 *     • Added a thin top highlight line (`boxShadow inset`) to simulate
 *       light catching the top glass edge (3-D bevel effect).
 *     • Text shadow replaced with a softer, wider indigo ambient glow.
 *     • Hover → indigo glass wash + upward lift (`translateY(-1px)`).
 *
 *   BODY
 *     • Background → fully transparent so the table-container glass
 *       background shows through.
 *     • Border → thinner, lower-opacity rgba separator.
 */
export const StyledTableCell = styled(TableCell)(({ theme }) => ({
  /* ── HEAD (sticky column headers) ─────────────────────────────────────── */
  [`&.${tableCellClasses.head}`]: {
    // Deep frosted-glass header panel
    background:
      "linear-gradient(135deg, rgba(10, 15, 30, 0.85) 0%, rgba(15, 23, 42, 0.90) 100%)",
    backdropFilter: "blur(20px) saturate(180%)",

    // 3-D bevel: thin bright top edge + indigo ambient bottom glow
    boxShadow:
      "inset 0 1px 0 rgba(255,255,255,0.1), 0 4px 16px rgba(0,0,0,0.35)",

    color: "#e2e8f0",              // slate-200 – readable on dark glass
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "0.4px",
    textTransform: "uppercase",    // adds a premium data-grid feel

    // Glass edge separator between header and filter row
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",

    // Wider, softer indigo glow (replaces the tight neon text-shadow)
    textShadow: "0 0 10px rgba(99, 102, 241, 0.30)",

    // Smooth hover interaction
    transition: "all 0.2s ease",
    "&:hover": {
      background: "rgba(99, 102, 241, 0.12)",
      transform: "translateY(-1px)",
      // Stronger indigo glow on hover to hint at sortability
      boxShadow:
        "inset 0 1px 0 rgba(255,255,255,0.15), 0 6px 20px rgba(99,102,241,0.20)",
    },
  },

  /* ── BODY (regular data cells – inherits from StyledTableCellBody too) ── */
  [`&.${tableCellClasses.body}`]: {
    // Transparent so the table-container glass background shows through
    background: "transparent",
    color: "#cbd5e1",              // slightly dimmer slate for body data
    fontSize: "12px",
    // Very faint glass-line grid separator
    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
  },
}));

/* ─────────────────────────────────────────────────────────────────────────────
   2.  BODY DATA CELLS  (StyledTableCellBody)
   ─────────────────────────────────────────────────────────────────────────── */

/**
 * StyledTableCellBody
 * ───────────────────
 * Default styled cell for all non-editable body cells.
 *
 * GLASS CHANGE ✦
 *   BODY
 *     • Right border → `rgba(255,255,255,0.07)` (was `rgba(0,0,0,0.06)`)
 *       so the grid lines read as "etched into glass" rather than ink lines.
 *     • Last child loses its border (unchanged rule, now with rgba value).
 *   HEAD (when used as a header cell variant)
 *     • Same faint glass-line style as body.
 */
export const StyledTableCellBody = styled(TableCell)(({ theme }) => ({
  /* ── ROOT ───────────────────────────────────────────────────────────────── */
  [`&.${tableCellClasses.root}`]: {
    height: "20px",
    padding: "0px 0px 0px 3px",
    opacity: 1,
  },

  /* ── BODY ───────────────────────────────────────────────────────────────── */
  [`&.${tableCellClasses.body}`]: {
    fontSize: "11.5px",
    textAlign: "left",
    padding: "0px 2px",
    // Glass-etched vertical grid separator (lighter than original)
    borderRight: "1px solid rgba(255, 255, 255, 0.07)",
    "&:last-child": {
      borderRight: "none",
    },
    opacity: 1,
    // RESIZE CHANGE ✦ – clip content to column width
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    boxSizing: "border-box",
  },

  /* ── HEAD (when StyledTableCellBody is used in a header context) ─────── */
  [`&.${tableCellClasses.head}`]: {
    borderRight: "1px solid rgba(255, 255, 255, 0.07)",
    "&:last-child": {
      borderRight: "none",
    },
  },
}));

/* ─────────────────────────────────────────────────────────────────────────────
   3.  INLINE FILTER ROW CELLS  (TableInlineFltr)
   ─────────────────────────────────────────────────────────────────────────── */

/**
 * TableInlineFltr
 * ───────────────
 * Cells in the sticky inline-filter row that sits just below the headers.
 * Contains text inputs, date pickers, and react-select dropdowns.
 *
 * GLASS CHANGE ✦
 *   HEAD (filter label row)
 *     • Text color changed to `#cbd5e1` (light slate) so labels are
 *       readable against the dark frosted-glass header panel.
 *     • Removed the light-theme text-shadow (looked odd on dark glass).
 *     • Border / padding unchanged to keep alignment with header cells.
 *
 *   BODY (filter input row)
 *     • No visual change needed – the input widgets inside the cell
 *       carry their own glass styles (see styleSelectFltr in customStyle.js).
 */
export const TableInlineFltr = styled(TableCell)(({ theme }) => ({
  /* ── HEAD (column label inside filter row) ──────────────────────────────── */
  [`&.${tableCellClasses.head}`]: {
    // Transparent so the SearchHead background (frosted glass) shows through
    background: "transparent",

    // Light text for dark glass context (was dark `#1e293b`)
    color: "#cbd5e1",
    fontSize: "12px",
    fontWeight: 600,
    letterSpacing: "0.4px",

    borderBottom: "none",
    padding: "0px",
    margin: "0px",

    // Subtle ambient glow to match the header cell text
    textShadow: "0 0 8px rgba(99, 102, 241, 0.20)",
  },

  /* ── BODY ───────────────────────────────────────────────────────────────── */
  [`&.${tableCellClasses.body}`]: {
    fontSize: "12px",
    padding: "0px 2px",
    height: "24px",
  },
}));

/* ─────────────────────────────────────────────────────────────────────────────
   4.  DRAGGABLE PAPER WRAPPER  (PaperComponent)
   ─────────────────────────────────────────────────────────────────────────── */

/**
 * PaperComponent
 * ──────────────
 * Wraps MUI <Dialog> Paper with react-draggable so dialogs can be repositioned.
 * This is a UTILITY component – no visual changes made.
 * The `nodeRef` pattern is required to avoid ReactDOM.findDOMNode deprecation warnings.
 */
export function PaperComponent(props) {
  // useRef avoids the deprecated ReactDOM.findDOMNode call inside Draggable
  const nodeRef = useRef(null);

  return (
    <Draggable
      nodeRef={nodeRef}
      handle="#draggable-dialog-title"
      cancel={'[class*="MuiDialogContent-root"]'}
      bounds="body"
    >
      <Paper ref={nodeRef} {...props} />
    </Draggable>
  );
}