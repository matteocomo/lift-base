LiftBase

Sito statico per trovare in pochi secondi le informazioni sugli impianti a fune italiani, attivi e storici.

Regole
HTML, CSS e JavaScript puri. Niente framework o backend: si apre con un doppio clic.
index.html è il riferimento grafico: non cambiare colori, font, card e layout. Le nuove pagine usano lo stesso stile.
Testi brevi e concreti, in italiano. Niente slogan, note tecniche sullo sviluppo o funzioni annunciate.
Non inventare dati. I campi vuoti si nascondono o mostrano "non disponibile".
Una fase alla volta: prima il piano, poi il codice, poi controllo della console.
Per ora niente cantieri, comunità, moduli di inserimento o account.

Dati
data/ITALIA.xlsx → scripts/converti.py → js/dati.js (const IMPIANTI). Un foglio per categoria. Colonne: LUOGO, PR, TIPOLOGIA, NOME, COSTRUTTORE, COSTRUZIONE, DISMISSIONE, STATO, Resort, Comprensorio, Zona, Note. Segnalare i refusi senza modificare l'Excel. La regione si ricava dalla provincia. Colonne facoltative future: ID, Sostituito da, Lat, Lon, Lunghezza, Dislivello, Portata, Posti, Fonte.

Fonti e pulizia
js/dati.js: 2314 impianti, campi cat, luogo, pr, reg, tipo, nome, costr, da, a, stato, gruppo, resort, comp, zona, note, id.
gruppo: In servizio 1195, Sostituito 772, Demolito 239, Dismesso 108.
Le colonne facoltative vengono lette se presenti nel foglio (Lat/Lon in js/coordinate.js, non in dati.js).
Refusi aperti nell'Excel (segnalati da converti.py, non corretti): 18 stati, cioè "Sostituia con 4-CLD/B" (10), "Sostitito con 10-MGD" (2), "Sostitutia con 35-TGD", "Sostitutia con 20-ATW", "Sostitita con 2-MGF", "Sostitutito con 6-CLD", "Demolta nel 2008", "Demolta nel 2016".
"Convertita in SL" viene contata come Sostituito.

File
index.html           home: ricerca con suggerimenti, filtri tipo/stato/regione/provincia/anni con tendine personalizzate, viste caselle/righe/tabella (60 alla volta, ?vista=)
impianto.html?id=    scheda, spiegazione delle sigle al tocco, storia della località, impianti del comprensorio, mappa
localita.html        elenco località; ?nome= mostra gli impianti della località
comprensorio.html    elenco comprensori; ?nome= mostra gli impianti del comprensorio
costruttore.html     elenco costruttori; ?nome= mostra gli impianti del costruttore
statistiche.html     conteggi per stato, categoria, regione, decennio; primati; elenco delle sigle
mappa.html           Leaflet, marker da js/coordinate.js
css/stile.css        stili comuni (il resto è Tailwind via CDN, come in index.html)
js/dati.js           generato da scripts/converti.py
js/coordinate.js     generato da scripts/importa_coordinate.py
js/comune.js         testata, piede, sigle, card, righe e pagine elenco condivise
scripts/converti.py            Excel → js/dati.js
scripts/coordinate.py          proposte di abbinamento da OpenStreetMap → data/coordinate_proposte.csv
scripts/importa_coordinate.py  CSV controllato a mano → js/coordinate.js

Come si rigenera
python scripts/converti.py              (serve: pip install openpyxl)
python scripts/coordinate.py            (scarica da Overpass, cache in data/osm_aerialway.json)
python scripts/importa_coordinate.py    (dopo aver controllato il CSV: cancellare le righe sbagliate o correggere lat/lon)

Stato
Fatto: home con dati veri, ricerca con suggerimenti, filtri (tipo, stato, regione, provincia, anni), scheda impianto con storia della località e impianti del comprensorio, pagine località/comprensorio/costruttore, spiegazione delle sigle, statistiche e primati, mappa Leaflet.
Da fare: controllo a mano di data/coordinate_proposte.csv (1461 proposte, 1210 ad alta confidenza); finché js/coordinate.js resta vuoto mappa.html e la scheda non mostrano la posizione.
