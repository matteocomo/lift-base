"""Propone abbinamenti tra gli impianti e OpenStreetMap.

Uso: python scripts/coordinate.py
Scrive data/coordinate_proposte.csv (separatore ;) da controllare a mano.
Scarica una volta sola gli impianti di risalita da Overpass e li tiene in data/osm_aerialway.json.
"""
import csv, difflib, json, math, os, re, sys, time, urllib.parse, urllib.request

RADICE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(RADICE, "..", "data", "osm_aerialway.json")
USCITA = os.path.join(RADICE, "..", "data", "coordinate_proposte.csv")

QUERY = """[out:json][timeout:300];
area["ISO3166-1"="IT"][admin_level=2]->.a;
(
  way["aerialway"](area.a);
  node["aerialway"](area.a);
);
out center tags;"""

SPECCHI = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.openstreetmap.ru/api/interpreter",
]


def scarica_osm():
    if os.path.exists(CACHE):
        with open(CACHE, encoding="utf-8") as f:
            return json.load(f)["elements"]
    for specchio in SPECCHI:
        try:
            print("Scarico da", specchio)
            dati = urllib.parse.urlencode({"data": QUERY}).encode()
            richiesta = urllib.request.Request(specchio, data=dati, headers={"User-Agent": "LiftBase/1.0"})
            with urllib.request.urlopen(richiesta, timeout=300) as risposta:
                contenuto = json.load(risposta)
            with open(CACHE, "w", encoding="utf-8") as f:
                json.dump(contenuto, f)
            return contenuto["elements"]
        except Exception as e:  # noqa: BLE001 - si prova lo specchio successivo
            print("Non raggiungibile:", e)
            time.sleep(2)
    sys.exit("Nessuno specchio Overpass raggiungibile.")


def norm(t):
    return " ".join(re.sub(r"[^0-9a-zàèéìòù]+", " ", str(t).lower()).split())


def impianti():
    """Legge gli impianti da js/dati.js (nessuna dipendenza da openpyxl)."""
    with open(os.path.join(RADICE, "..", "js", "dati.js"), encoding="utf-8") as f:
        testo = f.read()
    return json.loads(testo[testo.index("["):testo.rindex("]") + 1])


# sigla LiftBase -> valori del tag aerialway di OpenStreetMap
COMPATIBILI = {
    "SL": {"platter", "t-bar", "j-bar", "drag_lift", "rope_tow", "magic_carpet"},
    "CLF": {"chair_lift"},
    "CLD": {"chair_lift"},
    "MGD": {"gondola"},
    "MGF": {"gondola"},
    "ATW": {"cable_car"},
    "FUF": {"cable_car"},
    "BGD": {"cable_car"},
    "TGD": {"cable_car"},
    "DMC": {"gondola", "cable_car"},
    "FUL": {"funicular"},
}


def sigla_di(tipo):
    """Prima sigla del codice tipo (es. '4-CLD/B' -> 'CLD')."""
    for pezzo in re.split(r"[/,]", str(tipo or "")):
        m = re.search(r"([A-Za-z]{2,5})\s*$", pezzo.strip())
        if m and m.group(1).upper() in COMPATIBILI:
            return m.group(1).upper()
    return ""


