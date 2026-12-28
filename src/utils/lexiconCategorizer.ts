import { LEXICON_160, VOCAB_CATEGORIES } from '../data/lexicon160';
import { LexiconEntry, VocabCategory, VocabCategoryId } from '../types/eldarien';

/**
 * 12 catégories thématiques couvrant 100 % du dictionnaire actif (y compris les 2 585+ entrées du CSV).
 * Les 8 catégories d'origine du Manuel sont préservées et complétées par 4 domaines majeurs du grand lexique :
 * Cosmos & Astronomie, Arts, Musique & Savoir, Société, Loi & Échange, Magie, Sacré & Mythes.
 */
export const ALL_VOCAB_CATEGORIES: VocabCategory[] = [
  {
    id: 'pronoms',
    label: 'Pronoms & Relations',
    eldarienName: 'Quettar-yonta',
    description: 'Pronoms personnels, famille, titres, peuples et liens humains',
  },
  {
    id: 'nature',
    label: 'Nature, Faune & Flore',
    eldarienName: 'Kemen & Olvar',
    description: 'Paysages, éléments, animaux, plantes, arbres, minéraux et météo',
  },
  {
    id: 'cosmos',
    label: 'Cosmos & Astronomie',
    eldarienName: 'Menel & Elen',
    description: 'Astres, planètes, constellations, orbites, lumière et espace',
  },
  {
    id: 'temps',
    label: 'Temps & Saisons',
    eldarienName: 'Lúmë & Asar',
    description: 'Cycles du jour, années, saisons, solstices, durées et repères temporels',
  },
  {
    id: 'corps',
    label: 'Corps, Santé & Émotions',
    eldarienName: 'Hröa & Fëa',
    description: 'Anatomie, sens, médecine, cœur, pensée, sentiments et vertus',
  },
  {
    id: 'verbes',
    label: 'Verbes d’action',
    eldarienName: 'Carëa-quettar',
    description: 'Radicaux verbaux et actions essentielles (terminaison en -)',
  },
  {
    id: 'arts',
    label: 'Arts, Musique & Savoir',
    eldarienName: 'Lirë & Nólë',
    description: 'Musique, poésie, langage, sciences, mathématiques, écriture et jeux',
  },
  {
    id: 'societe',
    label: 'Société, Loi & Cité',
    eldarienName: 'Osto & Námë',
    description: 'Justice, diplomatie, commerce, architecture, métiers et vie collective',
  },
  {
    id: 'magie',
    label: 'Magie, Sacré & Mythes',
    eldarienName: 'Aira & Fëanólë',
    description: 'Incantations, oracles, rituels, créatures légendaires et sacré',
  },
  {
    id: 'objets',
    label: 'Objets, SF & Guerre',
    eldarienName: 'Tama & Ohta',
    description: 'Outils, navires, vaisseaux, armes, vêtements, maison et nourriture',
  },
  {
    id: 'adjectifs',
    label: 'Adjectifs, Couleurs & Chiffres',
    eldarienName: 'Vanya & Nótë',
    description: 'Qualités, teintes, dimensions, intensités, états et numération',
  },
  {
    id: 'liaison',
    label: 'Liaison, Formules & Affixes',
    eldarienName: 'Téa-quettar',
    description: 'Prépositions, conjonctions, adverbes, salutations, préfixes et suffixes',
  },
];

// Keep reference to original VOCAB_CATEGORIES unused-free for clarity
export const BASE_CATEGORY_IDS: VocabCategoryId[] = VOCAB_CATEGORIES.map((c) => c.id);

