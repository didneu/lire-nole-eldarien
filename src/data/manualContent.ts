export interface DesignCriterion {
  number: string;
  title: string;
  eldarien: string;
  summary: string;
  detail: string;
}

export interface PhoneticRule {
  symbol: string;
  pronunciation: string;
  description: string;
  example: string;
  meaning: string;
}

export interface AffixRule {
  affix: string;
  role: string;
  meaning: string;
  baseWord: string;
  baseMeaning: string;
  derivedWord: string;
  derivedMeaning: string;
  pronunciation: string;
}

export interface ExampleSentence {
  title: string;
  eldarien: string;
  pronunciation: string;
  french: string;
  gloss: Array<{ token: string; role: string; meaning: string }>;
}

export interface SentenceExercise {
  id: string;
  frenchPrompt: string;
  expectedTokens: string[];
  distractors: string[];
  tokenTranslations: Record<string, string>;
  hint: string;
  explanation: string;
}

export const DESIGN_CRITERIA: DesignCriterion[] = [
  {
    number: '01',
    title: 'Musicalité & Harmonie vocale',
    eldarien: 'Lindë & Óma',
    summary: 'Des syllabes fluides héritées du Quenya et du Sindarin.',
    detail:
      'Les mots privilégient les voyelles ouvertes (a, e, i, o, u), les liquides (l, r) et les nasales (m, n), en évitant les heurts consonantiques rudes afin que chaque phrase résonne comme un chant.',
  },
  {
    number: '02',
    title: 'Logique & Simplicité grammaticale',
    eldarien: 'Sanyë-téma',
    summary: 'Zéro exception, zéro genre grammatical, conjugaison invariable.',
    detail:
      'Une seule marque par fonction : pluriel régulier (-i / -r), possessifs collés en suffixe, et 8 formes verbales identiques à toutes les personnes.',
  },
  {
    number: '03',
    title: 'Richesse lexicale modulaire',
    eldarien: 'Quettar-sarma',
    summary: 'Fusion intuitive des racines et emprunts choisis avec hiérarchie.',
    detail:
      'Le lexique unifié s’appuie d’abord sur le Quenya et le Sindarin, puis complète les concepts modernes, épiques ou spatiaux via le Haut Valyrien, le Na’vi, le Dothraki, le Klingon, le Noir Parler et le Sardaukar.',
  },
  {
    number: '04',
    title: 'Écriture calligraphique céleste',
    eldarien: 'Lirë-tengwa',
    summary: '18 consonnes déliées reliées par ligatures et 5 astres vocaliques.',
    detail:
      'Conçue pour la plume souple : les voyelles flottent telles des étoiles au-dessus de la consonne précédente, et les mots débutant par une voyelle reposent sur un support incliné à boucle basse.',
  },
  {
    number: '05',
    title: 'Clarté & Portabilité numérique',
    eldarien: 'Nólë-tanca',
    summary: 'Orthographe unifiée sans balises ni tirets superflus.',
    detail:
      'Les mots composés soudés suivent des règles phonétiques transparentes (chute ou adoucissement du -ë interne en -e-, fusion des voyelles identiques) afin d’être lus, entendus et écrits facilement.',
  },
];