def distanza_km(a, b):
    raggio = 6371.0
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    dla, dlo = la2 - la1, lo2 - lo1
    h = math.sin(dla / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin(dlo / 2) ** 2
    return 2 * raggio * math.asin(math.sqrt(h))


def mediana(valori):
    valori = sorted(valori)
    return valori[len(valori) // 2]


def main():
    elementi = scarica_osm()
    print(len(elementi), "elementi OSM con tag aerialway")

    candidati, indice, quante = [], {}, {}
    for el in elementi:
        tag = el.get("tags", {})
        nome = tag.get("name") or ""
        centro = el.get("center") or {}
        lat = el.get("lat", centro.get("lat"))
        lon = el.get("lon", centro.get("lon"))
        if not nome or lat is None or lon is None:
            continue
        n = norm(nome)
        if not n:
            continue
        k = len(candidati)
        candidati.append((n, el.get("type"), el.get("id"), nome, tag.get("aerialway", ""), float(lat), float(lon)))
        quante[n] = quante.get(n, 0) + 1
        for token in set(n.split()):
            if len(token) >= 4:
                indice.setdefault(token, []).append(k)

    def cerca(n, sigla="", punto=None, raggio=12.0):
        """Miglior candidato OSM per il nome normalizzato, entro il raggio dal punto."""
        conta = {}
        for token in set(n.split()):
            if len(token) < 4:
                continue
            for k in indice.get(token, []):
                conta[k] = conta.get(k, 0) + 1
        if not conta:
            return None, 0.0, 0.0
        migliore, punteggio, somiglianza = None, 0.0, 0.0
        for k in sorted(conta, key=lambda x: -conta[x])[:60]:
            cand = candidati[k]
            if punto is not None and distanza_km((cand[5], cand[6]), punto) > raggio:
                continue
            r = difflib.SequenceMatcher(None, n, cand[0]).ratio()
            punteggio_cand = r
            if cand[4] == "station":  # una stazione vale meno di una linea
                punteggio_cand -= 0.05
            if sigla and cand[4] not in COMPATIBILI.get(sigla, set()) and cand[4] != "station":
                punteggio_cand -= 0.15  # tipo OSM diverso dalla sigla LiftBase
            if punteggio_cand > punteggio:
                migliore, punteggio, somiglianza = cand, punteggio_cand, r
        return migliore, punteggio, somiglianza

    tutti = impianti()
    normalizzati = [norm(i.get("nome", "")) for i in tutti]

    # 1) punti di riferimento per località: nomi quasi identici e unici in OSM
    ancore = {}
    for i, n in zip(tutti, normalizzati):
        if not n:
            continue
        cand, punteggio, _ = cerca(n, sigla_di(i.get("tipo")), punto=None)
        if cand and punteggio >= 0.95 and quante.get(cand[0], 0) == 1:
            ancore.setdefault(i["luogo"], []).append((cand[5], cand[6]))

    riferimenti = {
        luogo: (mediana([c[0] for c in punti]), mediana([c[1] for c in punti]))
        for luogo, punti in ancore.items()
    }
    print(len(riferimenti), "località con un punto di riferimento")

    # 2) abbinamenti entro 12 km dal riferimento della località
    proposte = []
    for i, n in zip(tutti, normalizzati):
        if not n:
            continue
        punto = riferimenti.get(i["luogo"])
        cand, punteggio, somiglianza = cerca(n, sigla_di(i.get("tipo")), punto)
        if cand is None or punteggio < 0.70:
            continue
        confidenza = "alta" if punteggio >= 0.85 else "media"
        nota = "località senza riferimento, controllare a vista"
        if punto is not None:
            nota = f"{distanza_km((cand[5], cand[6]), punto):.1f} km dal riferimento della località"
        proposte.append({
            "id": i["id"], "luogo": i["luogo"], "nome": i["nome"], "tipo": i["tipo"],
            "osm_nome": cand[3], "osm_tipo": cand[4], "osm_id": f"{cand[1]}/{cand[2]}",
            "lat": round(cand[5], 6), "lon": round(cand[6], 6),
            "somiglianza": round(somiglianza, 2), "confidenza": confidenza, "nota": nota,
        })

    if not proposte:
        sys.exit("Nessuna proposta: controlla la cache OSM o i nomi degli impianti.")

    proposte.sort(key=lambda p: (p["confidenza"] != "alta", p["luogo"], p["nome"]))
    with open(USCITA, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(proposte[0].keys()), delimiter=";")
        w.writeheader()
        w.writerows(proposte)
    print(len(proposte), "proposte scritte in data/coordinate_proposte.csv",
          "(alta:", sum(1 for p in proposte if p["confidenza"] == "alta"), ")")


if __name__ == "__main__":
    main()


