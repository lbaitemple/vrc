# V6.12 — Scroll-safe, resizable floating diagram update

## Install on the existing VRCL GitHub Pages site

1. Unzip the website-only update and copy its files to the same repository root (the directory containing index.html), replacing matching files from V6.11. Commit and push.
2. Wait for GitHub Pages to publish. Hard-refresh (Mac: Cmd+Shift+R; Windows: Ctrl+Shift+R).
3. Open Robot Programming Studio, scroll past the program workspace until the footer is visible with the floating panel still present. Try Enlarge and Reset size, and drag the left edge of the panel.
4. The other interactive pages use the same scroll-safe live preview.

**No Apps Script or Google Sheet changes.** This patch does not include portal-config.js, so your working login URL stays intact. Existing Lab 0 (scara-kinematics) checkpoints, submissions and grades are unchanged. If installing the full archive instead, preserve your configured portal-config.js.

## Behavior and controls

- The automatic preview stays visible once opened while its model remains available, even when scrolling past the interactive sections to the very bottom. This eliminates the previous feedback loop where closing the panel changed the page height and caused the panel to reopen.
- Desktop: use Enlarge to increase the right-side width, Reset size for the standard width, or drag the handle on the left edge for a custom width. The handle can also be focused and resized with Left/Right arrows; Home/End select the minimum/maximum, and double-click resets the standard width.
- On smaller screens and in the conceptual layout, Enlarge increases the bottom preview area. The page has enough bottom space for the last links and footer to scroll above the dock. The Read aloud bar remains at the top.
- Minimize collapses the preview; Expand restores it. Original returns to the full diagram. The button near the original diagram can explicitly show or hide the floating preview.
- The model continues running and the live diagram remains synchronized; this is a read-only mirror, not an additional model.

All five interactive workspaces share these controls: Lab 0 (SCARA top and side views), Fundamentals (coordinate views), Robot Programming Studio (3D), MuJoCo (physics scene), and Conceptual Cell Designer (2D).

## Tests

Run npm test to verify the lab, grading, portal, audio and floating-preview regression tests. Floating-preview tests cover the stable open-state decision, viewport-relative width bounds, and page integration. Headless Chromium verification includes scrolling to the footer with the preview active, size/reset and drag/keyboard resize, and responsive bottom docks. No deployment or account changes are required.
