#!/usr/bin/env python3
"""
Script de fusion, normalisation, compression phonétique, décomposition étymologique,
dédoublonnage par priorité et tri alphabétique du dictionnaire Eldariën.
Lit tous les fichiers .csv dans test/ et génère Dictionnaire_Eldarien_Complet.csv à la racine.
"""

import csv
import glob
import os
import re
import unicodedata
from collections import defaultdict

INPUT_DIR = "test"
OUTPUT_FILE = "Dictionnaire_Eldarien_Complet.csv"

OUTPUT_HEADERS = [
    "Français",
    "Eldariën",
    "Racines d'origine",
    "Langue(s) source(s)",
    "Prononciation",
    "Nuance & Définition",
]

PRIORITY_ORDER = [
    "Quenya",
    "Sindarin",
    "Haut Valyrien",
    "Na'vi",
    "Langue Divine",
    "Dothraki",
    "Klingon",
    "Noir Parler",
    "Sardaukar",
]

BASE_MAP = str.maketrans("áéíóúäëïöüâêîôûāēīōūȳ", "aeiouaeiouaeiouaeiouy")
VOWELS = set("aeiouáéíóúäëïöüâêîôûāēīōūȳ")

SUFFIXES = {"nya", "lya", "mën", "lma", "vë", "rya", "ntë", "mmë", "llë"}

VALID_CLUSTERS = {
    "rc", "rd", "rf", "rh", "rl", "rm", "rn", "rp", "rq", "rs", "rt", "rv", "rw", "ry", "rb", "rg", "rk",
    "ld", "lf", "lh", "lm", "lp", "lq", "lc", "lt", "lv", "lw", "ly",
    "nc", "nd", "ng", "nh", "np", "nq", "nt", "nw", "ny",
    "mb", "mp", "mf",
    "sc", "sp", "st", "sw", "sm", "sn", "sl",
}

# Fallback minimal uniquement pour affixes grammaticaux ou racines absentes en entrée autonome
GRAMMAR_AND_ROOT_FALLBACKS = {
    "nya": "mon / ma",
    "lya": "ton / ta",
    "mën": "notre",
    "lma": "notre",
    "vë": "comme",
    "en": "de",
    "a": "action / agent",
    "va": "adjectif / qualité",
    "cirma": "lame / couteau",
    "eithel": "source",
    "laurë": "or / lumière dorée",
    "celeb": "argent",
    "eressë": "solitude",
    "eru": "un / divin",
    "aelin": "lac / étang",
    "mír": "joyau / gemme",
    "thol": "casque / étui",
    "sir": "rivière / flot",
    "lúin": "bleu",
    "muss": "doux / tendre",
    "ór": "cœur / sentiment",
    "iryë": "désir / envie",
    "fautë": "honte / remords",
    "nest": "soin / remède",
    "quetor": "orateur / défenseur",
    "lavë": "permission / droit",
    "tecor": "scribe",
    "kelvar": "faune / animaux",
    "arani": "rois",
    "venë": "angle / forme",
    "renda": "anneau / orbite",
    "eleni": "étoiles",
    "quettar": "mots",
    "eveth": "source / eau (dothraki)",
    "valyr": "valyrien",
    "gwindor": "pourpre / violet",
    "utral": "arbre (na'vi)",
    "bar": "demeure / refuge",
    "yom": "festin / repas",
    "zaldrizes": "dragon",
    "rinc": "cercle / geste",
    "sre": "danse",
    "ab": "après / suivant",
    "sȳz": "bon / harmonieux",
    "tiri": "garde / veille",
    "tathar": "saule / plante",
    "hallelujah": "flottant / céleste",
    "culu": "noisette / oranger",
    "lass": "feuille",
    "ānogar": "sang",
    "nár": "feu / flamme",
    "kaltxì": "salut / paix (na'vi)",
    "nu’í": "arme (klingon)",
    "nagh": "pierre / roche (klingon)",
    "muví": "atmosphère / air",
    "shaduka": "bénédiction",
    "lug": "tour / prison (noir parler)",
    "nín": "énergie / fluide",
    "duj": "vaisseau (klingon)",
    "uruk": "orque / armée",
    "woví": "lumière / rayon",
    "nazg": "anneau / lien",
    "gó": "voie / trajectoire",
    "teng": "station / signe",
    "búrz": "sombre (noir parler)",
    "olvar": "plantes / feuillage",
    "maia": "habile / esprit",
    "vëo": "hôte",
    "laca": "immobile / fixe",
    "ólë": "rêve / vision",
    "erda": "sol / aride",
    "calen": "vert / clair",
    "hatë": "lancer / jet",
    "fánar": "voiles / nuages",
    "capë": "bond / saut",
    "cenil": "observateur / verre",
    "yoS": "zone / secteur",
    "yos": "zone / secteur",
    "tassa": "haie / bordure",
    "quetë": "parole / dire",
}


