#!/usr/bin/env python3
"""
Script de correction des 5 anomalies dans test/Dictionnaire_Eldarien_Complet.csv :
1. Tri alphabétique français A-Z (normalisation NFD + œ->oe, æ->ae)
2. Correction des soudures (-ë devant voyelle -> -e-, Eresívë -> Eressívë, -ë interne devant consonne -> -e-)
3. Correction des sens de racines homonymes dans 'Racines d'origine'
4. Fusion des rares doublons quasi-identiques (Wingë, Vanyatarwa, Hyalma)
5. Vérification et correction des prononciations (u -> ou, coupures syllabiques propres)
"""

import csv
import re
import unicodedata

TARGET_FILE = "test/Dictionnaire_Eldarien_Complet.csv"

VOWELS = set("aeiouáéíóúäëïöüâêîôûāēīōūȳ")
NON_E_VOWELS = set("aiouáíóúäïöüâîôûāīōūȳ")


def strip_accents(text: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", text) if unicodedata.category(c) != "Mn"
    )


def french_sort_key(text: str) -> tuple[str, str]:
    expanded = (
        text.replace("œ", "oe")
        .replace("Œ", "Oe")
        .replace("æ", "ae")
        .replace("Æ", "Ae")
    )
    primary = strip_accents(expanded).casefold()
    return (primary, expanded.casefold())


def is_vowel(ch: str) -> bool:
    return ch.lower() in VOWELS


def pronounce_word(word: str) -> str:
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
                if c_last2 in ("hr", "hl", "hw", "hy", "ty", "ny", "ly", "kw", "th", "kh", "gh", "sh"):
                    if c_count == 2:
                        # Groupes d'attaque inséparables en début de syllabe
                        if c_last2 in ("hr", "hl", "hw", "hy", "ty"):
                            end = v_idx + 1
                        elif c_last2 in ("th", "kh", "gh", "sh"):
                            end = v_idx + 1
                        else:
                            end = next_v - 1
                    else:
                        end = next_v - 2
                else:
                    end = v_idx + 2
        syl = "".join(t for t, _ in units[start:end])
        syllables.append(syl)
        start = end
        k += 1

    if (
        syllables[-1].endswith("n")
        and len(syllables[-1]) >= 2
        and syllables[-1][-2] in "aáeéêiíoóôuûï"
    ):
        syllables[-1] = syllables[-1] + "e"

    if (
        w != "as"
        and syllables[-1].endswith("s")
        and len(syllables[-1]) >= 2
        and syllables[-1][-2] in "aáeéêiíoóôuûï"
        and not syllables[-1].endswith("ss")
    ):
        syllables[-1] = syllables[-1] + "s"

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


def fix_eldarien_word(el: str, roots: str) -> tuple[str, bool, bool]:
    """
    Applique les corrections de soudure sur Eldariën :
    - Restaure -e- entre racine en -ë et racine commençant par voyelle (sauf e/ë)
    - Corrige Eresívë -> Eressívë, Musangwa -> Mussangwa, Lanindë -> Lannindë
    - Convertit tout -ë interne devant une consonne (ex. hantalënya -> hantalenya) en -e-
    Retourne (nouveau_el, changé, besoin_recalcul_prononciation).
    """
    orig = el
    need_pron_regen = False

    # 1) Cas explicites de géminées sur-tronquées (CCë + même C)
    overtrimmed = {
        "Eresívë": "Eressívë",
        "Musangwa": "Mussangwa",
        "Lanindë": "Lannindë",
    }
    if el in overtrimmed:
        el = overtrimmed[el]
        need_pron_regen = True

    # 2) Suppression à tort de -ë final de racine devant une voyelle (non-e)
    if "+" in roots and el == orig:
        root_parts = [p.split("[")[0].strip() for p in roots.split("+")]
        # Parcourir les jonctions de racines consécutives
        for i in range(len(root_parts) - 1):
            r_left = root_parts[i]
            r_right = root_parts[i + 1]
            if r_left.endswith("ë") and r_right and r_right[0].lower() in NON_E_VOWELS:
                stem = r_left[:-1]  # sans -ë
                # Vérifier si dans el on trouve stem + r_right sans 'e' entre les deux
                pattern = re.compile(
                    re.escape(stem) + r"(?=" + re.escape(r_right) + r")",
                    re.IGNORECASE,
                )
                if pattern.search(el):
                    # S'assurer qu'il n'y a pas déjà un 'e' (ex. Yávieuial)
                    el_new = pattern.sub(lambda m: m.group(0) + "e", el, count=1)
                    if el_new != el:
                        el = el_new
                        need_pron_regen = True

    # 3) Tout -ë interne devant une consonne (hors syllabe finale comme mármën / Araniël) -> -e-
    # On traite mot par mot (tout en conservant ä dans Ciryä)
    def replace_internal_e_before_cons(tok: str) -> str:
        # Ne pas toucher à la dernière syllabe d'un mot comme mármën, -mën, Araniël
        # On repère les ë suivis d'une consonne qui elle-même est suivie d'au moins une voyelle (non finale)
        # ou suffixes -nya, -lya, -lma
        out = []
        n = len(tok)
        for idx, ch in enumerate(tok):
            if ch == "ë" and idx + 1 < n and not is_vowel(tok[idx + 1]) and tok[idx + 1] not in ("-", "?", "!"):
                # Vérifier s'il reste une voyelle après la consonne qui suit (donc ë est interne, pas dans la syllabe finale)
                rest = tok[idx + 1 :].rstrip("-?!")
                if any(is_vowel(c) for c in rest):
                    out.append("e")
                    continue
            out.append(ch)
        return "".join(out)

    new_tokens = []
    for tok in el.split(" "):
        new_tokens.append(replace_internal_e_before_cons(tok))
    el_final = " ".join(new_tokens)

    return el_final, (el_final != orig), need_pron_regen


