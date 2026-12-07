/* =====================================================================
   CONFIGURATION DU CALENDRIER DE L'AVENT DE LAURA
   Tout ce qui est personnel est ici : dates, mots, questions, photos.
   ===================================================================== */
window.CONFIG = {
  annee: 2026,
  prenom: 'Laura',
  titre: "Le calendrier de l'avent de Laura",
  debutAvent: '2026-12-01',   // jour 1
  dateNoel: '2026-12-25',     // pour le compteur
  coupleDepuis: '2026-07-08', // mise en couple (Le Mamba, Lille)

  /* Ouvertures en avance : { jour: 'date à partir de laquelle il s'ouvre' }.
     Les autres jours ne bougent pas. (Ouvrir un jour en avance ouvre aussi ceux d'avant.) */
  ouverturesAnticipees: { 1: '2026-11-30' },

  /* ---------- Photos (remplace les fichiers, garde les noms) ---------- */
  photos: {
    photo1: 'assets/photos/photo1.jpg',   // memory + taquin
    photo2: 'assets/photos/photo2.jpg',   // puzzle
    photo3: 'assets/photos/photo3.jpg',   // photo mystère (jour 21)
    finale: 'assets/photos/photo4.jpg'    // la meilleure photo (jour 24)
  },
  musique: 'assets/musique.mp3',          // optionnelle : si absente, le bouton disparaît

  /* ---------- Données personnelles ---------- */
  perso: {
    passion: 'Harry Potter',
    sport: 'boxe tous les mardis',
    numeroRue: 73,
    anniversaire: { jour: 21, mois: 'janvier' },
    premierVoyage: { lieu: 'Budapest', jour: 27, mois: 'novembre' },
    debutHistoire: 'Séville, pendant le hackathon de l\'ISG',
    lieuCouple: 'Le Mamba, Lille',
    souvenir: 'Dormir à deux sur ta terrasse à Séville après une soirée en boîte et une longue discussion',
    blagueBracelet: 'Qui t\'a offert ce bracelet, il est trop beau ?',
    blagueLadyMelody: 'Tu sais que ça parle d\'une musique'
  },

  /* ---------- Listes de mots ---------- */
  wordle: ['LAURA', 'MAMBA', 'LILLE', 'CRETE', 'BOXER'],
  pendu: ['SEVILLE', 'BUDAPEST', 'BRACELET', 'TERRASSE', 'HARRY POTTER'],
  motsMeles: ['SEVILLE', 'ISG', 'MAMBA', 'CRETE', 'BUDAPEST', 'LAURA', 'BOXE', 'POTTER', 'LILLE', 'TERRASSE'],

  /* ---------- Icônes de Noël (memory, etc.) ---------- */
  iconesNoel: ['🎄', '🎅', '⛄', '🦌', '🔔', '🍪', '🧦', '⭐'],

  /* ---------- Quiz couple (jour 8) : la bonne réponse est TOUJOURS la première ---------- */
  quizSeuil: 7,                 // victoire à partir de 7 bonnes réponses
  ecartsJours: [-4, 3, 8],      // fausses réponses proches pour la question « combien de jours »
  quiz: [
    { q: 'Où a-t-on commencé à se fréquenter ?', bonne: 'Séville', fausses: ['Lille', 'Barcelone', 'Paris'] },
    { q: 'Quel événement nous a rapprochés à Séville ?', bonne: 'Le hackathon de l\'ISG', fausses: ['Un voyage entre amis', 'Un festival', 'Un cours de danse'] },
    { q: 'À Séville, où a-t-on dormi à deux après une soirée en boîte et une longue discussion ?', bonne: 'Sur ta terrasse', fausses: ['Sur la plage', 'Dans un parc', 'Dans un hôtel'] },
    { q: 'Dans quel bar s\'est-on mis en couple ?', bonne: 'Le Mamba', fausses: ['Le Colibri', 'Le Lion', 'Le Monkey'] },
    { q: 'Quelle est la date de notre mise en couple ?', bonne: '8 juillet', fausses: ['1er juillet', '14 juillet', '21 juin'] },
    { q: 'Depuis combien de jours sommes-nous ensemble ?', jours: true },   // calculé automatiquement
    { q: 'D\'où vient le bracelet que je t\'ai offert ?', bonne: 'De Crète', fausses: ['De Barcelone', 'De Séville', 'De Budapest'] },
    { q: 'Qui t\'a offert ce bracelet, il est trop beau ?', bonne: 'Moi', fausses: ['Le père Noël', 'Dumbledore', 'Personne, il est né comme ça'] },
    { q: 'Lady Melody, ça parle de quoi ?', bonne: 'D\'une musique', fausses: ['D\'une dame', 'D\'un parfum', 'D\'un chien'] },
    { q: 'Où est notre premier voyage en couple ?', bonne: 'Budapest', fausses: ['Rome', 'Lisbonne', 'Prague'] }
  ],

  /* ---------- Plus ou moins (jour 22) ---------- */
  plusOuMoins: [
    { label: 'Le nombre de jours depuis qu\'on est ensemble', valeur: 'auto', max: 400 },
    { label: 'Le numéro de ta rue', valeur: 73, max: 150 },
    { label: 'Le jour de ton anniversaire (en janvier)', valeur: 21, max: 31 },
    { label: 'Le jour de notre départ pour Budapest (en novembre)', valeur: 27, max: 31 }
  ],

  /* ---------- Photo mystère (jour 21) : photo3 = selfie à Budapest (colline Gellért, vue sur le Danube) ---------- */
  devinePhoto: {
    question: 'Où cette photo a-t-elle été prise ?',
    bonne: 'Budapest',
    fausses: ['Prague', 'Vienne', 'Séville']
  },

  /* ---------- Message du grand final (jour 24) ---------- */
  messageFinal: [
    'Laura,',
    'Merci pour ces mois magnifiques, depuis Séville jusqu\'à Budapest.',
    'Merci de me faire rire, de prendre tout au premier degré (même mes blagues) et de dormir si tôt que je gagne toujours la dernière conversation.',
    'Joyeux Noël, mon amour. Ton vrai cadeau, c\'est ce soir. 🎁'
  ],

  /* Les cadeaux (nom, énigme, visuel) sont dans data/cadeaux.js */

  /* ---------- Les 24 jeux : titre + consigne ---------- */
  jeux: [
    { titre: 'Memory', consigne: 'Retrouve les 6 paires en 16 essais maximum.' },
    { titre: 'Taquin', consigne: 'Remets la photo dans l\'ordre en glissant les pièces.' },
    { titre: 'Puzzle', consigne: 'Replace chaque pièce au bon endroit.' },
    { titre: 'Simon du sapin', consigne: 'Répète la suite de lumières du sapin.' },
    { titre: 'Motus', consigne: 'Devine le mot en 6 essais : la première lettre t\'est offerte.' },
    { titre: 'Le pendu', consigne: 'Trouve le mot avant 7 erreurs.' },
    { titre: 'Mots mêlés', consigne: 'Retrouve tous les mots cachés.' },
    { titre: 'Quiz de nous deux', consigne: 'Réponds à 10 questions. 7 bonnes réponses pour gagner !' },
    { titre: 'Pluie de cadeaux', consigne: 'Attrape les cadeaux avec ton panier, évite le charbon.' },
    { titre: 'Boules en fuite', consigne: 'Éclate les boules de Noël qui montent.' },
    { titre: 'Le renne volant', consigne: 'Touche l\'écran pour sauter entre les tuyaux.' },
    { titre: 'Casse-flocons', consigne: 'Fais rebondir la balle et casse tous les flocons.' },
    { titre: 'Lutins coquins', consigne: 'Tape sur les lutins qui sortent des cheminées.' },
    { titre: 'Boules de neige', consigne: 'Lance tes boules de neige sur les cibles.' },
    { titre: 'Embouteillage de cœurs', consigne: 'Fais sortir les cœurs du parking pour que chaque petit bonhomme monte dans le cœur de sa couleur.' },
    { titre: 'Cartes à gratter', consigne: 'Gratte pour révéler le mot caché.' },
    { titre: 'Les 7 différences', consigne: 'Trouve les 7 différences entre les deux sapins.' },
    { titre: 'Objets cachés', consigne: 'Retrouve les objets cachés dans la scène.' },
    { titre: 'Labyrinthe', consigne: 'Mène le petit bonhomme jusqu\'au cadeau.' },
    { titre: 'Relie les points', consigne: 'Relie les points dans l\'ordre.' },
    { titre: 'Photo mystère', consigne: 'La photo se dévoile : devine où elle a été prise.' },
    { titre: 'Plus ou moins', consigne: 'Devine les chiffres de notre histoire.' },
    { titre: 'Coloriage', consigne: 'Colorie le sapin à ton goût.' },
    { titre: 'Le grand final', consigne: 'Le dernier jeu, et le plus beau message.' }
  ],

  /* ---------- Messages ({n} = numéro du jour, {quand} = « demain » / « dans 3 jours ») ---------- */
  messagesVerrouille: [
    'Hé Laura 😏 la case {n} ouvre {quand}. Pas de triche, je te vois !',
    'Doucement la curieuse ! La case {n} ouvre {quand}. Les cadeaux, ça s\'attend 🎁',
    'Ceci n\'est pas une blague, Laura (je précise, au cas où) : la case {n} ouvre {quand} 😌',
    'Non non non 🙈 La case {n} dort encore. Elle ouvre {quand}, tout comme toi elle se couche tôt.',
    'Même Dumbledore n\'ouvrirait pas la case {n} avant {quand} ✨',
    'Patience, championne ! 🥊 La case {n} ouvre {quand}. Garde ton crochet pour mardi.'
  ],
  messagesVictoire: [
    'Bravo ma championne ! 🏆 Redoutable… presque autant que ton crochet du droit.',
    'Gagné ! Même Dumbledore serait fier de toi ✨',
    'Victoire ! Tu l\'as fait avec classe, comme d\'habitude 💛',
    'Parfait ! Tu mérites ton cadeau, et un câlin en plus 🤗'
  ],
  messagesDefaite: [
    'Aïe, raté ! Même les plus grands sorciers ratent des sortilèges 🪄 Voilà quand même ton indice.',
    'Pas cette fois, mon cœur 💔 Mais je ne te laisse pas sans cadeau : voici ton indice.',
    'Perdu… mais ça arrive aux meilleurs. Ton crochet du droit était sûrement fatigué 🥊 Indice offert !',
    'Ce n\'est pas grave, il est sûrement tard pour toi 😴 Voilà ton indice quand même.'
  ],
  messagesPasser: [
    'Pas de souci, on passe 🙈 Mais la prochaine fois, je veux te voir jouer ! Voici ton indice.',
    'Case passée ! Je ne dirai rien à personne 🤫 Voilà ton indice.'
  ]
};