def clean_cell(text: str) -> str:
    if not text:
        return ""
    cleaned = text.replace("**", "").replace("*", "")
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def strip_accents(text: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", text) if unicodedata.category(c) != "Mn"
    )


def base_char(ch: str) -> str:
    return ch.lower().translate(BASE_MAP)


def is_vowel(ch: str) -> bool:
    return ch.lower() in VOWELS


def fuse_pair(left: str, right: str) -> str:
    if not left or not right:
        return left + right

    # Suffixes pronominaux / grammaticaux : soudure directe sans chute du -ë
    if right.lower() in SUFFIXES:
        return left + right

    # Haplologie spécifique type Lómin-anar -> Lóminar
    if left.lower().endswith("in") and right.lower() == "anar":
        return left + right[2:]

    l_last = left[-1]
    r_first = right[0]

    # Fusion des voyelles identiques qui se touchent
    if is_vowel(l_last) and is_vowel(r_first) and base_char(l_last) == base_char(r_first):
        if l_last.lower() in "áéíóúäïöüâêîôû" and r_first.lower() in "aeiou":
            return left + right[1:]
        return left[:-1] + right

    # Adoucissement du -ë final à la jonction
    if l_last.lower() == "ë" and len(left) >= 2:
        stem = left[:-1]
        if is_vowel(r_first):
            if len(stem) >= 2 and stem.lower().endswith("qu"):
                return stem + right
            if is_vowel(stem[-1]):
                return stem + "e" + right
            return stem + right
        else:
            # Consonne identique après -ë (ex: Sercë-celu -> Sercelu, Súlë-lindë -> Súlindë)
            if not is_vowel(stem[-1]) and base_char(stem[-1]) == base_char(r_first):
                if not right.lower().startswith(("ch", "th", "sh", "gh", "kh")):
                    s_trim = stem
                    while s_trim and base_char(s_trim[-1]) == base_char(r_first):
                        s_trim = s_trim[:-1]
                    return s_trim + right
                return stem + "e" + right

            # Voyelle avant -ë (ex: Tyalië-coron -> Tyaliecoron)
            if is_vowel(stem[-1]):
                return stem + "e" + right

            # Groupe consonantique ou qu avant -ë (ex: Telpë-tië -> Telpetië)
            if len(stem) >= 2 and (not is_vowel(stem[-2]) or stem.lower().endswith("qu")):
                return stem + "e" + right

            # Consonne simple avant -ë : chute si groupe fluide (ex: Morë-cúma -> Morcúma), sinon -e-
            pair = (base_char(stem[-1]) + base_char(r_first)).lower()
            if pair in VALID_CLUSTERS and not right.lower().startswith(("ty", "ny", "ly", "hr", "hl", "hw")):
                return stem + right
            return stem + "e" + right

    # Fusion des consonnes identiques qui se touchent
    if not is_vowel(l_last) and not is_vowel(r_first) and base_char(l_last) == base_char(r_first):
        if not (len(left) >= 2 and left[-2:].lower() in ("ch", "th", "sh")):
            return left[:-1] + right

    return left + right


def compress_token(tok: str) -> tuple[str, bool, bool]:
    """
    Compresse un mot unique.
    Retourne (mot_compressé, avait_tiret_interne, lettres_modifiées_par_élision_ou_fusion).
    """
    if tok in ("/", "?", "!", ",", ";", "."):
        return tok, False, False
    trailing_dash = tok.endswith("-")
    core = tok[:-1] if trailing_dash else tok
    if "-" not in core:
        return tok, False, False

    parts = [p for p in core.split("-") if p]
    if len(parts) <= 1:
        return tok, False, False

    res = parts[0]
    for p in parts[1:]:
        res = fuse_pair(res, p)

    naive_join = "".join(parts)
    phonetic_altered = res != naive_join
    return res + ("-" if trailing_dash else ""), True, phonetic_altered