def fix_roots_glosses(fr: str, el: str, roots: str, defn: str) -> tuple[str, int]:
    """
    Corrige les annotations erronées d'homonymes dans 'Racines d'origine'.
    Retourne (roots_corrigé, nb_remplacements).
    """
    if roots == "Mot simple (racine unique)":
        return roots, 0

    original = roots
    count = 0

    # 1. lia [mousse] -> lia [fil / corde] (sauf si le mot français/définition parle de mousse végétale)
    if "lia [mousse]" in roots:
        if "mousse" not in fr.lower() and "mousse" not in defn.lower():
            roots = roots.replace("lia [mousse]", "lia [fil / corde]")
            count += 1

    # 2. sírë [aujourd'hui] -> sírë [fleuve / rivière] (dans mots liés à l'eau, veines, courants)
    if "sírë [aujourd'hui]" in roots:
        water_kw = ("eau", "veine", "courant", "rivière", "fleuve", "flot", "mer", "lac")
        if any(k in fr.lower() or k in defn.lower() for k in water_kw):
            roots = roots.replace("sírë [aujourd'hui]", "sírë [fleuve / rivière]")
            count += 1

    # 3. sir [aujourd'hui] -> sir [fleuve / rivière]
    if re.search(r"\bsir \[aujourd'hui\]", roots):
        roots = re.sub(r"\bsir \[aujourd'hui\]", "sir [fleuve / rivière]", roots)
        count += 1

    # 4. canta [quatre (4)] -> canta [forme / figure] (sauf pour les nombres purs)
    if "canta [quatre (4)]" in roots:
        number_words = {"quatre", "quarante", "quatorze", "quatrième", "quatuor"}
        fr_words = set(re.findall(r"[a-zàâäéèêëîïôöùûüç]+", fr.lower()))
        if not (fr_words & number_words):
            roots = roots.replace("canta [quatre (4)]", "canta [forme / figure]")
            count += 1

    # 5. yávië [automne] -> yávië [récolte / fruit] (agriculture, vendanges, fertilité)
    if "yávië [automne]" in roots:
        agri_kw = ("fertilité", "vendange", "raisin", "récolte", "moisson", "agriculture", "fruit", "verger", "abondance")
        if any(k in fr.lower() or k in defn.lower() for k in agri_kw):
            roots = roots.replace("yávië [automne]", "yávië [récolte / fruit]")
            count += 1

    # 6. lma [notre] -> lma [votre] (avec frontière de mot pour ne pas toucher falma/calma/etc.)
    if re.search(r"\blma \[notre\]", roots):
        roots = re.sub(r"\blma \[notre\]", "lma [votre]", roots)
        count += 1

    # 7. nier [tristesse] -> nier [miel] (uniquement dans Nierlimpe = hydromel)
    if el.lower() == "nierlimpe" and "nier [tristesse]" in roots:
        roots = roots.replace("nier [tristesse]", "nier [miel]")
        count += 1

    return roots, (count if roots != original else 0)


