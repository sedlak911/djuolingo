---
name: vydani
description: Vydání nové verze DJUOLINGO: testy, číslo verze, ZIP a commit. Použij, když se má zabalit nebo poslat nová verze.
---

1. Zvedni číslo v `web/js/version.js` a uprav `ROADMAP.md`, případně `docs/feedback.md`.
2. Pusť všechny testy (`node tools/test/run.mjs`), po částech a nejvýš asi 6 oken Chromu naráz. Pak lekce, kterých se změna týká. Opravit, co neprojde.
3. Prohlédni snímky změněných stránek v 1920×945 i v menším okně, česky i anglicky.
4. `python tools/zip.py` (ZIP uloží do `google-drive-exports/`), rozbal ZIP vedle a porovnej s `web/`. V balíčku nesmí být nic osobního ani soubory z `docs/`.
5. Commit na pracovní větev. Pushovat a mergovat jen na pokyn.
6. Nahraj ZIP na Drive: `rclone copyto google-drive-exports/DJUOLINGO-vX.Y.zip gdrive:DJUOLINGO/DJUOLINGO-vX.Y.zip`. Složka je soukromá, odkaz dělej jen na pokyn.
7. Pošli `DJUOLINGO-vX.Y.zip` a krátce napiš, co je nového a co nebylo ověřené na skutečném pultu.
