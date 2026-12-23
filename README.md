# Quizkamp

En quizhjemmeside på dansk i Kahoot-stil. Vælg et emne, og spil alene eller 2-4 hold på skift ved samme skærm.

## Kør siden

Åbn `index.html` i en browser. Der skal ikke installeres noget, og der er ingen server.

Siden kan også lægges online som den er, fx med GitHub Pages (Settings → Pages → Deploy from a branch).

## Sådan spilles der

- Svar med musen, fingeren eller tasterne 1-4.
- Et rigtigt svar giver 500-1000 point efter hvor hurtigt der svares, plus 100 point for hvert rigtigt svar i træk (højst 500).
- Uden tidsgrænse giver et rigtigt svar 1000 point plus bonus.
- Med flere hold får alle hold lige mange spørgsmål.

## Emner

| Emne | Fil |
|---|---|
| Nordisk mytologi | `emner/nordisk-mytologi.js` |

Tilføj et nyt emne:

1. Kopiér `emner/nordisk-mytologi.js` til fx `emner/rummet.js`.
2. Ret `id`, `titel`, `beskrivelse` og spørgsmålene. Det **første** svar er det rigtige (rækkefølgen blandes i spillet).
3. Tilføj `<script src="emner/rummet.js"></script>` i `index.html` før `js/app.js`.
