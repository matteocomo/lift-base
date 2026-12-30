"""Excel -> js/dati.js   Uso: python scripts/converti.py [data/ITALIA.xlsx]   (serve: pip install openpyxl)"""
import sys, os, json, hashlib, collections, openpyxl

CATEGORIE = {"ATW-FUF":"Funivie e funifor","BGD-TGD":"Bifune e trifune","CGD-CGF":"Impianti misti",
 "CLD":"Seggiovie ad ammorsamento automatico","CLF":"Seggiovie fisse","DMC-FUN":"DMC e funitel",
 "FUL":"Funicolari","MGD":"Cabinovie","MGF":"Cestovie e cabinovie fisse","SL":"Sciovie"}
# sigla provincia -> provincia (la regione si ricava dal nome)
SIGLE_PRV = {
 "AG":"Agrigento","AL":"Alessandria","AN":"Ancona","AO":"Aosta","AP":"Ascoli Piceno","AQ":"L'Aquila",
 "AR":"Arezzo","AT":"Asti","AV":"Avellino","BA":"Bari","BG":"Bergamo","BI":"Biella","BL":"Belluno",
 "BN":"Benevento","BO":"Bologna","BR":"Brindisi","BS":"Brescia","BT":"Barletta-Andria-Trani","BZ":"Bolzano",
 "CA":"Cagliari","CB":"Campobasso","CE":"Caserta","CH":"Chieti","CI":"Sud Sardegna","CL":"Caltanissetta",
 "CN":"Cuneo","CO":"Como","CR":"Cremona","CS":"Cosenza","CT":"Catania","CZ":"Catanzaro","EN":"Enna",
 "FC":"Forli-Cesena","FE":"Ferrara","FG":"Foggia","FI":"Firenze","FM":"Fermo","FR":"Frosinone","GE":"Genova",
 "GO":"Gorizia","GR":"Grosseto","IM":"Imperia","IS":"Isernia","KR":"Crotone","LC":"Lecco","LE":"Lecce",
 "LI":"Livorno","LO":"Lodi","LT":"Latina","LU":"Lucca","MB":"Monza e Brianza","MC":"Macerata","ME":"Messina",
 "MI":"Milano","MN":"Mantova","MO":"Modena","MS":"Massa-Carrara","MT":"Matera","NA":"Napoli","NO":"Novara",
 "NU":"Nuoro","OG":"Ogliastra","OR":"Oristano","PA":"Palermo","PC":"Piacenza","PD":"Padova","PE":"Pescara",
 "PG":"Perugia","PI":"Pisa","PN":"Pordenone","PO":"Prato","PR":"Parma","PT":"Pistoia","PU":"Pesaro e Urbino",
 "PV":"Pavia","PZ":"Potenza","RA":"Ravenna","RC":"Reggio Calabria","RE":"Reggio Emilia","RG":"Ragusa",
 "RI":"Rieti","RM":"Roma","RN":"Rimini","RO":"Rovigo","SA":"Salerno","SI":"Siena","SO":"Sondrio",
 "SP":"La Spezia","SR":"Siracusa","SS":"Sassari","SU":"Sulcis Iglesiente","SV":"Savona","TA":"Taranto",
 "TE":"Teramo","TN":"Trento","TO":"Torino","TP":"Trapani","TR":"Terni","TS":"Trieste","TV":"Treviso",
 "UD":"Udine","VA":"Varese","VB":"Verbano-Cusio-Ossola","VC":"Vercelli","VE":"Venezia","VI":"Vicenza",
 "VR":"Verona","VS":"Sulcis Iglesiente","VT":"Viterbo","VV":"Vibo Valentia"}