def compress_eldarien(raw_el: str) -> tuple[str, bool, bool]:
    """
    Compresse l'entrée Eldariën mot par mot en préservant les espaces, '/' et '-' final.
    Retourne (eldarien_compressé, avait_tiret_interne, lettres_modifiées_par_élision_ou_fusion).
    """
    variants_out = []
    any_compound = False
    any_altered = False
    for variant in raw_el.split("/"):
        tokens = [t for t in variant.strip().split(" ") if t]
        comp_tokens = []
        for tok in tokens:
            ct, is_comp, is_alt = compress_token(tok)
            comp_tokens.append(ct)
            if is_comp:
                any_compound = True
            if is_alt:
                any_altered = True
        variants_out.append(" ".join(comp_tokens))
    return " / ".join(variants_out), any_compound, any_altered


def pronounce_word(word: str) -> str:
    """
    Génère la prononciation phonétique syllabe par syllabe :
    u -> ou, c -> k, qu -> kw, accent tonique sur l'avant-dernière syllabe (prosodie Quenya).
    """
    m = re.match(r"^([^\w\u00C0-\u024F]*)(.*?)([^\w\u00C0-\u024F]*)$", word)
    if not m:
        return word
    lead, core, trail = m.groups()
    if not core:
        return word
    if trail.endswith("-"):
        trail = trail[:-1]

    w = core.lower()
    is_cap = core[0].isupper()

    if w.startswith(("hr", "hl")) and len(w) > 2:
        w = w[1:]

    units = []
    i = 0
    while i < len(w):
        ch = w[i]
        if ch == "q" and i + 1 < len(w) and w[i + 1] == "u":
            units.append(("kw", False))
            i += 2
            continue
        if ch == "c":
            if i + 1 < len(w) and w[i + 1] == "h":
                units.append(("kh", False))
                i += 2
            else:
                units.append(("k", False))
                i += 1
            continue
        if ch in ("’", "'"):
            i += 1
            continue
        if ch == "y":
            if i + 1 < len(w) and is_vowel(w[i + 1]) and w[i + 1] != "y":
                units.append(("y", False))
            else:
                units.append(("i", True))
            i += 1
            continue
        if ch in VOWELS:
            vmap = {
                "a": "a", "á": "á", "ä": "a", "â": "â", "ā": "á",
                "e": "é", "é": "é", "ë": "é", "ê": "ê", "ē": "é",
                "i": "i", "í": "í", "ï": "ï", "î": "î", "ī": "í",
                "o": "o", "ó": "ó", "ö": "ó", "ô": "ô", "ō": "ó",
                "u": "ou", "ú": "oû", "ü": "ou", "û": "oû", "ū": "oû",
                "ȳ": "í",
            }
            units.append((vmap.get(ch, ch), True))
            i += 1
            continue
        if ch == "x":
            units.append(("ks", False))
            i += 1
            continue
        units.append((ch, False))
        i += 1

    vowel_indices = [idx for idx, (_, iv) in enumerate(units) if iv]
    if not vowel_indices:
        res = "".join(t for t, _ in units)
        return lead + (res.capitalize() if is_cap else res) + trail

    syllables = []
    start = 0
    k = 0
    while k < len(vowel_indices):
        v_idx = vowel_indices[k]
        if k == len(vowel_indices) - 1:
            end = len(units)
        else:
            next_v = vowel_indices[k + 1]
            c_count = next_v - v_idx - 1
            if c_count == 0:
                end = v_idx + 1
            elif c_count == 1:
                if units[v_idx + 1][0] == "ks":
                    units[v_idx + 1] = ("k", False)
                    units.insert(v_idx + 2, ("s", False))
                    for m_i in range(k + 1, len(vowel_indices)):
                        vowel_indices[m_i] += 1
                    end = v_idx + 2
                else:
                    end = v_idx + 1
            else:
                c_last2 = units[next_v - 2][0] + units[next_v - 1][0]
                if c_count == 2 and c_last2 in ("ty", "ny", "ly", "kw", "th", "kh", "gh", "ng"):
                    if c_last2 in ("th", "kh", "gh", "sh"):
                        end = v_idx + 1
                    else:
                        end = next_v - 1
                else:
                    end = v_idx + 2
        syl = "".join(t for t, _ in units[start:end])
        syllables.append(syl)
        start = end
        k += 1

    # Final -n après voyelle -> -ne pour prononciation claire en français
    if (
        syllables[-1].endswith("n")
        and len(syllables[-1]) >= 2
        and syllables[-1][-2] in "aáeéêiíoóôuûï"
    ):
        syllables[-1] = syllables[-1] + "e"

    # Final -s après voyelle -> -ss (sauf mot court "as")
    if (
        w != "as"
        and syllables[-1].endswith("s")
        and len(syllables[-1]) >= 2
        and syllables[-1][-2] in "aáeéêiíoóôuûï"
        and not syllables[-1].endswith("ss")
    ):
        syllables[-1] = syllables[-1] + "s"

    # Hiatus a-i / o-i -> a-ï / o-ï
    for idx in range(len(syllables) - 1):
        if syllables[idx].endswith(("a", "á", "o", "ó")) and syllables[idx + 1] == "i":
            syllables[idx + 1] = "ï"

    res = "-".join(syllables)
    if is_cap and res:
        res = res[0].upper() + res[1:]
    return lead + res + trail


