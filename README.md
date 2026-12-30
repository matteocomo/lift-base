# LiftBase

Archivio statico degli impianti a fune italiani, attivi e storici: 2314 impianti, 19 regioni, 317 località.

Sito in HTML, CSS e JavaScript puri: si apre con un doppio clic su `index.html`, senza server né build.

## Pagine

| File | Contenuto |
| --- | --- |
| `index.html` | ricerca con suggerimenti, filtri per tipo, stato, regione, provincia e decennio, viste a caselle, righe o tabella |
| `impianto.html?id=` | scheda dell'impianto, significato delle sigle, storia della località, impianti del comprensorio, posizione |
| `localita.html`, `comprensorio.html`, `costruttore.html` | elenchi completi; con `?nome=` gli impianti di quella voce |
| `statistiche.html` | conteggi per stato, categoria, regione e decennio, primati, elenco delle sigle |
| `mappa.html` | mappa Leaflet degli impianti geolocalizzati |

## Dati

`data/ITALIA.xlsx` → `scripts/converti.py` → `js/dati.js` (serve `openpyxl`).

Coordinate: `python scripts/coordinate.py` propone gli abbinamenti con OpenStreetMap in `data/coordinate_proposte.csv` da controllare a mano; poi `python scripts/importa_coordinate.py` scrive `js/coordinate.js`.

Regole del progetto, struttura dei file e stato delle fasi: [LIFTBASE.md](LIFTBASE.md).

## Pubblicazione

Il sito è statico e senza build: su GitHub Pages basta pubblicare la radice del repository.