REGIONE_DI = {
 "Agrigento":"Sicilia","Alessandria":"Piemonte","Ancona":"Marche","Aosta":"Valle d'Aosta",
 "Arezzo":"Toscana","Ascoli Piceno":"Marche","Asti":"Piemonte","Avellino":"Campania","Bari":"Puglia",
 "Barletta-Andria-Trani":"Puglia","Belluno":"Veneto","Benevento":"Campania","Bergamo":"Lombardia",
 "Biella":"Piemonte","Bologna":"Emilia-Romagna","Bolzano":"Trentino-Alto Adige","Brescia":"Lombardia",
 "Brindisi":"Puglia","Cagliari":"Sardegna","Caltanissetta":"Sicilia","Campobasso":"Molise","Caserta":"Campania",
 "Catania":"Sicilia","Catanzaro":"Calabria","Chieti":"Abruzzo","Como":"Lombardia","Cosenza":"Calabria",
 "Cremona":"Lombardia","Crotone":"Calabria","Cuneo":"Piemonte","Enna":"Sicilia","Fermo":"Marche",
 "Ferrara":"Emilia-Romagna","Firenze":"Toscana","Foggia":"Puglia","Forli-Cesena":"Emilia-Romagna",
 "Frosinone":"Lazio","Genova":"Liguria","Gorizia":"Friuli-Venezia Giulia","Grosseto":"Toscana",
 "Imperia":"Liguria","Isernia":"Molise","L'Aquila":"Abruzzo","La Spezia":"Liguria","Latina":"Lazio",
 "Lecce":"Puglia","Lecco":"Lombardia","Livorno":"Toscana","Lodi":"Lombardia","Lucca":"Toscana",
 "Macerata":"Marche","Mantova":"Lombardia","Massa-Carrara":"Toscana","Matera":"Basilicata",
 "Messina":"Sicilia","Milano":"Lombardia","Modena":"Emilia-Romagna","Monza e Brianza":"Lombardia",
 "Napoli":"Campania","Novara":"Piemonte","Nuoro":"Sardegna","Ogliastra":"Sardegna","Oristano":"Sardegna",
 "Padova":"Veneto","Palermo":"Sicilia","Parma":"Emilia-Romagna","Pavia":"Lombardia","Perugia":"Umbria",
 "Pesaro e Urbino":"Marche","Pescara":"Abruzzo","Piacenza":"Emilia-Romagna","Pisa":"Toscana","Pistoia":"Toscana",
 "Pordenone":"Friuli-Venezia Giulia","Potenza":"Basilicata","Prato":"Toscana","Ragusa":"Sicilia",
 "Ravenna":"Emilia-Romagna","Reggio Calabria":"Calabria","Reggio Emilia":"Emilia-Romagna","Rieti":"Lazio",
 "Rimini":"Emilia-Romagna","Roma":"Lazio","Rovigo":"Veneto","Salerno":"Campania","Sassari":"Sardegna",
 "Savona":"Liguria","Siena":"Toscana","Siracusa":"Sicilia","Sondrio":"Lombardia","Sud Sardegna":"Sardegna",
 "Sulcis Iglesiente":"Sardegna","Taranto":"Puglia","Teramo":"Abruzzo","Terni":"Umbria","Torino":"Piemonte",
 "Trapani":"Sicilia","Trento":"Trentino-Alto Adige","Treviso":"Veneto","Trieste":"Friuli-Venezia Giulia",
 "Udine":"Friuli-Venezia Giulia","Varese":"Lombardia","Venezia":"Veneto","Verbano-Cusio-Ossola":"Piemonte",
 "Vercelli":"Piemonte","Verona":"Veneto","Vibo Valentia":"Calabria","Vicenza":"Veneto","Viterbo":"Lazio"}

# colonne facoltative: intestazione nel foglio -> chiave in js/dati.js
FACOLTATIVE = {"ID":"id","Sostituito da":"sost","Lat":"lat","Lon":"lon","Lunghezza":"lung",
 "Dislivello":"disl","Portata":"portata","Posti":"posti","Fonte":"fonte"}
def testo(v): return " ".join(str(v).split()) if v is not None else ""
def anno(v):
    try: return int(float(v))
    except (TypeError, ValueError): return None