def generate_pronunciation(eldarien_str: str) -> str:
    variants_out = []
    for variant in eldarien_str.split("/"):
        tokens = [t for t in variant.strip().split(" ") if t]
        pron_tokens = []
        for tok in tokens:
            if tok in ("?", "!", ",", ";", "."):
                continue
            pron_tokens.append(pronounce_word(tok))
        variants_out.append(" ".join(pron_tokens))
    return " / ".join(variants_out)


def pick_best_gloss(candidates: list[str]) -> str:
    # Préférer un sens simple (sans '/') et le plus concis
    cleaned = [c.strip() for c in candidates if c.strip()]
    no_slash = [c for c in cleaned if "/" not in c]
    pool = no_slash if no_slash else cleaned
    best = min(pool, key=lambda s: (len(s), s))
    return best.lower()


def build_lookup(raw_rows: list[dict]) -> dict[str, str]:
    buckets: dict[str, list[str]] = defaultdict(list)
    for r in raw_rows:
        fr = r["fr"]
        el = r["raw_el"]
        for var in [v.strip() for v in el.split("/")]:
            if " " in var:
                continue
            core = var[:-1] if var.endswith("-") else var
            if "-" not in core and core:
                buckets[core.lower()].append(fr)

    lookup = {k: pick_best_gloss(v) for k, v in buckets.items()}
    return lookup


def resolve_root_meaning(root: str, lookup: dict[str, str], stripped_lookup: dict[str, str]) -> str:
    key = root.lower()
    if key in lookup:
        return lookup[key]

    # Variante avec terminaison -ë ou -a
    for suffix in ("ë", "a"):
        if key + suffix in lookup:
            return lookup[key + suffix]

    # Pluriel Quenya -i / -r -> singulier
    if len(key) > 2 and key.endswith(("i", "r")) and key[:-1] in lookup:
        return lookup[key[:-1]]

    # Sans accents
    s_key = strip_accents(key)
    if s_key in stripped_lookup:
        return stripped_lookup[s_key]
    for suffix in ("e", "a"):
        if s_key + suffix in stripped_lookup:
            return stripped_lookup[s_key + suffix]

    # Fallback affixes & racines connues
    if key in GRAMMAR_AND_ROOT_FALLBACKS:
        return GRAMMAR_AND_ROOT_FALLBACKS[key]
    if s_key in GRAMMAR_AND_ROOT_FALLBACKS:
        return GRAMMAR_AND_ROOT_FALLBACKS[s_key]

    return "racine inconnue"


def build_roots_column(raw_el: str, lookup: dict[str, str], stripped_lookup: dict[str, str]) -> str:
    compound_analyses = []
    for variant in raw_el.split("/"):
        for tok in variant.strip().split(" "):
            if not tok or tok in ("/", "?", "!"):
                continue
            core = tok[:-1] if tok.endswith("-") else tok
            if "-" in core:
                parts = [p for p in core.split("-") if p]
                decomposed = []
                for p in parts:
                    meaning = resolve_root_meaning(p, lookup, stripped_lookup)
                    decomposed.append(f"{p.lower()} [{meaning}]")
                compound_analyses.append(" + ".join(decomposed))

    if not compound_analyses:
        return "Mot simple (racine unique)"
    return ", ".join(compound_analyses)


def get_priority_rank(source_lang: str, is_authentic_file: bool) -> tuple[int, int]:
    """
    Retourne (rang_priorité [0..8, ou 99], sous_rang_authenticité).
    Plus petit = plus prioritaire.
    """
    low = source_lang.lower()
    best_rank = 99
    for idx, lang in enumerate(PRIORITY_ORDER):
        if lang.lower() in low:
            best_rank = idx
            break
    # À rang égal (ex. Quenya vs Quenya), privilégier les entrées Quenya Authentique
    tie_breaker = 0 if is_authentic_file else 1
    return (best_rank, tie_breaker)


def french_sort_key(text: str) -> tuple[str, str]:
    expanded = text.replace("œ", "oe").replace("Œ", "Oe").replace("æ", "ae").replace("Æ", "Ae")
    primary = strip_accents(expanded).casefold()
    return (primary, expanded.casefold())


