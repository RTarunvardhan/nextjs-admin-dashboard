/**
 * FILE: useColumnResize.js  (v2)
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * FIXES IN v2
 * ───────────
 *  ① NO MORE HOVER BLINK / SLOW DRAG
 *     Root cause in v1: setColumnWidths() was called on every mousemove
 *     → React re-rendered → <th> was re-mounted → CSS :hover was reset →
 *     handle flickered. Fix: during drag we write widths DIRECTLY to the
 *     DOM (th.style + col.style) via refs. React state is only updated
 *     ONCE on mouseup. Zero re-renders during drag = instant, flicker-free.
 *
 *  ② NEW WIDTH FORMULA (per spec)
 *     DEFAULT = (label.length + 5) × PX_PER_CHAR
 *     MAX     = 5 × DEFAULT   (per-column, so each column has its own cap)
 *     MIN     = GLOBAL_MIN    (fixed floor – prevents unusably tiny columns)
 *
 * EXPORTED API
 * ────────────
 *   columnWidths      { [colId]: number }       live widths (use for initial <th>/<col> style)
 *   colGroupRef       React.RefObject            attach to <colgroup>
 *   thRefs            { [colId]: {current:el} }  attach ref={thRefs[col.id]} to each <th>
 *   startResize       (e, colId) => void         onMouseDown of drag handle
 *   resetColumnWidth  (colId)   => void          onDoubleClick of drag handle
 *   resetAllWidths    ()        => void          reset all cols to defaults
 *   expandAll         ()        => void          expand all cols to 5× default
 *   collapseAll       ()        => void          same as resetAllWidths
 *   defaultWidths     { [colId]: number }        read-only defaults
 *   maxWidths         { [colId]: number }        read-only per-col maximums
 */

import { useState, useEffect, useRef, useCallback } from "react";

/* ─────────────────────────────────────────────────────────────────────────────
   CONSTANTS
   ─────────────────────────────────────────────────────────────────────────── */

/** Pixels per character for label-length → pixel conversion. */
const PX_PER_CHAR = 7;

/** Absolute minimum width – no column ever goes below this. */
const GLOBAL_MIN = 40;

/** How many times the default width the column can expand to. */
const MAX_MULTIPLIER = 5;

/* ─────────────────────────────────────────────────────────────────────────────
   HELPERS
   ─────────────────────────────────────────────────────────────────────────── */

/**
 * calcDefault – DEFAULT = (label.length + 5) × PX_PER_CHAR, min GLOBAL_MIN.
 */
function calcDefault(colDef) {
  if (colDef.width && typeof colDef.width === "number")
    return Math.max(GLOBAL_MIN, colDef.width);
  const len = (colDef.label || colDef.id || "").length;
  return Math.max(GLOBAL_MIN, (len + 10) * PX_PER_CHAR);
}

/** calcMax – MAX = 5 × DEFAULT. */
function calcMax(defaultW) {
  return defaultW * MAX_MULTIPLIER;
}

/**
 * applyWidthToDOM
 * ───────────────
 * Writes new width directly to the live <th> and its matching <col>.
 * No React state touched → zero re-renders → no hover blink.
 */