export const PHONETIC_RULES: PhoneticRule[] = [
  {
    symbol: 'u / ú',
    pronunciation: '« ou »',
    description: 'Se prononce toujours [u] comme dans « loup », jamais comme le « u » français.',
    example: 'Lúmë',
    meaning: 'Temps (Loû-mé)',
  },
  {
    symbol: 'c',
    pronunciation: '« k » dur',
    description: 'Toujours dur comme dans « calme », même devant e ou i.',
    example: 'Calma',
    meaning: 'Lumière (Kal-ma)',
  },
  {
    symbol: 'qu',
    pronunciation: '« kw »',
    description: 'Labio-vélaire sonore proche de « quoi » ou « aquatique ».',
    example: 'Quenta',
    meaning: 'Récit (Kwén-ta)',
  },
  {
    symbol: 'ë / ä',
    pronunciation: '« é / a »',
    description: 'Le tréma signale que la voyelle finale est pleinement prononcée et ne reste jamais muette.',
    example: 'Lirë / Ciryä',
    meaning: 'Chant / Navire',
  },
  {
    symbol: 'r',
    pronunciation: '« r » roulé',
    description: 'Vibrant léger à l’avant du palais, proche de l’italien ou de l’espagnol.',
    example: 'Anar',
    meaning: 'Soleil (A-nar)',
  },
  {
    symbol: 'y',
    pronunciation: '« y / i »',
    description: 'Consonne [j] devant une voyelle (vanya), voyelle [i] en fin de syllabe.',
    example: 'Vanya',
    meaning: 'Beau (Van-ya)',
  },
  {
    symbol: 'hr / hl',
    pronunciation: '« r / l » soufflé',
    description: 'En début de mot, h adoucit légèrement la liquide suivante.',
    example: 'Hröa',
    meaning: 'Corps / chair (Ró-a)',
  },
  {
    symbol: 'á, é, í, ó, ú',
    pronunciation: 'Voyelle longue',
    description: 'L’accent aigu allonge la voyelle et attire naturellement l’accent tonique.',
    example: 'Namárië',
    meaning: 'Adieu (Na-má-ri-é)',
  },
];

export const STRESS_RULES = [
  {
    caseLabel: 'Mots de 2 syllabes',
    rule: 'Accent toujours sur la première syllabe.',
    examples: ['Má-ra (bon)', 'Lí-rë (chant)', 'É-len (étoile)'],
  },
  {
    caseLabel: 'Mots de 3 syllabes ou plus',
    rule: 'Accent sur l’avant-dernière syllabe (pénultième).',
    examples: ['Va-nyá-tar (jardinier)', 'Han-ta-lé-nya (ma gratitude)', 'Na-má-ri-ë (adieu)'],
  },
  {
    caseLabel: 'Voyelle longue marquée (á, é, í, ó, ú)',
    rule: 'L’accent aigu indique une tenue double et renforce la cadence.',
    examples: ['Cal-ma-ló-a (année-lumière)', 'Mor-cú-ma (trou noir)', 'Soû-lé (vent)'],
  },
];

export const DERIVATION_AFFIXES: AffixRule[] = [
  {
    affix: '-ië / -më',
    role: 'Suffixe nominal',
    meaning: 'Action, état ou concept abstrait',
    baseWord: 'Mela-',
    baseMeaning: 'aimer',
    derivedWord: 'Melmë',
    derivedMeaning: 'amour',
    pronunciation: 'Mél-mé',
  },
  {
    affix: '-or',
    role: 'Suffixe d’agent',
    meaning: 'Celui ou celle qui accomplit l’action',
    baseWord: 'Túrë',
    baseMeaning: 'victoire / force',
    derivedWord: 'Túror',
    derivedMeaning: 'vainqueur / champion',
    pronunciation: 'Toû-ror',
  },
  {
    affix: '-va',
    role: 'Suffixe adjectival',
    meaning: 'De la nature de, relatif à, rempli de',
    baseWord: 'Alcar',
    baseMeaning: 'gloire',
    derivedWord: 'Alcarva',
    derivedMeaning: 'glorieux',
    pronunciation: 'Al-kar-va',
  },
  {
    affix: '-vë',
    role: 'Suffixe adverbial',
    meaning: 'À la manière de, comme (-ment)',
    baseWord: 'Anwa',
    baseMeaning: 'vrai',
    derivedWord: 'Anwavë',
    derivedMeaning: 'vraiment / en vérité',
    pronunciation: 'An-wa-vé',
  },
  {
    affix: 'ú-',
    role: 'Préfixe négatif',
    meaning: 'Absence, contraire, privation (in- / sans)',
    baseWord: 'Mára',
    baseMeaning: 'bon',
    derivedWord: 'Úmára',
    derivedMeaning: 'mauvais / sombre',
    pronunciation: 'Oû-má-ra',
  },
  {
    affix: '-már / -ndor',
    role: 'Suffixe locatif',
    meaning: 'Lieu, demeure, pays ou édifice dédié',
    baseWord: 'Nólë',
    baseMeaning: 'savoir',
    derivedWord: 'Nólemár',
    derivedMeaning: 'académie / bibliothèque',
    pronunciation: 'Nó-lé-már',
  },
  {
    affix: '-il / -ma',
    role: 'Suffixe instrumental',
    meaning: 'Outil, instrument ou moyen de réalisation',
    baseWord: 'Teca-',
    baseMeaning: 'écrire',
    derivedWord: 'Tecil',
    derivedMeaning: 'plume / pinceau',
    pronunciation: 'Té-kil',
  },
  {
    affix: '-incë',
    role: 'Suffixe diminutif',
    meaning: 'Petit, délicat, version réduite',
    baseWord: 'Lótë',
    baseMeaning: 'fleur',
    derivedWord: 'Lótincë',
    derivedMeaning: 'fleuron / petite fleur',
    pronunciation: 'Ló-tin-ké',
  },
];

