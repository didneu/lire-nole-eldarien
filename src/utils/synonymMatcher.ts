import { LexiconEntry } from '../types/eldarien';
import { getVerbStem } from './grammarEngine';

export type ClosestMatchKind = 'synonym' | 'semantic' | 'typo';

export interface ClosestAlternative {
  french: string;
  eldarien: string;
  matchKind: ClosestMatchKind;
}

export interface ClosestMatchResult {
  entry: LexiconEntry;
  eldarien: string;
  matchedFrench: string;
  matchKind: ClosestMatchKind;
  note: string;
  alternatives: ClosestAlternative[];
}

export interface IndexedDictEntry {
  entry: LexiconEntry;
  primaryEl: string;
  isVerb: boolean;
  frenchLabels: string[];
  normFrenchTokens: Set<string>;
  normDefTokens: Set<string>;
  normPrimaryFrench: string;
}

export function normFrench(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[œ]/g, 'oe')
    .replace(/[æ]/g, 'ae')
    .replace(/[’`]/g, "'")
    .trim();
}

const STOPWORDS_FR = new Set([
  'le', 'la', 'les', 'un', 'une', 'des', 'du', 'de', 'd', 'l', 'a', 'au', 'aux',
  'en', 'et', 'ou', 'ni', 'ne', 'n', 'pas', 'plus', 'sans', 'avec', 'pour', 'par',
  'sur', 'sous', 'dans', 'vers', 'chez', 'entre', 'comme', 'mais', 'donc', 'or',
  'car', 'que', 'qu', 'qui', 'quoi', 'dont', 'est', 'sont', 'etre', 'avoir', 'se',
  'sa', 'son', 'ses', 'ce', 'cet', 'cette', 'ces', 'mon', 'ma', 'mes', 'ton', 'ta',
  'tes', 'très', 'tres', 'tout', 'tous', 'toute', 'toutes', 'aux', 'celui', 'celle',
]);

/**
 * Groupes bidirectionnels de synonymes français pour trouver le mot Eldariën
 * ayant le sens le plus proche dans le dictionnaire CSV actif lorsqu'un mot exact manque.
 */
const SYNONYM_CLUSTERS: string[][] = [
  // Lumière, éclat, astres
  ['briller', 'scintiller', 'rayonner', 'luire', 'resplendir', 'etinceler', 'illuminer', 'eclairer', 'flamboyer', 'miroiter', 'chatoyer', 'cligner'],
  ['lumiere', 'clarte', 'lueur', 'eclat', 'rayon', 'splendeur', 'luminosite', 'brillance', 'halo', 'phosphorescence', 'reflet', 'flamme'],
  ['etoile', 'astre', 'constellation', 'planete', 'comete', 'meteor', 'meteore', 'nova', 'galaxie', 'etoile', 'etoilee', 'etoilees', 'stellaire', 'astral', 'celeste'],
  ['soleil', 'solaire', 'aurore', 'aube', 'lever', 'zenith', 'midi', 'ensoleille'],
  ['lune', 'lunaire', 'croissant', 'nocturne', 'nuit', 'soir', 'soiree', 'crepuscule', 'minuit', 'obscurite', 'tenebres'],
  ['ombre', 'obscur', 'sombre', 'noir', 'tenebreux', 'terne', 'morne', 'voile', 'brume', 'brouillard', 'nuage', 'pénombre', 'penombre'],

  // Beauté, qualités, tailles
  ['beau', 'belle', 'joli', 'jolie', 'magnifique', 'splendide', 'radieux', 'radieuse', 'sublime', 'merveilleux', 'merveilleuse', 'elegant', 'gracieux', 'ravissant', 'charme', 'beaute', 'superbe', 'admirable', 'epoustouflant'],
  ['laid', 'hideux', 'affreux', 'vilain', 'difforme', 'monstrueux'],
  ['grand', 'immense', 'vaste', 'geant', 'enorme', 'gigantesque', 'colossal', 'haut', 'eleve', 'majestueux', 'infini', 'ample', 'large', 'imposant'],
  ['petit', 'minuscule', 'menu', 'frele', 'fin', 'leger', 'court', 'bas', 'humble', 'modeste', 'infime', 'nano'],
  ['bon', 'bien', 'excellent', 'parfait', 'noble', 'vertueux', 'genereux', 'bienveillant', 'aimable', 'gentil', 'sage', 'juste', 'digne', 'ideal', 'merveille'],
  ['mauvais', 'mal', 'mechant', 'cruel', 'sombre', 'nefaste', 'sinistre', 'corrompu', 'pervers', 'terrible', 'horrible', 'funeste', 'maudit'],
  ['fort', 'puissant', 'robuste', 'solide', 'vaillant', 'courageux', 'brave', 'hardi', 'heroique', 'vigoureux', 'invincible', 'puissance', 'force', 'vigueur', 'courage', 'bravoure'],
  ['faible', 'fragile', 'vulnerable', 'timide', 'peureux', 'lache', 'doux', 'tendre', 'calme', 'paisible', 'delicat'],
  ['rapide', 'vite', 'celere', 'prompt', 'preste', 'agile', 'vif', 'vive', 'veloce', 'soudain', 'brusque', 'foudroyant', 'elan', 'vitesse'],
  ['lent', 'lenteur', 'paisible', 'patient', 'tardif', 'calme', 'tranquille'],
  ['ancien', 'vieux', 'vieille', 'antique', 'ancestral', 'seculaire', 'eternel', 'archaique', 'relique', 'passe', 'autrefois'],
  ['nouveau', 'nouvelle', 'neuf', 'jeune', 'moderne', 'recent', 'frais', 'naissance', 'aube', 'renouveau', 'futur', 'avenir'],
  ['pur', 'pure', 'clair', 'limpide', 'propre', 'innocent', 'vierge', 'chaste', 'sacre', 'saint', 'divin', 'benit', 'cristallin'],
  ['doux', 'douce', 'tendre', 'suave', 'caressant', 'paisible', 'serein', 'agreable', 'confortable', 'chaleureux', 'gentil'],
  ['dur', 'dure', 'ferme', 'rigide', 'severe', 'rude', 'apre', 'austere', 'acier', 'pierre', 'roc', 'granit'],
  ['froid', 'glace', 'glacee', 'gel', 'givre', 'hiver', 'neige', 'frimas', 'glacial', 'polaire', 'frisson'],
  ['chaud', 'chaleur', 'ete', 'ardent', 'brulant', 'flamboyant', 'torride', 'tiede', 'foyer', 'braise'],
  ['vrai', 'verite', 'veritable', 'authentique', 'sincere', 'reel', 'exact', 'juste', 'loyal', 'fidele'],
  ['faux', 'mensonge', 'illusion', 'erreur', 'tromperie', 'trahison', 'secret', 'cache', 'mystere', 'enigme'],
  ['riche', 'opulent', 'fortune', 'tresor', 'or', 'dore', 'bijou', 'joyau', 'gemme', 'precieux', 'abondance'],
  ['pauvre', 'humble', 'demuni', 'simple', 'modeste', 'manque', 'misere'],
  ['libre', 'liberte', 'independant', 'delivre', 'emancipe', 'sauvage', 'affranchi'],

  // Émotions & sentiments
  ['aimer', 'cherir', 'adorer', 'apprecier', 'venerer', 'affecter', 'estimer', 'amour', 'affection', 'tendresse', 'passion', 'coeur', 'devotion', 'attachement'],
  ['hair', 'detester', 'abhorrer', 'haine', 'mepris', 'hostilite', 'degout'],
  ['heureux', 'content', 'joyeux', 'ravi', 'gai', 'enchante', 'epanoui', 'radieux', 'joie', 'bonheur', 'allegresse', 'liesse', 'plaisir', 'jubilation', 'fete', 'rire', 'sourire'],
  ['triste', 'melancolique', 'malheureux', 'chagrin', 'peine', 'deuil', 'larme', 'pleurer', 'sangloter', 'nostalgie', 'regret', 'solitude', 'seul', 'abandon'],
  ['colere', 'fureur', 'rage', 'courroux', 'ire', 'enerve', 'furieux', 'irrite', 'fache', 'indignation', 'tempete'],
  ['peur', 'crainte', 'effroi', 'terreur', 'angoisse', 'anxiete', 'epouvante', 'frayeur', 'redouter', 'craindre', 'effrayer', 'panique', 'danger', 'menace'],
  ['espoir', 'esperer', 'souhait', 'souhaiter', 'voeu', 'desir', 'desirer', 'envie', 'ambition', 'reve', 'rever', 'songer', 'aspiration'],
  ['fiere', 'fier', 'fierte', 'orgueil', 'honneur', 'gloire', 'dignite', 'prestige', 'triomphe', 'victoire'],
  ['honte', 'humiliation', 'culpabilite', 'remords', 'excuse', 'pardon', 'pardonner'],
  ['ettonement', 'etonnement', 'surprise', 'surprendre', 'emerveillement', 'fascination', 'stupeur', 'choc'],

  // Nature, éléments, lieux
  ['eau', 'riviere', 'fleuve', 'ruisseau', 'onde', 'lac', 'mer', 'ocean', 'etang', 'mare', 'source', 'fontaine', 'cascade', 'chute', 'vague', 'maree', 'pluie', 'averse', 'rosee', 'goutte', 'liquide', 'humide', 'mouille'],
  ['vent', 'brise', 'souffle', 'air', 'bise', 'mistral', 'tempete', 'ouragan', 'cyclone', 'rafale', 'bourrasque', 'zéphyr', 'zephyr', 'haleine', 'respirer'],
  ['feu', 'flamme', 'braise', 'etincelle', 'incendie', 'brazier', 'torche', 'bougie', 'foyer', 'fumee', 'cendre', 'bruler', 'enflammer', 'volcan', 'lave', 'magma'],
  ['terre', 'sol', 'monde', 'continent', 'royaume', 'pays', 'contree', 'plaine', 'prairie', 'champ', 'vallee', 'vallon', 'argile', 'sable', 'desert', 'poussiere', 'boue', 'nature'],
  ['montagne', 'mont', 'colline', 'pic', 'sommet', 'cime', 'falaise', 'rocher', 'roc', 'pierre', 'caillou', 'grotte', 'caverne', 'antre', 'abyss', 'abime', 'gouffre', 'precifice'],
  ['arbre', 'foret', 'bois', 'boqueteau', 'bosquet', 'jungle', 'chene', 'pin', 'saule', 'feuille', 'feuillage', 'branche', 'racine', 'tronc', 'ecorce', 'seve', 'bois', 'verdure', 'foret'],
  ['fleur', 'rose', 'lis', 'lotus', 'bourgeon', 'petale', 'corolle', 'jardin', 'verger', 'buisson', 'herbe', 'mousse', 'graine', 'semence', 'fruit', 'pomme', 'baie'],
  ['animal', 'bete', 'creature', 'faune', 'loup', 'renard', 'ours', 'lion', 'cerf', 'biche', 'cheval', 'destrier', 'coursier', 'chien', 'chat', 'serpent', 'dragon', 'oiseau', 'aigle', 'faucon', 'corbeau', 'hibou', 'colombe', 'cygne', 'poisson', 'papillon', 'abeille', 'aile', 'plume', 'griffe'],
  ['ciel', 'azur', 'firmament', 'voute', 'paradis', 'ether', 'espace', 'cosmos', 'univers', 'infini', 'horizon', 'nuage', 'brume', 'eclair', 'foudre', 'tonnerre', 'orage', 'arc'],
  ['chemin', 'route', 'sentier', 'voie', 'piste', 'rue', 'avenue', 'pont', 'passage', 'portail', 'porte', 'seuil', 'voyage', 'trajet', 'parcours', 'quete', 'destination'],
  ['maison', 'demeure', 'logis', 'foyer', 'habitation', 'domicile', 'abri', 'refuge', 'cabane', 'hutte', 'chaumiere', 'villa', 'manoir', 'ferme', 'palais', 'chateau', 'cottage'],
  ['ville', 'village', 'cite', 'bourg', 'hameau', 'chateau', 'palais', 'forteresse', 'citadelle', 'tour', 'donjon', 'temple', 'sanctuaire', 'cathedrale', 'monument', 'ruine', 'port'],

  // Humains, famille, société
  ['ami', 'amie', 'compagnon', 'camarade', 'allie', 'proche', 'frere', 'soeur', 'confident', 'fraternite', 'amitie', 'compagnie'],
  ['ennemi', 'adversaire', 'rival', 'opposant', 'traitre', 'monstre', 'demon', 'ombre', 'ennemie'],
  ['enfant', 'gamin', 'bambin', 'fils', 'fille', 'bebe', 'nourrisson', 'jeune', 'adolescent', 'heritier', 'descendant', 'famille', 'mere', 'pere', 'parent', 'aieul', 'ancetre', 'epoux', 'epouse', 'mari', 'femme', 'homme', 'personne', 'etre', 'humain', 'mortel', 'elfe'],
  ['roi', 'reine', 'seigneur', 'dame', 'prince', 'princesse', 'chef', 'dirigeant', 'souverain', 'empereur', 'maitre', 'sage', 'guide', 'heros', 'heroine', 'guerrier', 'chevalier', 'garde', 'soldat', 'gardien', 'artisan', 'scribe', 'poete', 'barde', 'chanteur', 'musicien', 'mage', 'sorcier', 'voyageur', 'peuple', 'gens', 'foule', 'tribu', 'nation', 'clan', 'cite', 'conseil'],

  // Corps & sens
  ['corps', 'chair', 'peau', 'sang', 'os', 'souffle', 'vie', 'vitalite', 'sante', 'maladie', 'blessure', 'cicatrice', 'poison', 'guerison', 'remede', 'soin'],
  ['tete', 'visage', 'face', 'front', 'cheveu', 'cheveux', 'oeil', 'yeux', 'regard', 'oreille', 'bouche', 'levre', 'dent', 'langue', 'voix', 'cou', 'epaule', 'bras', 'main', 'doigt', 'poing', 'poitrine', 'dos', 'jambe', 'pied', 'genou', 'pas', 'coeur'],

  // Actions & verbes courants
  ['dire', 'parler', 'raconter', 'expliquer', 'repondre', 'demander', 'interroger', 'murmurer', 'chuchoter', 'crier', 'hurler', 'appeler', 'nommer', 'proclamer', 'annoncer', 'declarer', 'chanter', 'reciter', 'discours', 'parole', 'mot', 'phrase', 'message', 'lettre'],
  ['regarder', 'voir', 'observer', 'contempler', 'apercevoir', 'examiner', 'scruter', 'guetter', 'surveiller', 'admirer', 'remarquer', 'vision', 'vue', 'spectacle', 'mire', 'miroir'],
  ['ecouter', 'entendre', 'ouir', 'son', 'bruit', 'silence', 'echo', 'melodie', 'harmonie', 'musique', 'chanson', 'chant', 'hymne', 'note', 'rythme', 'accord', 'harpe', 'flute', 'lyre', 'cloche'],
  ['ressentir', 'sentir', 'eprouver', 'percevoir', 'emouvoir', 'toucher', 'emotion', 'sentiment', 'sensation', 'frisson', 'coeur', 'ame'],
  ['marcher', 'avancer', 'cheminer', 'aller', 'venir', 'partir', 'arriver', 'voyager', 'errer', 'courir', 'fuir', 'bondir', 'sauter', 'monter', 'grimper', 'descendre', 'tomber', 'entrer', 'sortir', 'traverser', 'suivre', 'revenir', 'retourner', 'promener', 'flaner'],
  ['voler', 'planer', 'flotter', 'plonger', 'nager', 'naviguer', 'voguer', 'glisser', 'danser', 'tourner', 'bouger', 'mouvoir'],
  ['faire', 'creer', 'fabriquer', 'forger', 'batir', 'construire', 'fonder', 'eriger', 'sculpter', 'modeler', 'tisser', 'preparer', 'produire', 'realiser', 'accomplir', 'oeuvre', 'travail', 'tache', 'effort', 'metier'],
  ['detruire', 'briser', 'casser', 'rompre', 'ecraser', 'ruiner', 'demolir', 'blesser', 'tuer', 'frapper', 'combattre', 'lutter', 'affronter', 'attaquer', 'defendre', 'proteger', 'sauver', 'guerir', 'bataille', 'guerre', 'combat', 'duel', 'assaut', 'siege', 'epee', 'lame', 'arc', 'fleche', 'lance', 'bouclier', 'armure', 'arme'],
  ['donner', 'offrir', 'accorder', 'apporter', 'envoyer', 'transmettre', 'partager', 'preter', 'recevoir', 'accepter', 'prendre', 'saisir', 'tenir', 'porter', 'garder', 'conserver', 'posseder', 'voler', 'derober', 'perdre', 'quitter', 'abandonner', 'laisser', 'don', 'cadeau', 'present', 'offrande', 'heritage'],
  ['chercher', 'rechercher', 'trouver', 'decouvrir', 'explorer', 'fouiller', 'prouver', 'essayer', 'tenter', 'apprendre', 'etudier', 'enseigner', 'comprendre', 'savoir', 'connaitre', 'penser', 'reflechir', 'mediter', 'imaginer', 'croire', 'douter', 'decider', 'choisir', 'resoudre', 'oublier', 'souvenir', 'memoire', 'idee', 'pensee', 'esprit', 'ame', 'conscience', 'sagesse', 'intelligence', 'savoir', 'science', 'connaissance'],
  ['ouvrir', 'devoiler', 'reveler', 'fermer', 'clore', 'cacher', 'dissimuler', 'voiler', 'couvrir', 'montrer', 'indiquer', 'guider', 'mener', 'conduire', 'aider', 'secourir', 'soutenir', 'servir', 'obeir', 'commander', 'diriger', 'regner'],
  ['commencer', 'debuter', 'naitre', 'finir', 'terminer', 'achever', 'cesser', 'arreter', 'rester', 'demeurer', 'attendre', 'durer', 'continuer', 'changer', 'transformer', 'devenir', 'grandir', 'pousser', 'fleurir', 'vieillir', 'mourir', 'disparaitre', 'renaitre', 'resusciter', 'mort', 'trepas', 'fin', 'debut', 'naissance', 'origine', 'destin', 'sort', 'destinee'],
  ['manger', 'boire', 'devorer', 'gouter', 'savourer', 'nourrir', 'repas', 'nourriture', 'aliment', 'pain', 'viande', 'poisson', 'legume', 'fruit', 'miel', 'lait', 'vin', 'biere', 'festin', 'banquet', 'faim', 'soif', 'table', 'coupe', 'calice', 'assiette'],
  ['dormir', 'reposer', 'repos', 'sommeil', 'sieste', 'rever', 'songe', 'cauchemar', 'eveiller', 'reveiller', 'nuit', 'lit', 'berceau', 'fatigue', 'epuise'],
  ['ecrire', 'inscrire', 'graver', 'lire', 'dechiffrer', 'traduire', 'dessiner', 'peindre', 'calligraphier', 'livre', 'ouvrage', 'tome', 'volume', 'parchemin', 'manuscrit', 'page', 'feuillet', 'plume', 'encre', 'lettre', 'rune', 'symbole', 'signe', 'histoire', 'recit', 'conte', 'legende', 'mythe', 'chronique', 'poeme', 'poesie', 'art'],

  // Temps, objets, magie
  ['temps', 'heure', 'minute', 'seconde', 'moment', 'instant', 'jour', 'journee', 'nuit', 'semaine', 'mois', 'saison', 'printemps', 'ete', 'automne', 'hiver', 'an', 'annee', 'siecle', 'ere', 'age', 'epoque', 'eternite', 'toujours', 'jamais', 'souvent', 'parfois', 'bientot', 'hier', 'demain', 'aujourd', 'maintenant'],
  ['paix', 'calme', 'serenite', 'tranquillite', 'harmonie', 'equilibre', 'accord', 'treve', 'repos', 'refuge'],
  ['magie', 'sort', 'sortilege', 'enchantement', 'ensorceler', 'enchanter', 'miracle', 'prodige', 'merveille', 'pouvoir', 'alchimie', 'rituel', 'priere', 'prier', 'benir', 'benediction', 'malediction', 'maudire', 'prophetie', 'oracle', 'destin', 'esprit', 'fantome', 'spectre', 'ange', 'dieu', 'deesse', 'divin'],
  ['navire', 'bateau', 'vaisseau', 'barque', 'voilier', 'galere', 'nef', 'voile', 'ancre', 'rade', 'ocean', 'voyage'],
  ['objet', 'outil', 'instrument', 'vase', 'urne', 'coffre', 'boite', 'cle', 'serrure', 'anneau', 'bague', 'couronne', 'sceptre', 'trone', 'vetement', 'robe', 'manteau', 'cape', 'tunique', 'botte', 'chapeau', 'ceinture', 'fil', 'corde', 'toile', 'tissu', 'verre', 'cristal', 'metal', 'fer', 'bronze', 'cuivre', 'argent', 'or'],
  ['rapide', 'prompt', 'immediat', 'vite', 'soudain', 'brusque'],
  ['beaucoup', 'nombreux', 'multiple', 'foule', 'abondant', 'plein', 'riche', 'total', 'entier', 'complet'],
  ['peu', 'rare', 'vide', 'desert', 'absent', 'manque', 'unique', 'seul', 'solitaire', 'isole'],
  ['oui', 'assurement', 'certes', 'evidemment', 'absolument', 'volontiers', 'accord'],
  ['non', 'jamais', 'aucun', 'nul', 'rien', 'refus', 'interdit'],
  ['salut', 'bonjour', 'bonsoir', 'bienvenue', 'adieu', 'merci', 'gratitude', 'pardon', 'bravo'],
  ['voiture', 'char', 'chariot', 'carrosse', 'vehicule', 'monture', 'traineau', 'roue'],
  ['telephone', 'message', 'signal', 'courrier', 'missive', 'nouvelle', 'annonce', 'appel'],
  ['ordinateur', 'machine', 'automate', 'mecanisme', 'rouage', 'appareil', 'outil', 'engin'],
  ['travail', 'labeur', 'effort', 'besogne', 'ouvrage', 'metier', 'devoir', 'mission', 'quete'],
  ['argent', 'monnaie', 'piece', 'or', 'fortune', 'tresor', 'prix', 'valeur', 'richesse'],
];

// Precompute bidirectional synonym lookup map once at module load
const SYNONYM_MAP: Map<string, string[]> = (() => {
  const raw = new Map<string, Set<string>>();
  for (const cluster of SYNONYM_CLUSTERS) {
    const normCluster = cluster.map(normFrench).filter((w) => w.length >= 2);
    for (const word of normCluster) {
      let set = raw.get(word);
      if (!set) {
        set = new Set<string>();
        raw.set(word, set);
      }
      for (const peer of normCluster) {
        if (peer !== word) set.add(peer);
      }
    }
  }
  const out = new Map<string, string[]>();
  for (const [k, v] of raw.entries()) {
    out.set(k, Array.from(v));
  }
  return out;
})();

export function tokenizeText(s: string): Set<string> {
  const words = normFrench(s)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !STOPWORDS_FR.has(w));
  return new Set(words);
}

export function buildIndexedEntries(source: LexiconEntry[]): IndexedDictEntry[] {
  return source.map((entry) => {
    const primaryEl = entry.eldarien.split('/')[0].trim();
    const isVerb = primaryEl.endsWith('-') && primaryEl.length >= 3 && !primaryEl.startsWith('-');
    const frenchLabels = entry.french
      .split('/')
      .map((s) => s.replace(/\([^)]*\)/g, '').trim())
      .filter(Boolean);
    return {
      entry,
      primaryEl,
      isVerb,
      frenchLabels,
      normFrenchTokens: tokenizeText(entry.french),
      normDefTokens: tokenizeText(entry.definition),
      normPrimaryFrench: normFrench(frenchLabels[0] ?? entry.french),
    };
  });
}

export interface VerbMorphInfo {
  infinitives: string[];
  tense: 'present' | 'past' | 'future' | 'cond' | 'inf';
  tenseLabel: string;
}

export function detectFrenchVerbMorph(normTok: string): VerbMorphInfo | null {
  if (normTok.length < 4) return null;
  const rules: Array<{
    re: RegExp;
    repl: string[];
    tense: VerbMorphInfo['tense'];
    tenseLabel: string;
  }> = [
    { re: /(?:eront|era|erai|eras|erons|erez|iront|ira|irai|iras|irons|irez)$/, repl: ['er', 'ir'], tense: 'future', tenseLabel: 'Futur (-uva)' },
    { re: /(?:erait|erais|eraient|erions|eriez|irait|irais|iraient)$/, repl: ['er', 'ir'], tense: 'cond', tenseLabel: 'Conditionnel (cé + -uva)' },
    { re: /(?:aient|ait|ais|ions|iez|erent|irent|a)$/, repl: ['er', 'ir', 're'], tense: 'past', tenseLabel: 'Passé (-në)' },
    { re: /(?:ens|ent)$/, repl: ['entir', 'er', 'ir'], tense: 'present', tenseLabel: 'Présent (-a)' },
    { re: /(?:ons|ez|es|e|is|it|t)$/, repl: ['er', 'ir', 're'], tense: 'present', tenseLabel: 'Présent (-a)' },
    { re: /(?:er|ir|re)$/, repl: ['er', 'ir', 're'], tense: 'inf', tenseLabel: 'Infinitif (-të)' },
  ];
  for (const r of rules) {
    if (!r.re.test(normTok)) continue;
    const base = normTok.replace(r.re, '');
    if (base.length < 2) continue;
    return {
      infinitives: r.repl.map((end) => base + end),
      tense: r.tense,
      tenseLabel: r.tenseLabel,
    };
  }
  return null;
}

export function applyTenseToEldarienVerb(rootRaw: string, tense: VerbMorphInfo['tense']): string {
  const root = rootRaw.split('/')[0].trim().replace(/-$/, '').toLowerCase();
  const stem = getVerbStem(root).toLowerCase();
  switch (tense) {
    case 'future':
      return `${stem}uva`;
    case 'cond':
      return `cé ${stem}uva`;
    case 'past':
      return `${root.endsWith('a') ? root : `${root}a`}në`;
    case 'inf':
      return `${stem}të`;
    case 'present':
    default:
      return root.endsWith('a') ? root : `${root}a`;
  }
}

function getCandidateFormsForInput(normTok: string): string[] {
  const out = new Set<string>([normTok]);
  if (/(?:s|x)$/.test(normTok) && normTok.length > 3) {
    out.add(normTok.slice(0, -1));
    if (normTok.endsWith('es')) out.add(normTok.slice(0, -2));
    if (normTok.endsWith('aux')) out.add(`${normTok.slice(0, -3)}al`);
  }
  if (normTok.endsWith('e') && normTok.length > 3) {
    out.add(normTok.slice(0, -1));
  }
  if (normTok.endsWith('euse') && normTok.length > 5) {
    out.add(`${normTok.slice(0, -4)}eux`);
  }
  if (normTok.endsWith('euses') && normTok.length > 6) {
    out.add(`${normTok.slice(0, -5)}eux`);
  }
  const verbMorph = detectFrenchVerbMorph(normTok);
  if (verbMorph) {
    for (const inf of verbMorph.infinitives) out.add(inf);
  }
  return Array.from(out);
}

function levenshtein(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const tmp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = tmp;
    }
  }
  return dp[b.length];
}

function formatEntryEldarien(entry: LexiconEntry, verbTense: VerbMorphInfo['tense'] | null): string {
  const primary = entry.eldarien.split('/')[0].trim();
  const isVerb = primary.endsWith('-') && primary.length >= 3 && !primary.startsWith('-');
  if (isVerb) {
    return applyTenseToEldarienVerb(primary, verbTense ?? 'present');
  }
  return primary.replace(/-$/, '').toLowerCase();
}

function labelForEntry(entry: LexiconEntry): string {
  return entry.french.split('/')[0].trim();
}

/**
 * Trouve un synonyme ou le mot Eldariën ayant le sens le plus proche dans le dictionnaire actif.
 */
export function findClosestDictionaryMatch(
  normTok: string,
  indexed: IndexedDictEntry[],
  exactMap: Map<string, LexiconEntry>,
  verbsMap: Map<string, LexiconEntry>
): ClosestMatchResult | null {
  if (normTok.length < 2) return null;

  const verbMorph = detectFrenchVerbMorph(normTok);
  const inputLooksLikeVerb = Boolean(verbMorph && normTok.length >= 4 && !normTok.endsWith('ion') && !normTok.endsWith('ment'));
  const candidateForms = getCandidateFormsForInput(normTok);
  const candidateFormSet = new Set(candidateForms);

  // Gather expanded synonym pool from all morphological forms of the input word
  const synonymPool = new Set<string>();
  for (const form of candidateForms) {
    const syns = SYNONYM_MAP.get(form);
    if (syns) {
      for (const s of syns) synonymPool.add(s);
    }
  }

  interface ScoredCandidate {
    entry: LexiconEntry;
    score: number;
    kind: ClosestMatchKind;
    reason: string;
    matchedKey?: string;
  }

  const byEldarien = new Map<string, ScoredCandidate>();
  const record = (cand: ScoredCandidate) => {
    const key = cand.entry.eldarien.toLowerCase();
    const prev = byEldarien.get(key);
    if (!prev || cand.score > prev.score) {
      byEldarien.set(key, cand);
    }
  };

  // Layer 1: Direct synonym match in exactMap / verbsMap
  for (const syn of synonymPool) {
    const verbHit = verbsMap.get(syn);
    if (verbHit) {
      record({
        entry: verbHit,
        score: inputLooksLikeVerb ? 105 : 88,
        kind: 'synonym',
        reason: `Synonyme proche de « ${syn} »`,
        matchedKey: syn,
      });
    }
    const exactHit = exactMap.get(syn);
    if (exactHit) {
      const isVerbEntry = exactHit.eldarien.split('/')[0].trim().endsWith('-');
      const classBonus = isVerbEntry === inputLooksLikeVerb ? 10 : 0;
      const wordLenPenalty = Math.max(0, exactHit.french.split(/\s+/).length - 1) * 4;
      record({
        entry: exactHit,
        score: 95 + classBonus - wordLenPenalty,
        kind: 'synonym',
        reason: `Synonyme proche (« ${labelForEntry(exactHit)} »)`,
        matchedKey: syn,
      });
    }
  }

  // Layer 2: Whole-word semantic match inside entry.french labels & Nuance/Définition
  if (normTok.length >= 3) {
    const prefix5 = normTok.length >= 5 ? normTok.slice(0, 5) : '';
    for (const item of indexed) {
      let score = 0;
      let reason = '';
      let kind: ClosestMatchKind = 'semantic';

      // Exact token match inside Français column (e.g., "astre" in "Astre / Corps céleste")
      for (const form of candidateForms) {
        if (item.normFrenchTokens.has(form)) {
          score = Math.max(score, 82);
          reason = `Sens proche dans le dictionnaire (« ${labelForEntry(item.entry)} »)`;
          break;
        }
      }

      // Synonym token inside Français column
      if (score < 74 && synonymPool.size > 0) {
        for (const syn of synonymPool) {
          if (item.normFrenchTokens.has(syn)) {
            score = Math.max(score, 74);
            kind = 'synonym';
            reason = `Synonyme proche (« ${labelForEntry(item.entry)} »)`;
            break;
          }
        }
      }

      // Exact token match inside Nuance & Définition
      if (score < 64) {
        for (const form of candidateForms) {
          if (form.length >= 4 && item.normDefTokens.has(form)) {
            score = Math.max(score, 64);
            reason = `Sens proche via la définition (« ${labelForEntry(item.entry)} »)`;
            break;
          }
        }
      }

      // Shared lexical root prefix (>= 5 chars) inside Français labels (e.g. luminosité ↔ lumineux/lumière)
      if (score < 58 && prefix5) {
        for (const tok of item.normFrenchTokens) {
          if (tok.startsWith(prefix5) && Math.abs(tok.length - normTok.length) <= 6) {
            score = Math.max(score, 58);
            reason = `Famille lexicale proche (« ${labelForEntry(item.entry)} »)`;
            break;
          }
        }
      }

      // Synonym token inside Nuance & Définition (only if nothing better yet)
      if (score < 52 && synonymPool.size > 0) {
        for (const syn of synonymPool) {
          if (syn.length >= 4 && item.normDefTokens.has(syn)) {
            score = Math.max(score, 52);
            reason = `Sens proche via « ${syn} » (« ${labelForEntry(item.entry)} »)`;
            break;
          }
        }
      }

      if (score > 0) {
        // Favor matching word class & concise French labels
        if (item.isVerb && inputLooksLikeVerb) score += 8;
        if (!item.isVerb && !inputLooksLikeVerb) score += 4;
        score -= Math.max(0, item.normPrimaryFrench.split(/\s+/).length - 1) * 3;
        if (candidateFormSet.has(item.normPrimaryFrench)) score += 10;
        record({ entry: item.entry, score, kind, reason });
      }
    }
  }

  // Layer 3: Typo / near-spelling fallback (only when no strong semantic match found)
  const bestSoFar = Math.max(0, ...Array.from(byEldarien.values()).map((c) => c.score));
  if (bestSoFar < 60 && normTok.length >= 4) {
    const maxDist = normTok.length >= 7 ? 2 : 1;
    for (const [key, entry] of exactMap.entries()) {
      if (key.includes(' ') || Math.abs(key.length - normTok.length) > maxDist) continue;
      if (key[0] !== normTok[0]) continue;
      const dist = levenshtein(normTok, key);
      if (dist >= 1 && dist <= maxDist) {
        record({
          entry,
          score: 56 - dist * 8,
          kind: 'typo',
          reason: `Orthographe proche (« ${labelForEntry(entry)} »)`,
          matchedKey: key,
        });
      }
    }
  }

  if (byEldarien.size === 0) return null;

  const ranked = Array.from(byEldarien.values()).sort((a, b) => b.score - a.score);
  const top = ranked[0];
  const verbTenseToUse = inputLooksLikeVerb && verbMorph ? verbMorph.tense : null;
  const eldarien = formatEntryEldarien(top.entry, verbTenseToUse);
  const matchedFrench = labelForEntry(top.entry);

  const alternatives: ClosestAlternative[] = ranked.slice(1, 4).map((alt) => ({
    french: labelForEntry(alt.entry),
    eldarien: formatEntryEldarien(alt.entry, verbTenseToUse),
    matchKind: alt.kind,
  }));

  const tenseSuffix =
    top.entry.eldarien.split('/')[0].trim().endsWith('-') && verbTenseToUse && verbMorph
      ? ` · ${verbMorph.tenseLabel}`
      : '';

  return {
    entry: top.entry,
    eldarien,
    matchedFrench,
    matchKind: top.kind,
    note: `${top.reason}${tenseSuffix}`,
    alternatives,
  };
}
