# Testing and development status

## Checks performed
- `node --check` on both JavaScript files.
- Headless Chromium via Playwright: all 9 animation pages, all 15 modes, 16 sample timeline positions per mode; reset, next event, and brief play/pause. The test passed without JavaScript exceptions or non-finite SVG coordinates.
- Visual spot-check of module 9 at intermediate and fully folded states; the final state is a rounded, open RNA loop with a naturally rotated poly(A) tail. A small intermediate geometry refinement was made afterward and smoke-tested.
- The environment blocked direct file and localhost navigation; the successful test embedded the exact page assets into browser HTML instead. Actual hosted navigation and link deployment still require testing.

## Run the test yourself

```bash
python3 -m pip install playwright
python3 -m playwright install chromium
# In terminal 1, from repository root:
python3 -m http.server 8000
# In terminal 2:
python3 tests/smoke.py
```

Optional: set `CHROMIUM_PATH` to a local Chromium executable, or use `INLINE_TEST=1` to test with embedded assets. Set `SCREENSHOT_DIR` to an existing directory to export four folding frames.

## Remaining work before public release
- This is a reconstructed port, not the exact original animation code. Compare each module with the original conversation.
- Review all frames for biological timing, RNA continuity, cleavage boundaries, lariat geometry and label placement. The smoke test is not a biological validation.
- Numerically verify that module 9 does not self-intersect throughout folding/unfolding, that pairing highlights align, and that the tail does not overlap other features. The curve is schematic and not constrained to a constant contour length.
- Verify mobile and touch interaction, drag behavior, keyboard operation, and Safari/Firefox rendering.
- Verify GitHub Pages links and issue reporting after publishing. Select an open-source license if desired.
