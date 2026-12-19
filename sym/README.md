# Khuluma symbol pictures

- `fl/` — Microsoft Fluent Emoji, Flat style (https://github.com/microsoft/fluentui-emoji), MIT licence (`fl/LICENSE.txt`). Default set.
- `hc/` — Fluent Emoji High Contrast (MIT): single-colour drawings used in CVI mode, painted in the child's highlight colour with a CSS mask.
- `tw/` — Twemoji (https://github.com/jdecked/twemoji), CC BY 4.0 (`tw/LICENSE.txt`). Optional set, and the fallback for the few pictures Fluent doesn't draw.

File names are the emoji code points without FE0F, joined by `-` (e.g. `1f415.svg`). `~1` … `~5` are the skin tones light → dark.
Only pictures used in Khuluma's vocabulary are included; `src/symbols.js` lists them. Regenerate both with `tools/symbols.py` after adding vocabulary.
