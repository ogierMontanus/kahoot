# Quizkamp

En quizhjemmeside på dansk i Kahoot-stil. Vælg et eller flere emner, og spil alene eller 2-4 hold på skift ved samme skærm.

## Kør siden

Åbn `index.html` i en browser. Der skal ikke installeres noget, og der er ingen server.

Siden kan også lægges online som den er, fx med GitHub Pages (Settings → Pages → Deploy from a branch).

## Sådan spilles der

- Svar med musen, fingeren eller tasterne 1-4.
- Et rigtigt svar giver 500 point plus op til 1000 i fartbonus, plus 100 point for hvert rigtigt svar i træk (højst 500).
- Uden tidsgrænse aftager fartbonussen over 20 sekunder.
- Siden husker (i browserens lokale lager), hvilke spørgsmål der er stillet, og springer dem over, indtil de valgte emner ikke har flere nye. Knappen »Glem stillede spørgsmål« nulstiller.
- Vælges flere emner, trækkes der så vidt muligt lige mange spørgsmål fra hvert.
- Med flere hold får alle hold lige mange spørgsmål.

## Emner

| Emne | Fil |
|---|---|
| Nordisk mytologi | `emner/nordisk-mytologi.js` |
| Fodboldfakta | `emner/fodbold.js` |
| The Hunger Games | `emner/hunger-games.js` |
| H.C. Andersen | `emner/hc-andersen.js` |
| Musikbegreber | `emner/musik.js` |
| Mad | `emner/mad.js` |
| Sport | `emner/sport.js` |
| Julekalendere 2020-2026 | `emner/julekalender.js` |
| Bilmærker | `emner/bilmaerker.js` |

Tilføj et nyt emne:

1. Kopiér `emner/nordisk-mytologi.js` til fx `emner/rummet.js`.
2. Ret `id`, `titel`, `beskrivelse` og spørgsmålene. Det **første** svar er det rigtige (rækkefølgen blandes i spillet).
3. Tilføj `<script src="emner/rummet.js"></script>` i `index.html` før `js/app.js`.