def fix_pronunciation(pron: str) -> tuple[str, bool]:
    """
    Vérifie et corrige les coupures syllabiques et transcriptions u -> ou.
    """
    orig = pron
    # S'assurer qu'aucun u/ú/û isolé (non précédé de o/O) ne traîne
    pron = re.sub(r"(?<![oO])u", "ou", pron)
    pron = re.sub(r"(?<![oO])[úû]", "oû", pron)

    # Corriger les coupures syllabiques cassant hr, hy, th, ty
    pron = re.sub(r"([aáeéêiíoóôuûï])h-r", r"\1-hr", pron, flags=re.IGNORECASE)
    pron = re.sub(r"([aáeéêiíoóôuûï])h-y", r"\1-hy", pron, flags=re.IGNORECASE)
    pron = re.sub(r"t-hf", r"th-f", pron, flags=re.IGNORECASE)
    pron = re.sub(r"([aáeéêiíoóôuûï])t-y", r"\1-ty", pron, flags=re.IGNORECASE)
    pron = pron.replace("Var-ya-ró-a", "Var-ya-hró-a")
    pron = pron.replace("Mous-san-gwa", "Mous-sang-wa")

    return pron, (pron != orig)


def main() -> None:
    with open(TARGET_FILE, "r", encoding="utf-8-sig", newline="") as f:
        reader = csv.reader(f, delimiter=";")
        header = next(reader)
        raw_rows = [row for row in reader if any(c.strip() for c in row)]

    rows_read = len(raw_rows)
    stats = {
        "eldarien_fixes": 0,
        "roots_fixes": 0,
        "pron_fixes": 0,
        "duplicates_merged": 0,
    }

    processed = []
    for row in raw_rows:
        fr, el, roots, src, pron, defn = row

        # Étape 2 : correction soudures Eldariën
        new_el, el_changed, need_pron_regen = fix_eldarien_word(el, roots)
        if el_changed:
            stats["eldarien_fixes"] += 1
        if need_pron_regen:
            pron = generate_pronunciation(new_el)
            stats["pron_fixes"] += 1

        # Étape 3 : correction des sens de racines
        new_roots, r_fixes = fix_roots_glosses(fr, new_el, roots, defn)
        if r_fixes:
            stats["roots_fixes"] += r_fixes

        # Étape 5 : vérification et nettoyage prononciation
        new_pron, p_changed = fix_pronunciation(pron)
        if p_changed and not need_pron_regen:
            stats["pron_fixes"] += 1

        processed.append([fr, new_el, new_roots, src, new_pron, defn])

    # Étape 4 : fusion des rares doublons quasi-identiques (Wingë, Vanyatarwa, Hyalma)
    merge_targets = {
        "wingë": {
            "fr": "Écume / Écume des vagues",
            "defn": "Mousse blanche de la mer et au sommet des flots",
        },
        "vanyatarwa": {
            "fr": "Jardin botanique / Jardin d'agrément",
            "defn": "Parc cultivé rassemblant des plantes rares, fleurs et arbres harmonieux",
        },
        "hyalma": {
            "fr": "Coquillage / Conque",
            "defn": "Coquille marine spiralée résonnante",
        },
    }

    merged_rows = []
    seen_targets = set()
    for row in processed:
        key = row[1].lower()
        if key in merge_targets:
            if key not in seen_targets:
                seen_targets.add(key)
                row[0] = merge_targets[key]["fr"]
                row[5] = merge_targets[key]["defn"]
                merged_rows.append(row)
            else:
                stats["duplicates_merged"] += 1
        else:
            merged_rows.append(row)

    # Étape 1 : tri alphabétique français (accents + œ/æ)
    final_rows = sorted(merged_rows, key=lambda r: french_sort_key(r[0]))

    with open(TARGET_FILE, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f, delimiter=";", quoting=csv.QUOTE_MINIMAL)
        writer.writerow(header)
        writer.writerows(final_rows)

    print("=== BILAN DES CORRECTIONS (DICTIONNAIRE ELDARIËN) ===")
    print(f"Lignes lues (avant)            : {rows_read}")
    print(f"Corrections Eldariën (soudure) : {stats['eldarien_fixes']}")
    print(f"Corrections Racines d'origine  : {stats['roots_fixes']}")
    print(f"Corrections Prononciation      : {stats['pron_fixes']}")
    print(f"Doublons quasi-ident. fusionnés: {stats['duplicates_merged']}")
    print(f"Lignes exportées (après)       : {len(final_rows)}")
    print(f"Fichier sauvegardé             : {TARGET_FILE} (UTF-8 BOM, séparateur ';')")


if __name__ == "__main__":
    main()
