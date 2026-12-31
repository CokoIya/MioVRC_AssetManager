// SPDX-License-Identifier: GPL-3.0-only OR PolyForm-Noncommercial-1.0.0
// Copyright (c) 2026 天川澪 (Coko_Iya). Part of MioVRCA: https://github.com/CokoIya/MioVRC_AssetManager (terms in LICENSE.md)
"use strict";

// The library and Booth share a DOM panel, but keep separate preferred widths.
// On a smaller display only the rendered width changes. The drawer uses its own CSS.
const setFilterSide = (() => {
  const side = document.getElementById("side"), grip = document.getElementById("sideResize");
  const widths = {};
  for (const view of ["lib", "shop"]) {
    try {
      const n = Number(localStorage.getItem("vrclib.side." + view));
      if (Number.isFinite(n) && n > 0) widths[view] = n;
    } catch (_) {}
  }
  let view = "", drag = null, min, max, initial, width;

  function draw(preferred) {
    width = Math.max(min, Math.min(max, Math.round(preferred ?? initial)));
    side.style.width = width + "px";
    grip.setAttribute("aria-valuenow", width);
  }
  function save(reset = false) {
    const key = "vrclib.side." + view;
    widths[view] = reset ? undefined : width;
    try {
      if (reset) localStorage.removeItem(key);
      else localStorage.setItem(key, String(width));
    } catch (_) {}
    placePane();
  }
  function finish(commit) {
    if (!drag) return;
    const { id, start } = drag;
    drag = null;
    grip.classList.remove("moving");
    document.body.classList.remove("resizingSide");
    if (grip.hasPointerCapture(id)) grip.releasePointerCapture(id);
    if (commit && width !== start) save();
    else draw(start);
  }
  function reset() { draw(initial); save(true); }

  grip.addEventListener("pointerdown", e => {
    if (!view || drag || e.button !== 0 || !e.isPrimary) return;
    grip.setPointerCapture(e.pointerId);
    grip.focus({ preventScroll: true });
    drag = { id: e.pointerId, x: e.clientX, start: width };
    grip.classList.add("moving");
    document.body.classList.add("resizingSide");
  });
  grip.addEventListener("pointermove", e => {
    if (drag?.id === e.pointerId) draw(drag.start + e.clientX - drag.x);
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
    grip.addEventListener(event, e => {
      if (drag?.id === e.pointerId) finish(event === "pointerup");
    });
  }
  window.addEventListener("blur", () => finish(false));
  grip.addEventListener("dblclick", reset);
  grip.addEventListener("keydown", e => {
    if (!view || e.altKey || e.metaKey || e.ctrlKey) return;
    const step = e.shiftKey ? 32 : 8;
    const targets = { ArrowLeft: width - step, ArrowRight: width + step, Home: min, End: max };
    if (drag && e.key === "Escape") finish(false);
    else if (!drag && e.key === "Enter") reset();
    else if (!drag && Object.hasOwn(targets, e.key)) { draw(targets[e.key]); save(); }
    else return;
    e.preventDefault();
    e.stopPropagation();
  });

  function layout(next, resize = false) {
    const active = !NARROW.matches && (next === "lib" || next === "shop") ? next : "";
    if (view === active && !resize) return;
    finish(false);
    view = active;
    grip.hidden = !view;
    side.style.removeProperty("width");
    if (!view) return;
    initial = side.offsetWidth;
    const room = side.parentElement.clientWidth - document.getElementById("rail").offsetWidth;
    min = view === "shop" ? 208 : 180;
    max = Math.max(min, Math.min(560, Math.floor(room * .46), room - 520));
    grip.setAttribute("aria-valuemin", min);
    grip.setAttribute("aria-valuemax", max);
    draw(widths[view]);
  }
  window.addEventListener("resize", () => layout(S.view, true));
  return layout;
})();