def main() -> None:
    csv_files = sorted(glob.glob(os.path.join(INPUT_DIR, "*.csv")))
    if not csv_files:
        raise SystemExit(f"Aucun fichier .csv trouvé dans {INPUT_DIR}/")

    raw_rows = []
    files_read = 0

    for filepath in csv_files:
        filename = os.path.basename(filepath)
        is_authentic = "Quenya_Authentique" in filename
        with open(filepath, "r", encoding="utf-8-sig", newline="") as f:
            reader = csv.reader(f, delimiter=";")
            header = next(reader, None)
            if not header:
                continue
            files_read += 1
            col_count = len(header)

            for row in reader:
                if not any(cell.strip() for cell in row):
                    continue
                if col_count == 3:
                    fr = clean_cell(row[0])
                    raw_el = clean_cell(row[1])
                    defn = clean_cell(row[2])
                    src = "Sindarin" if "sindarin" in defn.lower() else "Quenya"
                    raw_pron = ""
                elif col_count == 5:
                    fr = clean_cell(row[0])
                    raw_el = clean_cell(row[1])
                    src = clean_cell(row[2])
                    raw_pron = clean_cell(row[3])
                    defn = clean_cell(row[4])
                else:
                    raise ValueError(f"Structure inattendue ({col_count} colonnes) dans {filename}")

                raw_rows.append(
                    {
                        "filename": filename,
                        "is_authentic": is_authentic,
                        "col_count": col_count,
                        "fr": fr,
                        "raw_el": raw_el,
                        "src": src,
                        "raw_pron": raw_pron,
                        "defn": defn,
                    }
                )

    lookup = build_lookup(raw_rows)
    stripped_lookup = {}
    for k, v in lookup.items():
        stripped_lookup.setdefault(strip_accents(k), v)

    transformed_rows = []
    for r in raw_rows:
        comp_el, _, phonetic_altered = compress_eldarien(r["raw_el"])
        roots_col = build_roots_column(r["raw_el"], lookup, stripped_lookup)

        if r["col_count"] == 3:
            pron = generate_pronunciation(comp_el)
        else:
            # Si la forme soudée a subi une élision/fusion et est de base Quenya, on met à jour la prononciation
            if phonetic_altered and "quenya" in r["src"].lower():
                pron = generate_pronunciation(comp_el)
            elif phonetic_altered:
                # Pour les rares entrées non-Quenya avec fusion, on adapte la jonction tout en gardant la phonétique source
                pron = generate_pronunciation(comp_el)
            else:
                pron = r["raw_pron"]

        transformed_rows.append(
            {
                "fr": r["fr"],
                "el": comp_el,
                "roots": roots_col,
                "src": r["src"],
                "pron": pron,
                "defn": r["defn"],
                "priority": get_priority_rank(r["src"], r["is_authentic"]),
            }
        )

    # Dédoublonnage selon la colonne Français (insensible à la casse et aux espaces superflus)
    dedup_map: dict[str, dict] = {}
    duplicates_removed = 0
    for item in transformed_rows:
        norm_key = re.sub(r"\s+", " ", item["fr"]).strip().casefold()
        if norm_key not in dedup_map:
            dedup_map[norm_key] = item
        else:
            duplicates_removed += 1
            existing = dedup_map[norm_key]
            if item["priority"] < existing["priority"]:
                dedup_map[norm_key] = item

    # Tri alphabétique A -> Z sur Français (gestion des accents français)
    final_rows = sorted(dedup_map.values(), key=lambda x: french_sort_key(x["fr"]))

    with open(OUTPUT_FILE, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f, delimiter=";", quoting=csv.QUOTE_MINIMAL)
        writer.writerow(OUTPUT_HEADERS)
        for item in final_rows:
            writer.writerow(
                [
                    item["fr"],
                    item["el"],
                    item["roots"],
                    item["src"],
                    item["pron"],
                    item["defn"],
                ]
            )

    print("=== BILAN DE FUSION DU DICTIONNAIRE ELDARIËN ===")
    print(f"Fichiers lus            : {files_read}")
    print(f"Total brut d'entrées    : {len(raw_rows)}")
    print(f"Doublons supprimés      : {duplicates_removed}")
    print(f"Total final exporté     : {len(final_rows)}")
    print(f"Fichier généré          : {OUTPUT_FILE} (UTF-8 BOM, séparateur ';')")


if __name__ == "__main__":
    main()