export const WELDING_RULES = [
  {
    title: 'Fusion directe des racines',
    example: 'Calma + loa → Calmaloa',
    detail: 'Les deux racines se soudent sans trait d’union afin de former un mot unique fluide.',
  },
  {
    title: 'Adoucissement du -ë devant consonne',
    example: 'Telpë + tië → Telpetië',
    detail: 'Le tréma final disparaît à l’intérieur d’un mot soudé et devient un -e- simple (ex. hantalenya, cuilelma).',
  },
  {
    title: 'Maintien de -e- devant voyelle',
    example: 'Lómë + aiwe → Lómeaiwe',
    detail: 'Pour préserver la lisibilité entre deux racines, -ë devient -e- devant une voyelle au lieu de s’effacer.',
  },
  {
    title: 'Chute des doubles lettres à la jonction',
    example: 'Lómin + anar → Lóminar',
    detail: 'Lorsque deux consonnes ou voyelles identiques se heurtent, on n’en conserve qu’une pour garder la cadence.',
  },
];

export const OFFICIAL_MOTTO: ExampleSentence = {
  title: 'Devise officielle du Manuel',
  eldarien: 'Ciryämën tanina cé viluva mi aelin vanya as batlë',
  pronunciation: 'Kir-ya-méne ta-ni-na ké vi-lou-va mi a-é-line van-ya as bat-lé',
  french: 'Notre vaisseau forgé volera sur un lac lumineux avec honneur.',
  gloss: [
    { token: 'Ciryämën', role: 'Nom + possessif', meaning: 'ciryä (vaisseau) + -mën (notre)' },
    { token: 'tanina', role: 'Participe passé', meaning: 'tana- (forger/créer) + -ina' },
    { token: 'cé', role: 'Conditionnel', meaning: 'particule « si / pourrait »' },
    { token: 'viluva', role: 'Futur', meaning: 'vila- (voler) + -uva' },
    { token: 'mi', role: 'Préposition', meaning: 'dans / sur' },
    { token: 'aelin', role: 'Nom', meaning: 'lac / étang' },
    { token: 'vanya', role: 'Adjectif (après le nom)', meaning: 'beau / lumineux' },
    { token: 'as', role: 'Préposition', meaning: 'avec' },
    { token: 'batlë', role: 'Nom', meaning: 'honneur martial' },
  ],
};