function applyWidthToDOM(thRefsMap, colGroupRef, colId, colIndex, width) {
  const px = `${width}px`;

  const th = thRefsMap[colId]?.current;
  if (th) {
    th.style.width    = px;
    th.style.minWidth = px;
    th.style.maxWidth = px;
    // Live badge update inside the header cell (optional – see integration guide)
    const badge = th.querySelector("[data-width-badge]");
    if (badge) badge.textContent = `${width}px`;
  }

  const cg = colGroupRef.current;
  if (cg) {
    const col = cg.children[colIndex];
    if (col) {
      col.style.width    = px;
      col.style.minWidth = px;
    }
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   HOOK
   ─────────────────────────────────────────────────────────────────────────── */

/**
 * useColumnResize
 *
 * @param {object[]} headColumns     full column definition array
 * @param {string[]} visibleColumns  ManageHeaderData (active col ids in render order)
 * @param {boolean}  hasCheckbox     true if a checkbox col occupies colgroup[0]
 */
export function useColumnResize(headColumns, visibleColumns, hasCheckbox = true) {

  const [columnWidths, setColumnWidths] = useState({});

  const defaultWidthsRef = useRef({});
  const maxWidthsRef     = useRef({});
  const dragRef          = useRef(null);       // active drag state
  const thRefs           = useRef({});         // { [colId]: { current: HTMLElement } }
  const colGroupRef      = useRef(null);

  /* ── Recalculate defaults when column list changes ─────────────────────── */
  useEffect(() => {
    if (!headColumns || headColumns.length === 0) return;

    const newDefaults = {};
    const newMaxes    = {};

    headColumns.forEach((col) => {
      if (!visibleColumns.includes(col.id)) return;
      const def = calcDefault(col);
      newDefaults[col.id] = def;
      newMaxes[col.id]    = calcMax(def);
      // Ensure a ref object exists for this column's <th>
      if (!thRefs.current[col.id]) thRefs.current[col.id] = { current: null };
    });

    defaultWidthsRef.current = newDefaults;
    maxWidthsRef.current     = newMaxes;

    // Seed state only for columns that don't yet have a user-set width
    setColumnWidths((prev) => {
      const next = { ...prev };
      Object.entries(newDefaults).forEach(([id, w]) => {
        if (next[id] === undefined) next[id] = w;
      });
      return next;
    });
  }, [headColumns, visibleColumns]);

  /* ── Map colId → <col> index inside <colgroup> ─────────────────────────── */
  const getColIndex = useCallback(
    (colId) => {
      const renderCols = visibleColumns.filter((id) => id !== "SR_NO");
      const idx = renderCols.indexOf(colId);
      return hasCheckbox ? idx + 1 : idx;
    },
    [visibleColumns, hasCheckbox]
  );

  /* ── DRAG: mousemove writes to DOM only (no setState) ──────────────────── */
  const onMouseMove = useCallback((e) => {
    const drag = dragRef.current;
    if (!drag) return;
    const delta = e.clientX - drag.startX;
    const newW  = Math.max(GLOBAL_MIN, Math.min(drag.maxWidth, drag.startWidth + delta));
    applyWidthToDOM(thRefs.current, colGroupRef, drag.colId, drag.colIndex, newW);
    drag.currentWidth = newW;          // track for the single commit on mouseup
  }, []);

  /* ── DRAG END: single setState to commit final width ───────────────────── */
  const onMouseUp = useCallback(() => {
    const drag = dragRef.current;
    if (drag?.currentWidth !== undefined) {
      setColumnWidths((prev) => ({ ...prev, [drag.colId]: drag.currentWidth }));
    }
    dragRef.current = null;
    document.body.style.cursor     = "";
    document.body.style.userSelect  = "";
    document.removeEventListener("mousemove", onMouseMove);
    document.removeEventListener("mouseup",   onMouseUp);
  }, [onMouseMove]);

  /* ── startResize – attach to drag handle's onMouseDown ─────────────────── */
  const startResize = useCallback(
    (e, colId) => {
      e.preventDefault();
      e.stopPropagation();
      const startWidth = columnWidths[colId] ?? defaultWidthsRef.current[colId] ?? 80;
      const maxWidth   = maxWidthsRef.current[colId] ?? calcMax(startWidth);
      dragRef.current  = {
        colId,
        colIndex:     getColIndex(colId),
        startX:       e.clientX,
        startWidth,
        maxWidth,
        currentWidth: startWidth,
      };
      document.body.style.cursor     = "col-resize";
      document.body.style.userSelect  = "none";
      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup",   onMouseUp);
    },
    [columnWidths, getColIndex, onMouseMove, onMouseUp]
  );

  /* ── resetColumnWidth – snap one column back to its default ─────────────── */
  const resetColumnWidth = useCallback(
    (colId) => {
      const def = defaultWidthsRef.current[colId];
      if (def === undefined) return;
      applyWidthToDOM(thRefs.current, colGroupRef, colId, getColIndex(colId), def);
      setColumnWidths((prev) => ({ ...prev, [colId]: def }));
    },
    [getColIndex]
  );

  /* ── resetAllWidths – reset every column to its default ─────────────────── */
  const resetAllWidths = useCallback(() => {
    const defs = defaultWidthsRef.current;
    visibleColumns.forEach((id) => {
      if (id === "SR_NO" || defs[id] === undefined) return;
      applyWidthToDOM(thRefs.current, colGroupRef, id, getColIndex(id), defs[id]);
    });
    setColumnWidths({ ...defs });
  }, [visibleColumns, getColIndex]);

  /* ── expandAll – every column → 5× its default ─────────────────────────── */
  const expandAll = useCallback(() => {
    const maxes = maxWidthsRef.current;
    const next  = {};
    visibleColumns.forEach((id) => {
      if (id === "SR_NO" || maxes[id] === undefined) return;
      next[id] = maxes[id];
      applyWidthToDOM(thRefs.current, colGroupRef, id, getColIndex(id), maxes[id]);
    });
    setColumnWidths((prev) => ({ ...prev, ...next }));
  }, [visibleColumns, getColIndex]);

  const collapseAll = resetAllWidths;

  return {
    columnWidths,
    colGroupRef,
    thRefs: thRefs.current,
    startResize,
    resetColumnWidth,
    resetAllWidths,
    expandAll,
    collapseAll,
    defaultWidths: defaultWidthsRef.current,
    maxWidths:     maxWidthsRef.current,
    GLOBAL_MIN,
    MAX_MULTIPLIER,
  };
}