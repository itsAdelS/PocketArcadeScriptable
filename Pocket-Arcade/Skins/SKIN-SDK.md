# Pocket Arcade controller skins — schema 1

A .paskin is UTF-8 JSON, not JavaScript. Import it in Pocket Arcade 2.6.0 or later via Menu → System / Saves → Controller skins → Import file, choose the file in the directly presented picker, preview it, then Apply. Files fallback opens the native picker after Done; Paste JSON is another option. If iOS does not recognize the extension, rename the file to .paskin.json. Export opens the native Files destination picker after Done. The original controller remains built in, and Restore original controller is always visible outside a custom controller.

## Make a skin
Open the public [Skin Studio](https://itsadels.github.io/PocketArcadeScriptable/) or download studio.html and open it in a browser (the editor is self-contained). Upload artwork or use the original mint template, name your skin, choose a unique ID, position all 11 regions, test them and export. mint-pocket.paskin is an original sample. The editor converts PNG/JPEG/WebP source artwork to embedded PNG or JPEG. Use original artwork or art you have permission to share.

## Format
Required fields: format ("pocket-arcade-skin"), schema (1), id (lowercase ASCII letters/numbers/hyphens, 1–64 chars, starts with a letter or number, "original" is reserved), name/author (1–48 chars each), version (1–24 chars), width/height (integer reference canvas, 100–2048 per side), image (data:image/png;base64,... or data:image/jpeg;base64,...), mapping ("classic" or "custom"). JSON including the art must be at most 2 MiB. Image dimensions: 64–2048 px per side, no more than 3 megapixels, aspect ratio matching reference coordinates within 2%. The reference width/height ratio must be between 0.65 and 2.5.

Use mapping "classic" with width 320, height 274, and omit buttons. This uses the exact pre-existing launcher control locations. For custom mapping, provide buttons as an object with exactly these 11 properties, each an array of [x,y,width,height] in reference pixels: up, down, left, right, a, b, l, r, start, select, menu. All must fit inside the canvas; each region must be at least 4% of the canvas width and height. Overlap exceeding 1% of the smaller region is rejected; the small tolerance preserves the original D-pad geometry. Imported skins are data only; SVG, remote images, scripts, external resources and HTML are not supported. Unknown fields are discarded.

Classic reference:
```json
{"up":[48,58,51,43],"down":[48,145,51,43],"left":[7,101,45,45],"right":[95,101,43,45],"a":[241,62,64,64],"b":[176,121,64,64],"l":[0,0,97,29],"r":[224,0,96,29],"start":[172,202,30,29],"select":[120,202,30,29],"menu":[8,203,29,35]}
```

Local skin storage is independent of cartridge saves; no automatic skin download or catalog in this candidate. Up to 24 custom skins. Duplicate IDs are rejected, so uninstall the older skin before importing a replacement. The original image cannot be removed. Controller layouts affect the launcher, not games' own touch controls or Bluetooth mappings. No data is sent to a server.

## Device-test checklist
- Open the candidate; verify original controller and boot animation, library, carousel and launch.
- Import mint-pocket.paskin via Import file. Preview, apply, press all 11 controls, reopen, confirm persistence.
- Export the file via the native Files picker, import it after removal, confirm duplicate rejection.
- Test a custom layout from Studio, including portrait and landscape; verify reset button restores the original.
- Verify Bluetooth navigation, seamless cartridge return, Pocket Station and game saves unchanged.
- If Files filters the extension, repeat with .paskin.json.
- Verify cancelling the picker returns to skin manager; invalid file does not apply.
