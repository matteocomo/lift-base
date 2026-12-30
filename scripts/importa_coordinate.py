"""Coordinate controllate a mano -> js/coordinate.js

Uso: python scripts/importa_coordinate.py [data/coordinate_proposte.csv]
Legge il CSV (separatore ;) prodotto da scripts/coordinate.py, tenendo solo le righe
con lat e lon validi (le altre vanno cancellate o corrette a mano nel file).
"""
import csv, json, os, sys

RADICE = os.path.dirname(os.path.abspath(__file__))
CSV = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RADICE, "..", "data", "coordinate_proposte.csv")
USCITA = os.path.join(RADICE, "..", "js", "coordinate.js")
DATI = os.path.join(RADICE, "..", "js", "dati.js")

# riquadro geografico dell'Italia
LAT_MIN, LAT_MAX, LON_MIN, LON_MAX = 35.0, 48.0, 6.0, 19.0


def coordinate_valide(lat, lon):
    try:
        lat, lon = float(str(lat).replace(",", ".")), float(str(lon).replace(",", "."))
    except (TypeError, ValueError):
        return None
    if not (LAT_MIN <= lat <= LAT_MAX and LON_MIN <= lon <= LON_MAX):
        return None
    return round(lat, 6), round(lon, 6)


def main():
    with open(DATI, encoding="utf-8") as f:
        testo = f.read()
    impianti = json.loads(testo[testo.index("["):testo.rindex("]") + 1])
    per_id = {i["id"]: i for i in impianti}

    coordinate, scartate, doppie = {}, 0, 0
    with open(CSV, encoding="utf-8", newline="") as f:
        for riga in csv.DictReader(f, delimiter=";"):
            id_impianto = (riga.get("id") or "").strip()
            if not id_impianto:
                continue
            if id_impianto not in per_id:
                print("Codice sconosciuto:", id_impianto, riga.get("nome"))
                scartate += 1
                continue
            coord = coordinate_valide(riga.get("lat"), riga.get("lon"))
            if not coord:
                scartate += 1
                continue
            if id_impianto in coordinate:
                doppie += 1
                continue
            coordinate[id_impianto] = [coord[0], coord[1]]

    with open(USCITA, "w", encoding="utf-8") as f:
        f.write("/* Coordinate verificate a mano: id impianto -> [lat, lon].\n")
        f.write("   File generato da scripts/importa_coordinate.py, non si modifica a mano. */\n")
        f.write("const COORDINATE = " + json.dumps(coordinate, ensure_ascii=False, separators=(",", ":")) + ";\n")

    print(f"{len(coordinate)} impianti geolocalizzati in js/coordinate.js")
    print(f"righe senza coordinate valide: {scartate}", f"| codici ripetuti: {doppie}" if doppie else "")


if __name__ == "__main__":
    main()