function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[œ]/g, 'oe')
    .replace(/[æ]/g, 'ae')
    .replace(/[’']/g, ' ');
}

function tokenize(input: string): string[] {
  return normalize(input)
    .split(/[^a-z0-9-]+/)
    .filter((t) => t.length > 0);
}

interface KeywordRules {
  id: VocabCategoryId;
  strong: string[];
  medium: string[];
  prefixes?: string[];
}

const THEME_RULES: KeywordRules[] = [
  {
    id: 'cosmos',
    strong: [
      'etoile', 'astre', 'planete', 'orbite', 'galaxie', 'nebuleuse', 'comete',
      'meteore', 'meteorite', 'asteroide', 'constellation', 'zenith', 'nadir',
      'apogee', 'perigee', 'eclipse', 'equinoxe', 'solstice', 'cosmos', 'cosmique',
      'sideral', 'stellaire', 'lunaire', 'solaire', 'celeste', 'firmament',
      'voix lactee', 'voie lactee', 'trou noir', 'sous-espace', 'espace', 'vide spatial',
      'lune', 'soleil', 'ciel', 'radiation', 'rayonnement', 'telescope', 'astrolabe',
      'astronomie', 'astronomique', 'gravite', 'gravitation', 'satellite', 'orbite',
      'aurore boreale', 'aurore', 'crepuscule celeste', 'sphere armillaire', 'gnomon',
      'planetaire', 'interstellaire', 'vaisseau spatial', 'hyperespace', 'constell',
      'uranium', 'plasma', 'photon', 'pulsar', 'quasar', 'nova', 'supernova',
      'horizon celeste', 'voute', 'etoilee', 'jupiter', 'mars', 'venus', 'saturne',
    ],
    medium: [
      'rayon', 'lumiere', 'eclat', 'brillant', 'clarte', 'lueur', 'scintill',
      'etincelle', 'cosmos', 'univers', 'monde', 'orbiter', 'halo', 'spectre',
      'energie', 'champ de force', 'atmosphere', 'ozone', 'meteor', 'ciel',
      'nuage cosmique', 'vide', 'infini', 'astrale', 'astral',
    ],
  },
  {
    id: 'magie',
    strong: [
      'magie', 'magique', 'sorcier', 'sorciere', 'sorcellerie', 'mage', 'pyromancien',
      'necromanc', 'oracle', 'devin', 'prophetie', 'prophete', 'incantation', 'formule magique',
      'sortilege', 'enchantement', 'enchanter', 'envouter', 'malefice', 'malediction', 'benediction',
      'rituel', 'rite', 'ceremonie', 'sacre', 'divin', 'divinite', 'dieu', 'deesse',
      'temple', 'sanctuaire', 'autel', 'priere', 'cantique', 'hymne', 'ange', 'angelique',
      'demoniaque', 'fantome', 'spectre', 'revenant', 'mythologie', 'mythique',
      'dragon', 'phoenix', 'phenix', 'licorne', 'griffon', 'fee', 'elfe',
      'rune', 'talisman', 'amulette', 'grimoire', 'alchimie', 'alchimiste', 'potion',
      'elixir', 'mandragore', 'miracle', 'sacree', 'immortel', 'eternite',
      'destin', 'destinee', 'augure', 'presage', 'mysticisme', 'mystique',
      'religieux', 'religion', 'culte', 'pretresse', 'pretre', 'druide', 'chaman',
      'relique', 'totem', 'flamme sacree', 'benir', 'maudire', 'invoquer', 'conjurer',
      'aura', 'mana', 'ether', 'clairvoyance', 'telepathie', 'metamorphose', 'illusion',
      'valar', 'maia', 'ainur', 'infernal', 'paradis', 'enfer', 'neant',
    ],
    medium: [
      'saint', 'benie', 'beni', 'mystere', 'secret', 'cache', 'ombre', 'lumineux',
      'ancien', 'prodig', 'merveill', 'enchantement', 'vener', 'sacrif', 'croyance',
      'foi', 'serment', 'vow', 'symbole sacre', 'feu sacre', 'dracarys', 'pyrom',
    ],
  },
  {
    id: 'arts',
    strong: [
      'musique', 'musical', 'chant', 'chanson', 'melodie', 'harmonie', 'rythme', 'cadence',
      'note', 'accord', 'symphonie', 'flute', 'harpe', 'luth', 'cithare', 'lyre',
      'tambour', 'cor', 'trompette', 'violon', 'cloche', 'voix', 'choeur', 'ballade',
      'poeme', 'poesie', 'poete', 'barde', 'menestrel', 'vers', 'strophe', 'rime',
      'litterature', 'livre', 'manuscrit', 'parchemin', 'rouleau', 'bibliotheque',
      'ecriture', 'calligraphie', 'alphabet', 'lettre', 'glyphe', 'tengwa', 'plume',
      'encre', 'encrier', 'peinture', 'peintre', 'tableau', 'dessin', 'sculpture',
      'statue', 'gravure', 'art', 'artiste', 'artisan', 'artisanat', 'danse', 'theatre',
      'langue', 'langage', 'mot', 'phrase', 'grammaire', 'syntaxe', 'dictionnaire',
      'traduction', 'dialecte', 'discours', 'recit', 'histoire', 'chronique', 'fable',
      'science', 'savoir', 'connaissance', 'philosophie', 'sagesse', 'erudit', 'etude',
      'academie', 'ecole', 'universite', 'mathematique', 'geometrie', 'triangle',
      'carre', 'cercle', 'cylindre', 'sphere', 'cone', 'pyramide', 'pentagramme',
      'addition', 'soustraction', 'multiplication', 'division', 'nombre', 'chiffre',
      'calcul', 'equation', 'angle', 'surface', 'volume', 'mesure', 'symetrie',
      'acoustique', 'resonance', 'optique', 'logique', 'theorie', 'hypothese', 'experience',
      'jeu', 'echecs', 'de', 'score', 'points', 'enigme', 'devinette', 'tableau',
      'diagramme', 'carte', 'atlas', 'cartographie', 'enseignement', 'lecon', 'maitre',
      'trophees', 'trophee', 'coupe', 'medaille', 'fresque', 'mosaique', 'orchestre',
      'sonate', 'refrain', 'couplet', 'octave', 'timbre', 'echo', 'sonore', 'son',
      'pinceau', 'palette', 'toile', 'brosse', 'melodique', 'lyrique', 'epopee',
      'signe', 'symbole', 'indice', 'code', 'chiffrement', 'alphabetique', 'pagination',
    ],
    medium: [
      'savant', 'lecture', 'texte', 'page', 'chapitre', 'titre', 'ecrire', 'lire',
      'beaute', 'style', 'forme', 'figure', 'motif', 'ornement', 'decor', 'couleur',
      'instrument', 'corde', 'ton', 'grave', 'aigu', 'doux', 'resonance', 'verite',
      'pensee', 'idee', 'memoire', 'souvenir', 'lecons', 'education', 'culture',
    ],
  },
  {
    id: 'societe',
    strong: [
      'loi', 'legal', 'justice', 'juge', 'tribunal', 'proces', 'audience', 'sentence',
      'verdict', 'crime', 'faute', 'delit', 'sanction', 'peine', 'punition', 'chatiment',
      'amende', 'prison', 'cachot', 'accusation', 'innocent', 'coupable', 'temoin',
      'avocat', 'serment', 'contrat', 'traite', 'alliance', 'accord commercial', 'pacte',
      'diplomatie', 'ambassade', 'ambassadeur', 'negociation', 'politique', 'conseil',
      'senat', 'assemblee', 'parlement', 'gouvernement', 'ministere', 'empire',
      'royaume', 'cite', 'ville', 'village', 'hameau', 'bourg', 'capitale', 'quartier',
      'urbanisme', 'rue', 'place', 'marche', 'bazar', 'port', 'quai', 'pont', 'route',
      'chemin', 'sentier', 'carrefour', 'frontiere', 'limite', 'territoire', 'province',
      'region', 'pays', 'nation', 'patrie', 'commerce', 'marchand', 'negociant',
      'caravane', 'boutique', 'magasin', 'monnaie', 'piece', 'or', 'argent', 'tresor',
      'richesse', 'fortune', 'taxe', 'impot', 'tribut', 'prix', 'valeur', 'salaire',
      'dette', 'banque', 'balance', 'poids', 'echange', 'vente', 'achat', 'economie',
      'architecture', 'palais', 'chateau', 'citadelle', 'forteresse', 'tour', 'muraille',
      'rempart', 'colonne', 'pilier', 'arche', 'voute', 'arcade', 'escalier', 'balcon',
      'fenetre', 'porte', 'toit', 'maison', 'demeure', 'auberge', 'taverne', 'atelier',
      'forge', 'moulin', 'grenier', 'puits', 'fontaine', 'monument', 'obelisque',
      'statut', 'rang', 'couronne', 'trone', 'sceptre', 'dynastie', 'heritier', 'noble',
      'noblesse', 'cour', 'honneur', 'gloire', 'renommee', 'paix', 'treve', 'exil',
      'esclave', 'serviteur', 'metier', 'profession', 'guild', 'guilde', 'communaute',
      'fete', 'banquet', 'festival', 'election', 'vote', 'droit', 'devoir', 'regle',
      'charte', 'decret', 'edit', 'ordre', 'discipline', 'autorite', 'souverainete',
      'propriete', 'possession', 'heritage', 'frontiere', 'douane', 'recensement',
      'impots', 'emprunt', 'credit', 'coutume', 'tradition', 'culturel', 'civique',
      'citoyen', 'sujet', 'population', 'foule', 'societe', 'classe', 'caste',
    ],
    medium: [
      'batiment', 'edifice', 'construction', 'pierre', 'marbre', 'brique', 'cité',
      'office', 'officiel', 'public', 'prive', 'etat', 'chef', 'guide', 'dirigeant',
      'groupe', 'equipe', 'assemblage', 'reunion', 'rencontre', 'accueil', 'hospital',
      'voyage', 'route', 'passage', 'sejour', 'asile', 'refuge', 'abri', 'camp',
    ],
  },
  {
    id: 'pronoms',
    strong: [
      'pronom', 'je / moi', 'tu / toi', 'il / elle', 'nous', 'vous', 'ils / elles',
      'moi', 'toi', 'lui', 'eux', 'mien', 'tien', 'sien', 'notre', 'votre', 'leur',
      'qui', 'quelqu un', 'personne', 'chacun', 'aucun', 'rien', 'tout le monde',
      'pere', 'mere', 'frere', 'soeur', 'fils', 'fille', 'enfant', 'bebe', 'parent',
      'famille', 'ancetre', 'aieul', 'grand-pere', 'grand-mere', 'oncle', 'tante',
      'cousin', 'neveu', 'niece', 'epoux', 'epouse', 'mari', 'femme', 'fiance',
      'ami', 'amie', 'compagnon', 'camarade', 'allie', 'ennemi', 'adversaire', 'rival',
      'roi', 'reine', 'prince', 'princesse', 'empereur', 'imperatrice', 'seigneur',
      'dame', 'duc', 'comte', 'baron', 'chevalier', 'heros', 'champion', 'guerrier',
      'soldat', 'garde', 'capitaine', 'commandant', 'general', 'amiral', 'officier',
      'voyageur', 'pelerin', 'eclaireur', 'pisteur', 'rodeur', 'chasseur', 'pecheur',
      'berger', 'fermier', 'laboureur', 'bucheron', 'forgeron', 'marin', 'matelot',
      'navigateur', 'pilote', 'medecin', 'guerisseur', 'sage', 'vieillard', 'jeune',
      'adulte', 'homme', 'humain', 'mortel', 'peuple', 'tribu', 'clan', 'race',
      'etranger', 'hote', 'invite', 'voisin', 'inconnu', 'messager', 'heraut',
      'espion', 'voleur', 'pirate', 'brigand', 'assassin', 'prisonnier', 'otage',
      'orphelin', 'veuve', 'veuf', 'jumeau', 'ainé', 'cadet', 'descendant', 'lignee',
      'maitre', 'disciple', 'eleve', 'apprenti', 'compagnie', 'fraternite', 'confrerie',
      'cavalier', 'archer', 'lancier', 'sentinelle', 'vigie', 'gardien', 'protecteur',
    ],
    medium: [
      'membre', 'individu', 'etre', 'personnage', 'figure', 'titre', 'nom propre',
      'gendre', 'bru', 'beau-pere', 'belle-mere', 'partenaire', 'camaraderie',
    ],
  },
  {
    id: 'corps',
    strong: [
      'corps', 'tete', 'crane', 'cerveau', 'visage', 'face', 'front', 'tempe',
      'oeil', 'yeux', 'paupiere', 'cil', 'sourcil', 'nez', 'narine', 'joue', 'bouche',
      'levre', 'dent', 'langue (anatomie)', 'menton', 'machoire', 'barbe', 'moustache',
      'oreille', 'cou', 'gorge', 'nuque', 'epaule', 'bras', 'coude', 'avant-bras',
      'poignet', 'main', 'paume', 'doigt', 'pouce', 'ongle', 'poing', 'torse',
      'poitrine', 'sein', 'cote', 'dos', 'colonne vertebrale', 'taille', 'hanche',
      'ventre', 'estomac', 'nombril', 'jambe', 'cuisse', 'genou', 'mollet', 'cheville',
      'pied', 'talon', 'orteil', 'peau', 'chair', 'muscle', 'os', 'squelette', 'sang',
      'veine', 'artere', 'coeur', 'poumon', 'foie', 'rein', 'nerf', 'souffle',
      'respiration', 'larme', 'sueur', 'salive', 'cheveu', 'chevelure', 'crin',
      'corne', 'aile', 'plume', 'griffe', 'queue', 'museau', 'bec', 'nageoire', 'ecaille',
      'sante', 'maladie', 'fievre', 'douleur', 'blessure', 'plaie', 'cicatrice',
      'symptome', 'tou', 'toux', 'rhume', 'poison', 'venin', 'remede', 'medicament',
      'baume', 'onguent', 'pansement', 'guerison', 'soin', 'medecine', 'anatomie',
      'sommeil', 'reve', 'cauchemar', 'fatigue', 'faim', 'soif', 'frisson', 'vertige',
      'nausee', 'paralysie', 'aveugle', 'sourd', 'muet', 'boiteux', 'naissance', 'mort',
      'joie', 'bonheur', 'allegresse', 'felicite', 'plaisir', 'amour', 'tendresse',
      'affection', 'amitie', 'compassion', 'pitie', 'empathie', 'gratitude', 'reconnaissance',
      'espoir', 'esperance', 'confiance', 'courage', 'bravoure', 'audace', 'fierte',
      'orgueil', 'dignite', 'respect', 'admiration', 'emerveillement', 'serenite',
      'tranquillite', 'calme', 'souhait', 'desir', 'envie', 'passion', 'enthousiasme',
      'tristesse', 'chagrin', 'peine', 'melancolie', 'nostalgie', 'deuil', 'souffrance',
      'angoisse', 'anxiete', 'peur', 'crainte', 'terreur', 'effroi', 'panique', 'horreur',
      'colere', 'rage', 'fureur', 'haine', 'mecontentement', 'jalousie', 'envie',
      'honte', 'remords', 'regret', 'culpabilite', 'ennui', 'solitude', 'desespoir',
      'doute', 'soupcon', 'mefiance', 'curiosite', 'surprise', 'etonnement', 'emotion',
      'sentiment', 'humeur', 'caractere', 'conscience', 'volonte', 'intellect', 'esprit',
      'intuition', 'instinct', 'temperament', 'sens', 'vue', 'ouie', 'odorat', 'gout',
      'toucher', 'perception', 'sensation', 'sourire', 'rire', 'pleur', 'sanglot',
      'soupir', 'baiser', 'etreinte', 'caresse', 'geste', 'regard', 'allure', 'posture',
      'force', 'vigueur', 'vitalite', 'endurance', 'agilite', 'adresse', 'dexterite',
      'lenteur', 'vieillesse', 'jeunesse', 'vie', 'existence', 'respir', 'battement',
      'pouls', 'cicatr', 'infirmite', 'handicap', 'contagion', 'epidemie', 'antidote',
      'mental', 'psychique', 'panse', 'mordre', 'frissonner',
    ],
    medium: [
      'organe', 'membre', 'bless', 'souffr', 'senti', 'moral', 'vertu', 'vice',
      'pensee', 'rever', 'dormir', 'eveiller', 'repos', 'fatigue', 'faim', 'soif',
      'pleurs', 'cris', 'voix', 'salutation affective',
    ],
  },
  {
    id: 'temps',
    strong: [
      'temps', 'heure', 'minute', 'seconde', 'instant', 'moment', 'duree', 'periode',
      'intervalle', 'delai', 'echeance', 'pause', 'attente', 'jour', 'journee', 'nuit',
      'matin', 'matinee', 'midi', 'apres-midi', 'soir', 'soiree', 'minuit', 'aube',
      'aurore', 'crepuscule', 'point du jour', 'lever du soleil', 'coucher du soleil',
      'semaine', 'mois', 'an', 'annee', 'decennie', 'siecle', 'millenaire', 'ere',
      'age', 'epoque', 'saison', 'printemps', 'ete', 'automne', 'hiver', 'calendrier',
      'date', 'anniversaire', 'horloge', 'sablier', 'cadran', 'chronologie', 'rythme temporel',
      'passe', 'present', 'futur', 'avenir', 'hier', 'aujourd hui', 'demain', 'avant-hier',
      'apres-demain', 'bientot', 'tard', 'tot', 'avance', 'retard', 'frequence',
      'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche',
      'janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout',
      'septembre', 'octobre', 'novembre', 'decembre', 'cycle', 'renouveau', 'fin',
      'debut', 'commencement', 'naissance du jour', 'veille', 'lendemain', 'eternel',
      'ephemere', 'temporaire', 'provisoire', 'permanent', 'toujours', 'jamais',
      'souvent', 'parfois', 'rarement', 'autrefois', 'jadis', 'naguere', 'desormais',
      'encore', 'deja', 'enfin', 'pendant', 'durant', 'jusqu a', 'apres', 'avant',
      'simultan', 'continu', 'successif', 'alternance', 'tempo', 'saisonnier',
      'nocturne', 'diurne', 'mensuel', 'annuel', 'hebdomadaire', 'quotidien',
      'horaire', 'chronometre', 'clepsydre', 'longue nuit', 'nouvel an', 'reveillon',
    ],
    medium: [
      'anciennete', 'jeune temps', 'momentane', 'rapidite', 'vitesse', 'lenteur',
      'matinal', 'vesperal', 'tardif', 'precoce', 'longtemps', 'bref', 'court',
    ],
  },
  {
    id: 'nature',
    strong: [
      'arbre', 'foret', 'bois', 'bosquet', 'clairiere', 'taillis', 'branche', 'rameau',
      'feuille', 'feuillage', 'racine', 'tronc', 'ecorce', 'seve', 'bourgeon', 'epine',
      'fleur', 'petale', 'corolle', 'pollen', 'nectar', 'bouquet', 'herbe', 'prairie',
      'pelouse', 'mousse', 'fougere', 'lichen', 'liane', 'plante', 'vegetal', 'buisson',
      'haie', 'roseau', 'jonc', 'algue', 'champignon', 'graine', 'semence', 'fruit',
      'baie', 'noix', 'gland', 'pomme', 'poire', 'cerise', 'raisin', 'vigne', 'ble',
      'orge', 'avoine', 'moisson', 'recolte', 'champ', 'verger', 'jardin', 'terroir',
      'chenes', 'chene', 'pin', 'sapin', 'cedre', 'saule', 'bouleau', 'fresne', 'frene',
      'orme', 'hetre', 'tilleul', 'erable', 'if', 'cypre', 'laurier', 'olivier',
      'rose', 'lys', 'lis', 'lotus', 'violette', 'muguet', 'orchidee', 'millepertuis',
      'lavande', 'menthe', 'thym', 'sauge', 'ronce', 'chardon', 'ortie', 'trefle',
      'marguerite', 'coquelicot', 'iris', 'jasmin', 'lilas', 'bruyere', 'pissenlit',
      'animal', 'bete', 'fauve', 'mammifere', 'oiseau', 'aigle', 'faucon', 'hibou',
      'chouette', 'corbeau', 'corneille', 'cygne', 'colombe', 'pigeon', 'hirondelle',
      'rossignol', 'merle', 'alouette', 'moineau', 'canard', 'oie', 'paon', 'grue',
      'heron', 'mouette', 'albatros', 'cheval', 'poney', 'jument', 'etalon', 'poulain',
      'cerf', 'biche', 'faon', 'el', 'elan', 'renne', 'loup', 'louve', 'renard',
      'ours', 'lion', 'tigre', 'panthere', 'leopard', 'lynx', 'chat', 'chien', 'molosse',
      'sanglier', 'porc', 'cochon', 'mouton', 'brebis', 'agneau', 'belier', 'chevre',
      'bouc', 'vache', 'taureau', 'boeuf', 'veau', 'ane', 'mulet', 'lievre', 'lapin',
      'ecureuil', 'herisson', 'blaireau', 'loutre', 'castor', 'rat', 'souris', 'taupe',
      'chauve-souris', 'baleine', 'dauphin', 'phoque', 'requin', 'poisson', 'truite',
      'saumon', 'carpe', 'anguille', 'pieuvre', 'crabe', 'homard', 'coquillage', 'perle',
      'tortue', 'grenouille', 'crapaud', 'serpent', 'vipere', 'lezard', 'crocodile',
      'insecte', 'abeille', 'guepe', 'bourdon', 'papillon', 'libellule', 'fourmi',
      'scarabee', 'cigale', 'grillon', 'sauterelle', 'mouche', 'moustique', 'araignee',
      'escargot', 'ver', 'chenille', 'miel', 'cire', 'nid', 'terrier', 'taniere',
      'eau', 'mer', 'ocean', 'vague', 'maree', 'ecume', 'flots', 'courant', 'lac',
      'etang', 'mare', 'lagune', 'fleuve', 'riviere', 'ruisseau', 'torrent', 'cascade',
      'chute d eau', 'source', 'nappe', 'marais', 'marecage', 'tourbiere', 'glacier',
      'iceberg', 'banquise', 'haut-fond', 'banc de sable', 'abysse', 'fosse oceanique',
      'ile', 'ilot', 'archipel', 'peninsule', 'cap', 'baie', 'golfe', 'crique', 'fjord',
      'plage', 'rivage', 'cote', 'greve', 'falaise', 'dune', 'recif', 'corail',
      'terre', 'sol', 'boue', 'argile', 'sable', 'poussiere', 'limon', 'terreau',
      'montagne', 'mont', 'sommet', 'pic', 'cime', 'col', 'crete', 'versant', 'pente',
      'colline', 'butte', 'vallee', 'vallon', 'gorge', 'ravin', 'canyon', 'fosse',
      'trou', 'gouffre', 'abime', 'caverne', 'grotte', 'sousterre', 'volcan', 'lave',
      'magma', 'cendre', 'plaine', 'steppe', 'savane', 'desert', 'oasis', 'toundra',
      'paysage', 'contree', 'horizon', 'relief', 'pierre', 'roche', 'rocher', 'caillou',
      'galet', 'granit', 'basalte', 'marbre', 'calcaire', 'ardoise', 'silex', 'cristal',
      'quartz', 'diamant', 'rubis', 'saphir', 'emeraude', 'amethyste', 'opale', 'jade',
      'agate', 'onyx', 'topaze', 'grenat', 'beryl', 'gemme', 'joyau', 'pierre de lune',
      'mineral', 'minerai', 'metal', 'fer', 'acier', 'cuivre', 'bronze', 'etain',
      'plomb', 'zinc', 'or (metal)', 'argent (metal)', 'platine', 'mithril', 'mercure',
      'soufre', 'sel', 'charbon', 'houille', 'craie', 'gypse', 'argile',
      'vent', 'brise', 'souffle', 'bourrasque', 'rafale', 'ouragan', 'cyclone', 'tornade',
      'tempete', 'orage', 'foudre', 'eclair', 'tonnerre', 'pluie', 'averse', 'bruine',
      'crachin', 'grele', 'givre', 'gelee', 'neige', 'flocon', 'avalanche', 'blizzard',
      'brouillard', 'brume', 'vapeur', 'nuee', 'nuage', 'stratus', 'cumulus', 'cirrus',
      'arc-en-ciel', 'rosee', 'chaleur', 'froid', 'gel', 'degel', 'secheresse', 'climat',
      'meteo', 'inondation', 'crue', 'feu', 'flamme', 'braise', 'fumee', 'etincelle',
      'incendie', 'chaleur', 'air', 'atmosphere', 'accalmie', 'embellie', 'nature',
      'faune', 'flore', 'ecologie', 'habitat', 'biotope', 'ecosysteme', 'agricultur',
      'culture de la terre', 'bassin', 'estuaire', 'delta', 'confluence', 'source',
      'troupeau', 'meute', 'essaim', 'vol d oiseaux', 'migration', 'hibernation',
      'sabot', 'pelage', 'fourrure', 'ivoire', 'patte', 'gorge (nature)', 'abreuvoir',
      'canopee', 'sous-bois', 'clairiere', 'litiere', 'rhizome', 'bulbe', 'tige',
      'feuillu', 'conifere', 'palmier', 'bambou', 'cactus', 'algues', 'coraux',
    ],
    medium: [
      'sauvage', 'terrestre', 'marin', 'aquatique', 'aerien', 'forestier', 'fluvial',
      'rural', 'champetre', 'montagnard', 'littoral', 'mineral', 'vegetal', 'boise',
      'humide', 'pluvieux', 'neigeux', 'venteux', 'orageux', 'brumeux', 'ensoleille',
      'fertile', 'aride', 'desertique', 'rocheux', 'sablonneux', 'boueux', 'profond',
      'marecageux', 'glace', 'gelee', 'fleurir', 'pousser', 'germer',
    ],
  },
  {
    id: 'objets',
    strong: [
      'arme', 'epee', 'lame', 'dague', 'poignard', 'couteau', 'hache', 'marteau',
      'masse', 'lance', 'pique', 'hallebarde', 'arc', 'fleche', 'carquois', 'arbalete',
      'fronde', 'fouet', 'baton', 'bouclier', 'ecu', 'armure', 'cuirasse', 'cotte',
      'heau', 'heaume', 'casque', 'gantelet', 'jambiere', 'botte', 'bataille', 'guerre',
      'combat', 'duel', 'assaut', 'siege', 'embuscade', 'catapulte', 'belier (arme)',
      'canon', 'poudre', 'bombe', 'explosif', 'bouclier energetique', 'laser', 'torpille',
      'navire', 'bateau', 'vaisseau', 'barque', 'chaloupe', 'galere', 'caravelle',
      'voile', 'mat', 'proue', 'poupe', 'gouvernail', 'ancre', 'rame', 'aviron',
      'coque', 'pont (navire)', 'cabine', 'radeau', 'canoe', 'pirogue', 'flotte',
      'chariot', 'char', 'carrosse', 'charrette', 'traneau', 'traineau', 'selle',
      'bride', 'etrier', 'fer a cheval', 'roue', 'essieu', 'rouage', 'engrenage',
      'reacteur', 'moteur', 'propulseur', 'accelerateur', 'generateur', 'machine',
      'automate', 'robot', 'ordinateur', 'console', 'ecran', 'antenne', 'radar',
      'sonar', 'capteur', 'senseur', 'detecteur', 'alarme', 'alerte', 'sirene',
      'signal', 'batterie', 'cable', 'fil', 'circuit', 'reservoir', 'reserve d air',
      'oxygene', 'carburant', 'energie', 'turbine', 'helice', 'fuselage', 'soute',
      'sas', 'cockpit', 'passerelle', 'bouclier def', 'teleport', 'communicateur',
      'scanner', 'holo', 'laser', 'plasma', 'android', 'cyborg', 'station', 'dock',
      'outil', 'instrument', 'marteau', 'enclume', 'tenaille', 'pince', 'scie', 'rabot',
      'lime', 'foret', 'vrille', 'clou', 'vis', 'ecrou', 'boulon', 'pelle', 'pioche',
      'houe', 'rateau', 'faux', 'faucille', 'charrue', 'bêche', 'ciseaux', 'aiguille',
      'epingle', 'fuseau', 'metier a tisser', 'navette', 'corde', 'ficelle', 'chaine',
      'maillon', 'noeud', 'crochet', 'cle', 'serrure', 'verrou', 'cadenas', 'charniere',
      'lampe', 'lanterne', 'torche', 'bougie', 'chandelle', 'chandelier', 'phare',
      'brasero', 'foyer', 'cheminee', 'poele', 'four', 'chaudron', 'marmite', 'casserole',
      'poele', 'broche', 'assiette', 'plat', 'bol', 'ecuelle', 'coupe', 'gobelet',
      'verre', 'tasse', 'pichet', 'carafe', 'cruche', 'amphore', 'tonneau', 'barrique',
      'outre', 'fiole', 'flacon', 'bouteille', 'vase', 'urne', 'cuillere', 'fourchette',
      'couteau de table', 'panier', 'corbeille', 'sac', 'besace', 'bissac', 'coffre',
      'caisse', 'boite', 'malle', 'etagere', 'armoire', 'table', 'chaise', 'tabouret',
      'banc', 'fauteuil', 'lit', 'couche', 'matelas', 'oreiller', 'coussin', 'couverture',
      'drap', 'tapis', 'tapisserie', 'rideau', 'miroir', 'peigne', 'brosse', 'savon',
      'vetement', 'habit', 'robe', 'tunique', 'chemise', 'pantalon', 'manteau', 'cape',
      'capuche', 'chapeau', 'coiffe', 'couronne', 'diademe', 'voile', 'echarpe',
      'ceinture', 'boucle', 'gant', 'moufle', 'chaussette', 'chaussure', 'sandale',
      'soulier', 'tissu', 'toile', 'drap', 'laine', 'lin', 'soie', 'coton', 'velours',
      'cuir', 'fil d or', 'bijou', 'bague', 'anneau', 'bracelet', 'collier', 'pendentif',
      'broche', 'boucle d oreille', 'perle', 'parure', 'monnaie',
      'nourriture', 'mets', 'repas', 'pain', 'miche', 'galette', 'gateau', 'tarte',
      'patisserie', 'soupe', 'potage', 'bouillon', 'ragout', 'viande', 'roti', 'jambon',
      'fromage', 'beurre', 'creme', 'lait', 'oeuf', 'farine', 'sucre', 'epice',
      'poivre', 'cannelle', 'vin', 'biere', 'hydromel', 'cidre', 'jus', 'infusion',
      'the', 'cafe', 'boisson', 'festin', 'provision', 'ration', 'lembas',
      'objet', 'ustensile', 'equipement', 'materiel', 'bagage', 'fardeau', 'charge',
      'colis', 'paquet', 'baril', 'seau', 'bassine', 'balai', 'chiffon', 'serpilliere',
      'parapluie', 'ombrelle', 'canne', 'bequille', 'jouet', 'poupee', 'balle', 'toupie',
      'klingon', 'propulsion', 'bouclier deflecteur', 'coque de vaisseau', 'torpille',
      'alliage', 'metallurgie', 'banniere', 'etendard', 'drapeau', 'enseigne', 'embleme',
      'blason', 'armoiries', 'medaillon', 'cachet', 'sceau', 'timbre',
    ],
    medium: [
      'recipient', 'contenant', 'metal travaille', 'outil', 'bois travaille', 'toile',
      'armement', 'militaire', 'naval', 'aeronef', 'technologie', 'technique', 'mecanique',
      'appareil', 'dispositif', 'element de bord', 'meuble', 'mobilier', 'cuisine',
      'vetir', 'porter', 'manger', 'boire', 'cuisiner', 'tissu', 'acier',
      'dothraki', 'munition', 'artefact', 'engin', 'instrument technique',
    ],
  },
  {
    id: 'adjectifs',
    strong: [
      'couleur', 'teinte', 'nuance', 'blanc', 'blanche', 'noir', 'noire', 'gris', 'grise',
      'rouge', 'vermeil', 'ecarlate', 'cramoisi', 'rose', 'orange', 'jaune', 'dore',
      'or (couleur)', 'vert', 'verte', 'emeraude', 'bleu', 'bleue', 'azur', 'cobalt',
      'indigo', 'violet', 'pourpre', 'brun', 'marron', 'beige', 'pale', 'clair',
      'sombre', 'fonce', 'terne', 'vif', 'vive', 'brillant', 'eclatant', 'radieux',
      'resplendissant', 'argente', 'argentee', 'cuivre', 'ebene', 'ivoire', 'translucide',
      'transparent', 'opaque', 'irise', 'multicolore', 'bigarre', 'tachete', 'raye',
      'chiffre', 'nombre', 'zero', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six',
      'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'vingt', 'cent', 'mille',
      'million', 'premier', 'deuxieme', 'second', 'troisieme', 'dernier', 'moitie',
      'demi', 'double', 'triple', 'quart', 'tiers', 'paire', 'dizaine', 'centaine',
      'grand', 'petit', 'haut', 'bas', 'long', 'court', 'large', 'etroit', 'epais',
      'mince', 'fin', 'gros', 'maigre', 'lourd', 'leger', 'profond', 'plat', 'rond',
      'carre', 'pointu', 'aigu', 'tranchant', 'emousse', 'lisse', 'rugueux', 'rude',
      'doux', 'dur', 'mou', 'ferme', 'souple', 'rigide', 'fragile', 'solide', 'robuste',
      'fort', 'faible', 'frele', 'puissant', 'impuissant', 'geant', 'immense', 'vaste',
      'enorme', 'colossal', 'minuscule', 'infime', 'beau', 'belle', 'joli', 'laid',
      'hideux', 'gracieux', 'elegant', 'noble', 'majestueux', 'sublime', 'splendide',
      'magnifique', 'merveilleux', 'bon', 'bonne', 'mauvais', 'mechant', 'cruel',
      'gentil', 'bienveillant', 'juste', 'injuste', 'vrai', 'faux', 'exact', 'errone',
      'pur', 'impur', 'propre', 'sale', 'neuf', 'nouveau', 'vieux', 'ancien', 'antique',
      'moderne', 'frais', 'fane', 'jeune', 'age', 'rapide', 'vite', 'lent', 'prompt',
      'agile', 'leste', 'adroit', 'maladroit', 'chaud', 'froid', 'tiede', 'glace',
      'brulant', 'sec', 'humide', 'mouille', 'plein', 'vide', 'riche', 'pauvre',
      'abondant', 'rare', 'frequent', 'commun', 'unique', 'seul', 'solitaire',
      'ensemble', 'nombreux', 'peu', 'beaucoup', 'assez', 'trop', 'libre', 'captif',
      'ouvert', 'ferme', 'proche', 'lointain', 'hautain', 'humble', 'modeste', 'fier',
      'brave', 'lache', 'sage', 'fou', 'sensible', 'insensible', 'calme', 'agite',
      'paisible', 'tranquille', 'silencieux', 'bruyant', 'grave', 'solennel', 'serieux',
      'gai', 'joyeux', 'heureux', 'malheureux', 'triste', 'sombre', 'sinistre', 'terrible',
      'horrible', 'effrayant', 'dangereux', 'sur', 'prudent', 'temeraire', 'fidele',
      'infidele', 'loyal', 'traitre', 'honnete', 'sincere', 'menteur', 'genereux',
      'avare', 'doux', 'amer', 'acide', 'aigre', 'sucre', 'sale', 'epice', 'piquant',
      'parfume', 'fétide', 'savoureux', 'delicieux', 'infame', 'odieux', 'admirable',
      'remarquable', 'exceptionnel', 'ordinaire', 'bizarre', 'etrange', 'insolite',
      'mysterieux', 'secret', 'cache', 'visible', 'invisible', 'evident', 'obscur',
      'facile', 'difficile', 'simple', 'complexe', 'utile', 'inutile', 'necessaire',
      'superflu', 'possible', 'impossible', 'certain', 'incertain', 'probable',
      'entier', 'complet', 'incomplet', 'parfait', 'imparfait', 'egal', 'inegal',
      'meme', 'different', 'semblable', 'pareil', 'autre', 'contraire', 'oppose',
      'actif', 'passif', 'vivant', 'mort', 'mortel', 'malade', 'sain', 'blond', 'brun',
      'roux', 'chauve', 'poilu', 'droit', 'gauche', 'courbe', 'tordu', 'incline',
      'vertical', 'horizontal', 'diagonal', 'parallele', 'perpendiculaire', 'creux',
      'bossu', 'gonfle', 'effile', 'massif', 'compact', 'dense', 'epars', 'serre',
      'relache', 'tendu', 'stable', 'instable', 'fixe', 'mobile', 'muable', 'constant',
      'variable', 'froid', 'glaciale', 'torride', 'douce', 'affame', 'assoiffe',
      'endormi', 'eveille', 'fatigue', 'repose', 'ivre', 'sobre', 'fougueux', 'docile',
    ],
    medium: [
      'qualite', 'etat', 'dimension', 'taille', 'caracteristique', 'qui est',
      'qui n est pas', 'de couleur', 'tres grand', 'tres petit', 'sans force',
    ],
  },
  {
    id: 'liaison',
    strong: [
      'preposition', 'conjonction', 'adverbe', 'interjection', 'particule', 'prefixe',
      'suffixe', 'pronom relatif', 'determinant', 'article', 'interrogatif', 'negation',
      'salutation', 'adieu', 'formule de', 'au revoir', 'bonjour', 'bonsoir', 'bonne nuit',
      'bienvenue', 'merci', 'pardon', 'excusez', 'felicitations', 'bravo', 'a bientot',
      'a votre sante', 'sante', 'oui', 'non', 'peut-etre', 'sans doute', 'bien sur',
      'certes', 'assurement', 'voici', 'voila', 'he', 'helas', 'oh', 'ah', 'eh bien',
      'et', 'ou', 'mais', 'donc', 'or', 'ni', 'car', 'puis', 'ensuite', 'enfin',
      'cependant', 'toutefois', 'neanmoins', 'pourtant', 'alors', 'ainsi', 'comme',
      'si', 'sinon', 'quand', 'lorsque', 'tandis', 'parce que', 'puisque', 'afin que',
      'pour que', 'bien que', 'quoique', 'malgre', 'sans', 'avec', 'dans', 'en',
      'sur', 'sous', 'devant', 'derriere', 'entre', 'parmi', 'vers', 'chez', 'par',
      'pour', 'contre', 'selon', 'depuis', 'pendant', 'jusque', 'jusqu a', 'hors',
      'outre', 'pres', 'loin', 'autour', 'a travers', 'au-dessus', 'au-dessous',
      'a cote', 'en face', 'dedans', 'dehors', 'dessus', 'dessous', 'ici', 'la',
      'la-bas', 'ailleurs', 'partout', 'nulle part', 'ou', 'd ou', 'comment',
      'pourquoi', 'combien', 'quel', 'quelle', 'lequel', 'plus', 'moins', 'tres',
      'trop', 'peu', 'assez', 'suffisamment', 'presque', 'environ', 'tout', 'tous',
      'seulement', 'uniquement', 'egalement', 'aussi', 'meme', 'surtout', 'notamment',
      'plutot', 'vraiment', 'reellement', 'exactement', 'justement', 'absolument',
      'completement', 'totalement', 'partiellement', 'doucement', 'lentement', 'vite',
      'rapidement', 'bien', 'mal', 'mieux', 'pire', 'tant', 'autant', 'tellement',
    ],
    medium: [
      'mot de liaison', 'locution', 'expression', 'en direction de', 'au moyen de',
      'a cause de', 'grace a', 'au lieu de', 'en dehors', 'en dedans', 'vers le',
      'hors de', 'proche de', 'loin de', 'formule',
    ],
  },
  {
    id: 'verbes',
    strong: [
      'action de', 'verbe', 'faire', 'agir', 'etre', 'avoir', 'aller', 'venir',
      'partir', 'arriver', 'rester', 'entrer', 'sortir', 'monter', 'descendre',
      'courir', 'marcher', 'voler', 'nager', 'sauter', 'tomber', 'glisser', 'ramper',
      'flotter', 'plonger', 'voyager', 'errer', 'parcourir', 'suivre', 'fuir',
      'poursuivre', 'atteindre', 'approcher', 'eloigner', 'retourner', 'revenir',
      'parler', 'dire', 'raconter', 'expliquer', 'demander', 'repondre', 'appeler',
      'nommer', 'crier', 'hurler', 'murmurer', 'chuchoter', 'chanter', 'rire',
      'pleurer', 'ecouter', 'entendre', 'voir', 'regarder', 'observer', 'guetter',
      'epier', 'contempler', 'apercevoir', 'sentir', 'respirer', 'toucher', 'gouter',
      'manger', 'boire', 'avaler', 'mordre', 'mach', 'dormir', 'reveiller', 'mourir',
      'naitre', 'vivre', 'grandir', 'vieillir', 'guerir', 'blesser', 'tuer', 'detruire',
      'briser', 'casser', 'couper', 'trancher', 'dechirer', 'percer', 'frapper',
      'battre', 'combattre', 'lutter', 'attaquer', 'defendre', 'proteger', 'sauver',
      'fuir', 'conquerir', 'vaincre', 'gagner', 'perdre', 'prendre', 'saisir', 'tenir',
      'porter', 'transporter', 'apporter', 'donner', 'offrir', 'recevoir', 'accepter',
      'refuser', 'garder', 'cacher', 'montrer', 'reveler', 'chercher', 'trouver',
      'ouvrir', 'fermer', 'pousser', 'tirer', 'lever', 'soulever', 'baisser', 'poser',
      'placer', 'mettre', 'jeter', 'lancer', 'attraper', 'envoyer', 'construire',
      'batir', 'edifier', 'creer', 'forger', 'sculpter', 'peindre', 'dessiner', 'ecrire',
      'lire', 'apprendre', 'enseigner', 'etudier', 'comprendre', 'savoir', 'connaitre',
      'ignorer', 'oublier', 'se souvenir', 'penser', 'reflechir', 'imaginer', 'rever',
      'croire', 'douter', 'craindre', 'esperer', 'aimer', 'adorer', 'venerer', 'hair',
      'detester', 'desirer', 'souhaiter', 'vouloir', 'oser', 'pouvoir', 'devoir',
      'essayer', 'tenter', 'reussir', 'echouer', 'commencer', 'debuter', 'continuer',
      'cesser', 'arreter', 'finir', 'achever', 'accomplir', 'preparer', 'attendre',
      'promettre', 'jurer', 'mentir', 'trahir', 'pardonner', 'remercier', 'saluer',
      'accueillir', 'aider', 'secourir', 'servir', 'obeir', 'commander', 'ordonner',
      'diriger', 'gouverner', 'regner', 'juger', 'condamner', 'acquitter', 'punir',
      'recompenser', 'vendre', 'acheter', 'echanger', 'payer', 'emprunter', 'preter',
      'compter', 'calculer', 'mesurer', 'peser', 'separer', 'diviser', 'reunir',
      'rassembler', 'joindre', 'lier', 'attacher', 'detacher', 'melanger', 'remplir',
      'vider', 'laver', 'nettoyer', 'secher', 'chauffer', 'refroidir', 'bruler',
      'enflammer', 'eteindre', 'allumer', 'briller', 'scintiller', 'eclairer', 'obscurcir',
      'fleurir', 'semer', 'planter', 'cultiver', 'recolter', 'cueillir', 'chasser',
      'pecher', 'naviguer', 'accoster', 'decoller', 'atterrir', 'abandonner', 'quitter',
    ],
    medium: [
      'rendre', 'devenir', 'mettre en', 'se mettre', 'action', 'mouvement',
    ],
  },
];

// Build canonical seed lookup from LEXICON_160
const seedCategoryByEldarien = new Map<string, VocabCategoryId>();
const seedCategoryByFrench = new Map<string, VocabCategoryId>();
for (const item of LEXICON_160) {
  if (item.category) {
    seedCategoryByEldarien.set(normalize(item.eldarien.trim()), item.category);
    seedCategoryByFrench.set(normalize(item.french.trim()), item.category);
  }
}

function isAffixEntry(entry: LexiconEntry): boolean {
  const fr = normalize(entry.french);
  const el = entry.eldarien.trim();
  const def = normalize(entry.definition);
  if (fr.includes('(prefixe)') || fr.includes('(suffixe)') || def.startsWith('prefixe') || def.startsWith('suffixe')) {
    return true;
  }
  if (el.startsWith('-') && !el.includes(' ')) return true;
  return false;
}

function isVerbStem(entry: LexiconEntry): boolean {
  const el = entry.eldarien.trim();
  if (isAffixEntry(entry)) return false;
  // Check primary form or slash variants ending with '-'
  const parts = el.split('/').map((p) => p.trim());
  if (parts.some((p) => p.endsWith('-') && p.length >= 3 && !p.startsWith('-'))) {
    return true;
  }
  // Check if primary French label starts with a clear infinitive verb (when not a noun phrase)
  const frHead = normalize(entry.french.split('/')[0].split('(')[0].trim());
  const firstWord = frHead.split(/\s+/)[0] ?? '';
  if (
    frHead.split(/\s+/).length <= 2 &&
    firstWord.length >= 4 &&
    /(?:er|ir|oir)$/.test(firstWord) &&
    !/^(?:hiver|mer|fer|acier|air|or|cuir|ver|tir|desir|plaisir|soupir|souvenir|avenir|loisir|navir|escalier|atelier|metier|guerrier|chevalier|berger|fermier|chasseur|pecheur|boulanger|boucher|pommier|cerisier|olivier|laurier|rosier|poirier|sentier|clocher|cahier|papier|panier|collier|sablier|oreiller|cendrier|chandelier|grenier|foyer|terrier|loyer|quartier|chantier|diner|dejeuner|baiser|danger|rocher|verger|potager|gouvern|pouvoir|devoir|savoir|noir|soir|miroir|couloir|manoir|terroir|abreuvoir|dortoir|comptoir|rasoir|arrosoir|mouchoir|tiroir|espoir)$/.test(firstWord)
  ) {
    return true;
  }
  return false;
}

interface CompiledRule {
  id: VocabCategoryId;
  isLiaison: boolean;
  strongWords: Set<string>;
  strongPrefixes: string[];
  strongPhrases: string[];
  strongDefLiaisonWords: Set<string>;
  strongDefLiaisonPhrases: string[];
  mediumWords: Set<string>;
  mediumPrefixes: string[];
  mediumPhrases: string[];
}

const LIAISON_DEF_PREFIX =
  /^(preposition|conjonction|adverbe|interjection|particule|salutation|adieu|formule de|negation|interrogatif|article)/;

function compileKeywords(list: string[]) {
  const words = new Set<string>();
  const prefixes: string[] = [];
  const phrases: string[] = [];
  for (const raw of list) {
    const norm = normalize(raw);
    if (norm.includes(' ')) {
      phrases.push(norm);
    } else {
      words.add(norm);
      if (norm.length >= 6) prefixes.push(norm);
    }
  }
  return { words, prefixes, phrases };
}

const COMPILED_RULES: CompiledRule[] = THEME_RULES.map((rule) => {
  const strong = compileKeywords(rule.strong);
  const medium = compileKeywords(rule.medium);
  const isLiaison = rule.id === 'liaison';
  const strongDefLiaisonWords = new Set<string>();
  const strongDefLiaisonPhrases: string[] = [];
  if (isLiaison) {
    for (const raw of rule.strong) {
      const norm = normalize(raw);
      if (LIAISON_DEF_PREFIX.test(norm)) {
        if (norm.includes(' ')) strongDefLiaisonPhrases.push(norm);
        else strongDefLiaisonWords.add(norm);
      }
    }
  }
  return {
    id: rule.id,
    isLiaison,
    strongWords: strong.words,
    strongPrefixes: strong.prefixes,
    strongPhrases: strong.phrases,
    strongDefLiaisonWords,
    strongDefLiaisonPhrases,
    mediumWords: medium.words,
    mediumPrefixes: medium.prefixes,
    mediumPhrases: medium.phrases,
  };
});

function matchesCompiled(
  haystack: string,
  tokens: string[],
  tokenSet: Set<string>,
  words: Set<string>,
  prefixes: string[],
  phrases: string[]
): number {
  let hits = 0;
  for (const kw of words) {
    if (tokenSet.has(kw)) hits += 1;
  }
  for (const p of phrases) {
    if (haystack.includes(p)) hits += 1;
  }
  if (prefixes.length > 0 && tokens.length > 0) {
    for (const pref of prefixes) {
      if (words.has(pref) && tokenSet.has(pref)) continue; // already counted exact match
      if (tokens.some((t) => t.length > pref.length && t.startsWith(pref))) {
        hits += 1;
      }
    }
  }
  return hits;
}

/**
 * Classe de façon déterministe et exhaustive chaque entrée du dictionnaire
 * dans l'une des 12 catégories thématiques (zéro mot non classé).
 */
export function categorizeLexiconEntry(entry: LexiconEntry): VocabCategoryId {
  // 1. Keep explicit category if already assigned
  if (entry.category) return entry.category;

  const normFr = normalize(entry.french.trim());
  const normEl = normalize(entry.eldarien.trim());
  const normDef = normalize(entry.definition.trim());

  // 2. Affixes (prefixes/suffixes) -> liaison
  if (isAffixEntry(entry)) return 'liaison';

  // 3. Explicit pronouns, demonstratives & greeting formulas
  if (
    normDef.includes('pronom personnel') ||
    normDef.includes('pronom indefini') ||
    normDef.includes('pronom demonstratif') ||
    normDef.includes('demonstratif') ||
    normFr.startsWith('ce / ceci') ||
    normFr.startsWith('cela /') ||
    normFr === 'aine / premier-ne'
  ) {
    return 'pronoms';
  }
  if (
    normDef.includes('formule d adieu') ||
    normDef.includes('formule de salutation') ||
    normDef.includes('accueil hospitalier') ||
    normDef.includes('compliment pour')
  ) {
    return 'liaison';
  }

  // Targeted precision overrides for frequently polysemic French nouns
  if (normFr.includes('allegorie') || normFr.includes('parabole') || normFr.includes('metaphore')) {
    return 'arts';
  }
  if (normFr.includes('alliage') || normFr.includes('banniere') || normFr.includes('etendard')) {
    return 'objets';
  }
  if (normFr.includes('abondance') || normFr.includes('foule') || normFr.includes('multitude')) {
    return 'societe';
  }
  if (normFr.includes('diagnostic') && normDef.includes('medical')) {
    return 'corps';
  }

  // 4. Verb stems ending in '-' (e.g. "Lira-", "Sama- / Cil-") -> verbes
  const rawParts = entry.eldarien.split('/').map((p) => p.trim());
  if (rawParts.some((p) => p.endsWith('-') && p.length >= 3 && !p.startsWith('-'))) {
    return 'verbes';
  }

  // 5. Canonical manual seed (LEXICON_160) exact match
  const seedCat = seedCategoryByEldarien.get(normEl) ?? seedCategoryByFrench.get(normFr);
  if (seedCat) return seedCat;

  // 6. Score against all 12 rich pre-compiled semantic themes
  const frTokens = tokenize(entry.french);
  const defTokens = tokenize(entry.definition);
  const frTokenSet = new Set(frTokens);
  const defTokenSet = new Set(defTokens);
  const verbHint = isVerbStem(entry);

  let bestCat: VocabCategoryId | null = null;
  let bestScore = 0;

  for (const rule of COMPILED_RULES) {
    let score =
      matchesCompiled(normFr, frTokens, frTokenSet, rule.strongWords, rule.strongPrefixes, rule.strongPhrases) * 8 +
      matchesCompiled(normFr, frTokens, frTokenSet, rule.mediumWords, rule.mediumPrefixes, rule.mediumPhrases) * 3;

    if (!rule.isLiaison) {
      score +=
        matchesCompiled(normDef, defTokens, defTokenSet, rule.strongWords, rule.strongPrefixes, rule.strongPhrases) * 2 +
        matchesCompiled(normDef, defTokens, defTokenSet, rule.mediumWords, rule.mediumPrefixes, rule.mediumPhrases);
    } else {
      for (const kw of rule.strongDefLiaisonWords) {
        if (defTokenSet.has(kw)) score += 8;
      }
      for (const p of rule.strongDefLiaisonPhrases) {
        if (normDef.includes(p)) score += 8;
      }
    }

    if (rule.id === 'verbes' && verbHint) {
      score += 5;
    }
    if (score > bestScore) {
      bestScore = score;
      bestCat = rule.id;
    }
  }

  if (bestCat && bestScore >= 2) {
    return bestCat;
  }

  // 7. Secondary verb infinitive check
  if (verbHint) {
    return 'verbes';
  }

  // 8. Source language contextual hints
  const combinedText = `${normFr} ${normDef}`;
  const src = normalize(entry.sourceLang);
  if (src.includes('klingon')) return 'objets';
  if (src.includes('dothraki')) return combinedText.includes('cheval') ? 'nature' : 'objets';
  if (src.includes('valyrien') && (combinedText.includes('feu') || combinedText.includes('sang') || combinedText.includes('dragon'))) {
    return 'magie';
  }

  // 9. French morphological suffix fallback (clean, meaningful placement)
  const frHead = tokenize(entry.french.split('/')[0])[0] ?? '';
  if (/(?:able|ible|ique|eux|euse|al|ale|if|ive|ain|aine|aire|ant|ante|ent|ente|el|elle)$/.test(frHead)) {
    return 'adjectifs';
  }
  if (/(?:ement|amment|emment)$/.test(frHead)) {
    return 'liaison';
  }
  if (/(?:eur|euse|ier|iere|ien|ienne|iste|ant| chef)$/.test(frHead)) {
    return 'pronoms';
  }
  if (/(?:logie|graphie|metrie|nomie|scope|gramme)$/.test(frHead)) {
    return 'arts';
  }
  if (/(?:isme|archie|cratie|tion|ation|ition|sion|ment)$/.test(frHead)) {
    return 'societe';
  }
  if (/(?:ie|ite|esse|ude|ance|ence)$/.test(frHead)) {
    return 'corps';
  }

  // 10. Final deterministic fallback by concept keywords or nature/objets
  if (bestCat) return bestCat;
  if (entry.roots && entry.roots.includes('+')) return 'objets';
  return 'nature';
}

/**
 * Enrichit l'ensemble du dictionnaire actif en garantissant une catégorie valide sur chaque entrée.
 */
export function categorizeDictionary(entries: LexiconEntry[]): LexiconEntry[] {
  return entries.map((entry) => ({
    ...entry,
    category: categorizeLexiconEntry(entry),
  }));
}