export const EXAMPLE_SENTENCES: ExampleSentence[] = [
  OFFICIAL_MOTTO,
  {
    title: 'Salutation sous les étoiles',
    eldarien: 'Elen síla lúmenn’ omentielvo',
    pronunciation: 'É-lène sí-la loû-mén-no-mén-ti-él-vo',
    french: 'Une étoile brille sur l’heure de notre rencontre.',
    gloss: [
      { token: 'Elen', role: 'Sujet', meaning: 'étoile' },
      { token: 'síla', role: 'Présent (-a)', meaning: 'brille' },
      { token: 'lúmenn’', role: 'Nom élidé', meaning: 'sur l’heure / moment' },
      { token: 'omentielvo', role: 'Nom + possessif', meaning: 'de notre rencontre' },
    ],
  },
  {
    title: 'Vœu de voyage',
    eldarien: 'Calma sila tielya as sívë',
    pronunciation: 'Kal-ma sí-la ti-é-lia as sí-vé',
    french: 'Que la lumière éclaire ton chemin avec paix.',
    gloss: [
      { token: 'Calma', role: 'Sujet', meaning: 'lumière' },
      { token: 'sila', role: 'Présent (-a)', meaning: 'éclaire / brille' },
      { token: 'tielya', role: 'Nom + possessif', meaning: 'ton chemin' },
      { token: 'as sívë', role: 'Complément', meaning: 'avec paix' },
    ],
  },
  {
    title: 'Remerciement solennel',
    eldarien: 'As quanta hantalenya',
    pronunciation: 'As kwan-ta han-ta-lé-nia',
    french: 'Avec toute ma gratitude.',
    gloss: [
      { token: 'As', role: 'Préposition', meaning: 'avec' },
      { token: 'quanta', role: 'Adjectif', meaning: 'entier / plein' },
      { token: 'hantalenya', role: 'Nom + possessif', meaning: 'ma gratitude' },
    ],
  },
];

export const SENTENCE_EXERCISES: SentenceExercise[] = [
  {
    id: 'ex-1',
    frenchPrompt: 'Une belle étoile brille dans le ciel.',
    expectedTokens: ['Elen', 'vanya', 'sila', 'mi', 'menel'],
    distractors: ['morna', 'ú', 'anar'],
    tokenTranslations: {
      Elen: 'étoile',
      vanya: 'belle / beau',
      sila: 'brille',
      mi: 'dans',
      menel: 'ciel',
      morna: 'sombre',
      ú: 'ne… pas',
      anar: 'soleil',
    },
    hint: 'Ordre SVO : Nom + Adjectif (elen vanya) puis verbe au présent.',
    explanation: 'En Eldariën, l’adjectif se place toujours après le nom : « elen vanya » (étoile belle).',
  },
  {
    id: 'ex-2',
    frenchPrompt: 'Nos amis chanteront avec joie.',
    expectedTokens: ['Meldor', 'mën', 'liruva', 'as', 'alassë'],
    distractors: ['liranë', 'ú', 'sívë'],
    tokenTranslations: {
      Meldor: 'amis',
      mën: 'nos / notre',
      liruva: 'chanteront',
      as: 'avec',
      alassë: 'joie',
      liranë: 'chantaient',
      ú: 'ne… pas',
      sívë: 'paix',
    },
    hint: 'Pluriel de meldo → meldor (voyelle + -r) et futur en -uva.',
    explanation: 'Le futur invariable se forme avec -uva sur le radical : liruva (chanteront).',
  },
  {
    id: 'ex-3',
    frenchPrompt: 'Ne crains pas l’ombre.',
    expectedTokens: ['Ú', 'caurëa', 'lómin'],
    distractors: ['anar', 'cé', 'vanya'],
    tokenTranslations: {
      Ú: 'ne… pas',
      caurëa: 'crains',
      lómin: 'ombre',
      anar: 'soleil',
      cé: 'si / pourrait',
      vanya: 'beau / belle',
    },
    hint: 'La négation place simplement « ú » devant le verbe.',
    explanation: 'La particule ú devant le verbe exprime la négation absolue sans modifier la terminaison verbale.',
  },
  {
    id: 'ex-4',
    frenchPrompt: 'Pour apprendre le savoir des livres.',
    expectedTokens: ['An', 'istatë', 'nólë', 'parmar'],
    distractors: ['tanina', 'ú', 'lúmë'],
    tokenTranslations: {
      An: 'pour',
      istatë: 'apprendre',
      nólë: 'savoir',
      parmar: 'livres',
      tanina: 'forgé / créé',
      ú: 'ne… pas',
      lúmë: 'temps',
    },
    hint: 'Infinitif de but : « An » + radical + « -të ». Pluriel de parma → parmar.',
    explanation: 'An istatë traduit « pour apprendre » et le pluriel de parma (voyelle finale) prend -r : parmar.',
  },
];
