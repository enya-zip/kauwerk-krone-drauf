# Kauwerk brand and sound update

Official source: https://www.kauwerk.ch/ (verified 2026-10-31).

- Original mint logo and original brandmark retained without redrawing.
- Mint #64ebc8, petrol #0a465a, white; Brockmann regular and bold.
- Brandmark included on cover, menu, HUD, dialogs, result and app icon.
- Original instrumental: 106 BPM old-school hip-hop / punk-funk, dry breakbeat, bass, guitar and scratch accents. Higgsfield Sonilo job a09179d3-11ce-4cab-82c1-4e22bd5b3dc6. No third-party song samples.
- Encoded MP3 160 kbps, 44.1 kHz stereo; normalized to approximately -19 LUFS with true peak below -4 dBTP before 70% playback gain. Short boundary fades avoid clicks.
- Music begins after interaction; pause/mute/background suspend playback and resume keeps position.

Validation: Playwright Chromium at 320×568, 390×844, 430×932 and 1365×900; screenshots reviewed. Verified no autoplay, loading and playback after interaction, both mute controls, pause/resume retaining position, gameplay drop, official brand colours/assets and controls within viewport. No JavaScript runtime errors. Existing deterministic game tests and logic contract passed. Local Bun build unavailable; platform build is the release gate.