def gruppo_di(stato):
    """Raggruppa lo stato in In servizio / Sostituito / Demolito / Dismesso / Altro.
    Torna (gruppo, refuso): i refusi si segnalano, l'Excel non si tocca."""
    s = stato.lower()
    if s == "in servizio": return "In servizio", False
    if s.startswith("dismess"): return "Dismesso", False
    if s.startswith("sostituit") or s.startswith("convertit"): return "Sostituito", False
    if s.startswith("demolit"): return "Demolito", False
    # refusi ricorrenti: Sostituia, Sostitutia, Sostitito, Sostitita, Sostitutito, Demolta
    if s.startswith("sostitu") or s.startswith("sostiti"): return "Sostituito", True
    if s.startswith("demol"): return "Demolito", True
    return "Altro", True

dati, visti, senza_regione = [], collections.Counter(), set()
radice = os.path.dirname(os.path.abspath(__file__))
xlsx = sys.argv[1] if len(sys.argv) > 1 else os.path.join(radice, "..", "data", "ITALIA.xlsx")
uscita = os.path.join(radice, "..", "js", "dati.js")

for ws in openpyxl.load_workbook(xlsx, data_only=True):
    righe = ws.iter_rows(values_only=True)
    # nomi colonne non uniformi tra i fogli
    alias = {"PR.":"PR","CORTRUZIONE":"COSTRUZIONE","STATO ATTUALE":"STATO"}
    col = [alias.get(testo(c), testo(c)) for c in next(righe)]
    for n, riga in enumerate(righe, 2):
        r = {k: v for k, v in zip(col, riga) if k}
        if not testo(r.get("NOME")) and not testo(r.get("LUOGO")): continue
        stato = testo(r.get("STATO"))
        gruppo, refuso = gruppo_di(stato)
        pr = testo(r.get("PR")).upper()
        regione = REGIONE_DI.get(SIGLE_PRV.get(pr, ""), "")
        if not regione: senza_regione.add((ws.title, pr))
        d = dict(cat=CATEGORIE.get(ws.title, ws.title), luogo=testo(r.get("LUOGO")), pr=pr, reg=regione,
                 tipo=testo(r.get("TIPOLOGIA")), nome=testo(r.get("NOME")), costr=testo(r.get("COSTRUTTORE")),
                 da=anno(r.get("COSTRUZIONE")), a=anno(r.get("DISMISSIONE")), stato=stato, gruppo=gruppo,
                 resort=testo(r.get("Resort")), comp=testo(r.get("Comprensorio")), zona=testo(r.get("Zona")),
                 note=testo(r.get("Note")))
        base = hashlib.sha1("|".join(str(d[k]) for k in ("luogo","nome","tipo","da")).encode()).hexdigest()[:8]
        visti[base] += 1
        d["id"] = base if visti[base] == 1 else f"{base}-{visti[base]}"
        for intestazione, chiave in FACOLTATIVE.items():
            if intestazione not in r: continue
            if chiave in ("lat", "lon", "lung", "disl", "portata", "posti"):
                val = testo(r[intestazione])
                try: val = float(val.replace(",", ".")) if val else None
                except ValueError: val = None
                if val is not None: d[chiave] = round(val, 6) if chiave in ("lat", "lon") else int(val)
            else:
                val = testo(r[intestazione])
                if val: d[chiave] = val
        dove = f"{ws.title} riga {n} ({d['nome']})"
        if len(d["pr"]) != 2: print("Provincia da controllare:", dove, repr(d["pr"]))
        if d["da"] and d["a"] and d["a"] < d["da"]: print("Anni incoerenti:", dove)
        if gruppo == "In servizio" and d["a"]: print("In servizio ma dismesso:", dove)
        if refuso: print("Stato da controllare:", dove, repr(stato))
        dati.append(d)

with open(uscita, "w", encoding="utf-8") as f:
    f.write("const IMPIANTI=" + json.dumps(dati, ensure_ascii=False, separators=(",", ":")) + ";")
for titolo, pr in sorted(senza_regione): print("Regione da mappare:", titolo, repr(pr))
print(len(dati), "impianti scritti in js/dati.js")
