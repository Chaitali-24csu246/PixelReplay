<img width="2940" height="1468" alt="pixelreplay image" src="https://github.com/user-attachments/assets/24fa16c4-0f9b-4f5a-846d-3c3d31109d36" />
# PixelReplay

A pastel arcade pixel studio for Script Wars 2026 · Task 02. Draw on a 16×16 DOM grid while Mochi the hamster runs alongside your brush. Scrub through each stroke, loop a replay, or export the result.

![Mochi replay exported directly by PixelReplay, 36 strokes at 2× speed](mochi.gif)

The GIF above is the actual replay export, starting with a blank frame. Open **Gallery → Mochi** and press **Space** to reproduce it. It shows the artwork rather than the surrounding editor.

## Run and explore

Open index.html in a modern browser. No build, package manager, CDN, external font or runtime dependency is required. For reliable storage across reloads, serve the folder on localhost or HTTPS. A local file can have browser-specific storage restrictions.

1. Pick a swatch, use the colour input or type a six-digit hex value. Tap a cell, drag a path or hold the right mouse button to erase. Pencil, line, box and eraser use the selected brush size and mirror setting. Fill uses four-way connectivity. Pick samples an existing colour.
2. Draw two strokes. Undo the second, then paint a different stroke. Redo should be unavailable. Clear the board and undo to recover it.
3. Play the replay, change speed, scrub backwards and step forward. Done exits playback. Loop repeats from blank. The expand button enters focus view and requests fullscreen where available.
4. Name a sketch at the top. Gallery → Save copy stores a separate snapshot. Export → Project JSON keeps both branches in a portable file. Import it from Gallery.
5. Tap the hamster for tips. Settings offers four hamster colours, accessories, a precision crosshair, reduced animation, twilight colours and opt-in synthesized sound and music.

## Shortcuts

| Key | Action |
| --- | --- |
| B / E / G / I | Pencil / eraser / bucket / eyedropper |
| L / R | Line / rectangle outline |
| M / H | Cycle mirror axes / toggle grid |
| Ctrl or Cmd + Z | Undo |
| Ctrl or Cmd + Y, Ctrl or Cmd + Shift + Z | Redo |
| Space | Play, pause or resume |
| Left / Right during replay | Previous / next stroke |
| Esc | Return to editing or close a dialog |
| Ctrl or Cmd + S | Export PNG at the selected resolution |
| ? | Studio settings and shortcut reference |

## Question 1 — What exactly does a five-cell stroke store?

In app.js, pixelList() creates 256 child divs with data-index values from 0 to 255. The board is a CSS Grid with 16 columns. Pointer handlers are attached to #grid. hit() converts client coordinates to a linear index using the grid bounds, even while the grid holds pointer capture.

grid.onpointerdown creates active.changes as a Map. moveStroke() connects successive positions with lineBetween() to avoid gaps when the pointer moves quickly. expand() applies the brush footprint and mirror settings. drawPoints() calls changeCell() in engine.js.

For a one-pixel pencil stroke over blank cells 0–4 using the default ink, release() passes the map to recordAction(). The single new element of doc.undoStack is:

~~~json
[
  {"i":0,"before":"","after":"#493254"},
  {"i":1,"before":"","after":"#493254"},
  {"i":2,"before":"","after":"#493254"},
  {"i":3,"before":"","after":"#493254"},
  {"i":4,"before":"","after":"#493254"}
]
~~~

An empty string means transparent. Each record carries its own previous colour, so an existing pink pixel would have its pink hex value in before. changeCell() first checks stroke.has(i). Passing over index 2 again leaves the first record intact. Already matching cells are skipped. A no-op adds no history and does not discard redo.

The grid captures the pointer. Pointer up, pointer cancellation, lost capture and window blur all use release(). It finalizes the visible work and clears active, so a second release event cannot commit a duplicate action. Leaving the grid breaks the interpolation path. Line and box previews are temporary CSS highlights until release.

travel(doc, true) pops one action, applies its before values and pushes it to redoStack. Redo reverses that transfer with after values. Every real new edit calls recordAction(), which clears redoStack. Fill and Clear are each one reversible action.

## Question 2 — Where does replay come from? What if speed or Clear changes?

startReplay() takes a shallow snapshot of the current branch with doc.undoStack.slice(). Committed actions remain unchanged. There is no independent chronological log that might accidentally include abandoned edits. A separate play.board starts with 256 transparent cells. Editing always uses doc.board.

tick(time) uses requestAnimationFrame timestamps. Each frame adds the elapsed milliseconds, capped at 120 ms, multiplied by the current speed selector value. Every 240 accumulated milliseconds, apply() replays the next action in insertion order. At 1× this takes 240 ms per stroke, at 2× 120 ms, and at 4× 60 ms. Half speed and 8× are also available. Changing speed updates the multiplier on the next frame without restarting or scheduling another timer.

update() disables editing controls during playback, including while paused. The Clear handler also checks active and play before touching the document. Pointer and keyboard edit paths have corresponding guards. Pausing or scrubbing calls seek(), which cancels the queued animation frame and walks the snapshot forward or backward. stopReplay() cancels playback and restores the original board. Refreshing during replay restores the saved drawing, never a partial preview.

## Files and storage

- index.html and style.css provide the controls, responsive console and CSS grid. sky.png is an original AI-generated background bundled locally.
- engine.js contains the history and grid algorithms, starter sprites and a standalone GIF89a encoder. app.js controls the DOM, input, audio, storage and playback.
- The localStorage keys are pixelReplay.1, pixelReplay.1.shelf and pixelReplay.1.prefs. JSON projects contain version, name, board, undoStack and redoStack. validate() reconstructs the board from history and checks the redo path before import.
- If storage is full or unavailable, use Export → Project JSON before leaving. Storage belongs to the current browser and origin.
- The editor and preview use DOM cells. PNG export alone creates a detached Canvas to write sharp, transparent 16, 256, 512 or 1024 px images. The GIF uses 128×128 frames, a cream backing and up to 256 colours. Long or unusually dense projects may exceed the GIF size guard. JSON preserves the complete project.

## Verification and publication

Engine tests checked all 65,536 endpoint combinations, connected fills, all eight starter histories, repeated visits, redo branching, JSON round trips and invalid-state rejection. A simulated DOM test exercised release outside the board, pointer cancellation, replay controls, Clear during playback, scrubbing and loop restart. The decoded final GIF frame matched the original 256 pixels. These checks do not replace browser testing.

For GitHub Pages, extract the entire folder into the root of a public repository. Select Settings → Pages → Deploy from a branch → main → / (root). Check the deployed page on desktop and touch devices. Capture the editor during replay and include the recording or screenshot here before submitting.

## Challenge checklist

- [x] 16×16 DOM grid with parent-level pointer handling.
- [x] Click and drag, pointer capture and outside release handling.
- [x] Palette, custom colour picker and eraser.
- [x] Undo and redo buttons with Ctrl+Z / Ctrl+Y and Mac shortcuts.
- [x] Clear redo history on a new edit.
- [x] Chronological replay from a blank board.
- [x] Five replay speeds and edit lock throughout playback.
- [x] Save artwork and history to localStorage with undoable Clear.
- [x] Both optional tools, flood fill and PNG export.
- [ ] Confirm zero console errors in the deployed browser and test touch rotation.
- [ ] History and replay documentation plus an exported GIF are included. Add an editor screenshot or screen recording and verify the published site.
