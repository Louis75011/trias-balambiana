/**
 * Extension des données : 30 cartes (c71-c100), 3 salles, 8 adversaires,
 * paquets, prix et conditions d'ouverture du parcours.
 */
(() => {
    const card = (id, lvl, cat, name, el, v, bg1, bg2, desc, fam) =>
        ({ id, lvl, cat, name, el, n: v[0], e: v[1], s: v[2], w: v[3], bg1, bg2, desc, fam });

    CARDS_DB.push(
        card('c71', 1, 'Monstre', 'Bogomil Ruber', 'ignis', [3, 5, 1, 2], '#fecaca', '#9f1239', 'Scarabée braise à corne unique, cousin colérique du Bogomil.', 'bestiaire'),
        card('c72', 1, 'Monstre', 'Avis Didulus', 'ventus', [2, 5, 3, 1], '#fef9c3', '#ca8a04', 'Poussin coureur encore coiffé de sa coquille.', 'bestiaire'),
        card('c73', 1, 'Monstre', 'Larva Crystallina', 'glacies', [1, 2, 5, 4], '#e0f2fe', '#0369a1', 'Larve de givre aux anneaux transparents.', 'bestiaire'),
        card('c74', 2, 'Monstre', 'Bogomil Aureus', 'lux', [4, 4, 3, 3], '#fef3c7', '#a16207', 'Scarabée doré, porte-bonheur des cadets.', 'bestiaire'),
        card('c75', 2, 'Monstre', 'Avis Dido Nigra', 'umbra', [6, 3, 1, 4], '#c4b5fd', '#1e1b4b', 'Coureur nocturne au plumage d\'encre.', 'bestiaire'),
        card('c76', 2, 'Monstre', 'Larva Fulminea', 'fulgur', [2, 6, 4, 2], '#fef08a', '#6b21a8', 'Chenille électrique aux antennes crépitantes.', 'bestiaire'),
        card('c77', 3, 'Monstre', 'Chrysalis Dormiens', 'terra', [3, 3, 7, 5], '#d9f99d', '#3f6212', 'Cocon qui rêve de ses futures ailes.', 'bestiaire'),
        card('c78', 3, 'Monstre', 'Papilio Noctis', 'umbra', [6, 5, 2, 4], '#a5b4fc', '#312e81', 'Phalène aux ailes ocellées de lune.', 'bestiaire'),
        card('c79', 3, 'Monstre', 'Mumba Rufus', 'ignis', [5, 4, 3, 6], '#fed7aa', '#9a3412', 'Petit être roux à crinière, répète tout ce qu\'on lui dit.'),
        card('c80', 4, 'Monstre', 'Avis Dido Bellica', 'ventus', [7, 5, 3, 5], '#fde68a', '#92400e', 'Oiseau de guerre casqué et caparaçonné.', 'bestiaire'),
        card('c81', 4, 'Monstre', 'Bogomil Loricatus', 'terra', [3, 4, 7, 6], '#99f6e4', '#134e4a', 'Scarabée cuirassé de plaques rivetées.', 'bestiaire'),
        card('c82', 4, 'Monstre', 'Canis Angelus', 'lux', [6, 3, 6, 5], '#fde68a', '#334155', 'Chienne fidèle au foulard bleu, bondit au bon moment.'),
        card('c83', 5, 'Héros', 'Gladiator Brutus', 'none', [6, 6, 5, 4], '#fecdd3', '#7f1d1d', 'Casque à cimier, bouclier rond et glaive court.'),
        card('c84', 5, 'Héros', 'Sagittaria Vala', 'ventus', [7, 4, 3, 7], '#bbf7d0', '#14532d', 'Archère encapuchonnée aux tresses rousses.'),
        card('c85', 5, 'Héros', 'Faber Ferrarius', 'ignis', [4, 7, 7, 3], '#fed7aa', '#451a03', 'Forgeron à lunettes de soudure et marteau lourd.'),
        card('c86', 6, 'Boss', 'Larva Regina', 'terra', [5, 5, 8, 5], '#bbf7d0', '#064e3b', 'Mère de toutes les larves, couronnée de chitine.', 'bestiaire'),
        card('c87', 6, 'Boss', 'Avis Dido Maxima', 'ventus', [8, 5, 3, 7], '#fef08a', '#9a3412', 'La reine des coureurs, haute comme un portique.', 'bestiaire'),
        card('c88', 6, 'Héros', 'Eques Lanceator', 'lux', [8, 3, 4, 8], '#e2e8f0', '#1e3a8a', 'Chevalier au heaume clos, lance et cape azur.'),
        card('c89', 6, 'Héros', 'Piscator', 'aqua', [3, 8, 7, 5], '#bae6fd', '#155e75', 'Vieux pêcheur au chapeau de paille et harpon de fer.'),
        card('c90', 7, 'Boss', 'Bogomil Colossus', 'terra', [6, 8, 8, 3], '#5eead4', '#042f2e', 'Le scarabée-forteresse des légendes de dortoir.', 'bestiaire'),
        card('c91', 7, 'Héros', 'Ventosa', 'ventus', [8, 4, 6, 7], '#e0e7ff', '#3730a3', 'Cheveux d\'argent, cache-oeil et grande étoile de jet. FUREUR.'),
        card('c92', 7, 'Héros', 'Tonans', 'fulgur', [5, 8, 7, 5], '#fde68a', '#422006', 'Colosse au bâton de combat, finit chaque phrase par « tu vois ».'),
        card('c93', 7, 'Héros', 'Trifolium', 'none', [7, 7, 4, 7], '#bbf7d0', '#166534', 'Valet du Cercle, bonnet à grelots et éventail de cartes.'),
        card('c94', 8, 'Invocation', 'Phoenix', 'ignis', [7, 9, 3, 7], '#fef08a', '#b91c1c', 'Oiseau de cendre qui relève les vaincus.'),
        card('c95', 8, 'Invocation', 'Cerberus', 'none', [6, 6, 9, 5], '#fecaca', '#1c1917', 'Molosse à trois têtes, gardien des passages.'),
        card('c96', 8, 'Invocation', 'Pampa Magnus', 'terra', [9, 8, 2, 7], '#fef9c3', '#15803d', 'Cactus géant : mille aiguilles et pas une de moins.'),
        card('c97', 9, 'Invocation', 'Pandaemonium', 'ventus', [10, 2, 7, 8], '#c7d2fe', '#1e1b4b', 'Colosse portant la tempête sur ses épaules.'),
        card('c98', 9, 'Invocation', 'Fratres', 'terra', [4, 9, 10, 4], '#fed7aa', '#431407', 'Deux frères cornus, le grand et le petit, inséparables.'),
        card('c99', 10, 'Héros', 'Rex Chartarum', 'none', [9, 9, 3, 8], '#fef3c7', '#581c87', 'Le Roi du Cercle. Nul ne sait où il range ses cartes.'),
        card('c100', 10, 'Boss', 'Adela Tyranna', 'umbra', [8, 10, 10, 2], '#fbcfe8', '#450a0a', 'Tyrane scellée sur la lune, coiffe immense et regard de braise.')
    );

    CARDS_DB.find(c => c.id === 'c27').el = 'ignis';
    ['c01', 'c02', 'c03'].forEach(id => { CARDS_DB.find(c => c.id === id).fam = 'bestiaire'; });
    CARDS_DB.sort((a, b) => a.lvl - b.lvl || parseInt(a.id.slice(1), 10) - parseInt(b.id.slice(1), 10));
    CARDS_DB.forEach(c => { CARDS_MAP[c.id] = c; });

    /* ------------------------------------------------------------------ SALLES */
    Object.assign(ZONES, {
        portus: {
            id: 'portus', name: 'Portus Piscatorum (Havre des Pêcheurs)', levelBadge: 'Niv. VI - VII · Havre',
            badgeClass: 'bg-cyan-100 border-cyan-700/40 text-cyan-900', theme: 'portus', laws: ['open', 'elemental'], trade: 'one',
            portals: [{ to: 'plaine', label: '↑ VERS LA PLAINE', x: 520, y: 78, w: 150, h: 46, spawnX: 520, spawnY: 440 }]
        },
        sodalitas: {
            id: 'sodalitas', name: 'Sodalitas Chartarum (Cercle Secret)', levelBadge: 'Niv. VII - X · Secret',
            badgeClass: 'bg-fuchsia-100 border-fuchsia-700/40 text-fuchsia-900', theme: 'sodalitas', laws: ['plus', 'same'], trade: 'one',
            portals: [{ to: 'bibliotheca', label: '↓ VERS BIBLIOTHECA', x: 520, y: 520, w: 150, h: 42, spawnX: 520, spawnY: 160 }]
        },
        selene: {
            id: 'selene', name: 'Statio Selenes (Base Lunaire)', levelBadge: 'Niv. IX - X · Épilogue',
            badgeClass: 'bg-slate-200 border-slate-700/50 text-slate-900', theme: 'selene', laws: ['same', 'plus', 'samewall', 'suddendeath'], trade: 'diff',
            portals: [{ to: 'sanctuarium', label: '← RETOUR SANCTUARIUM', x: 76, y: 292, w: 66, h: 165, spawnX: 865, spawnY: 292 }]
        }
    });
    ZONES.plaine.portals.push({ to: 'portus', label: '↓ Portus Piscatorum [Niv. VI-VII]', x: 520, y: 520, w: 150, h: 42, spawnX: 520, spawnY: 160 });
    ZONES.bibliotheca.portals.push({ to: 'sodalitas', label: '↑ Porte dérobée', x: 520, y: 78, w: 130, h: 42, spawnX: 520, spawnY: 440 });
    ZONES.sanctuarium.portals.push({ to: 'selene', label: 'STATIO SELENES ➔', x: 956, y: 292, w: 66, h: 165, spawnX: 165, spawnY: 292 });

    /* -------------------------------------------------------------- ADVERSAIRES */
    const foe = (o) => Object.assign({ skin: '#fed7aa', pantsColor: '#1e293b', skirtColor: '#1e293b', acc: [] }, o, { levelStr: 'Niv. ' + ROMAN[o.levelNum] });
    NPCS.push(
        foe({ id: 'npc_piscator', name: 'Vieux Piscator', gender: 'M', levelNum: 6, role: 'Pêcheur philosophe • Portus', zone: 'portus', x: 300, y: 300,
            hair: '#e2e8f0', hairStyle: 'straw', topColor: '#155e75', weapon: 'harpoon', acc: ['beard'],
            quote: 'Ici on pêche, on attend, et on pose la bonne carte au bon courant.', favRules: ['elemental'], trade: 'one', reward: 520, sig: 'c89',
            deck: ['c82', 'c85', 'c89', 'c87', 'c88'] }),
        foe({ id: 'npc_ventosa', name: 'Ventosa', gender: 'F', levelNum: 7, role: 'Comité de discipline • Portus', zone: 'portus', x: 640, y: 235,
            hair: '#cbd5e1', hairStyle: 'short', topColor: '#1e1b4b', skirtColor: '#312e81', weapon: 'shuriken', acc: ['eyepatch'],
            quote: 'DUEL. MAINTENANT.', favRules: ['same'], trade: 'diff', reward: 620, sig: 'c91',
            deck: ['c91', 'c80', 'c87', 'c88', 'c43'] }),
        foe({ id: 'npc_tonans', name: 'Tonans', gender: 'M', levelNum: 7, role: 'Gros bras bavard • Portus', zone: 'portus', x: 760, y: 390,
            hair: '#18181b', hairStyle: 'bald', topColor: '#78350f', skin: '#d6a77a', weapon: 'staff', acc: ['beard'],
            quote: 'Moi je joue au feeling, tu vois ? Les cartes tirées au sort, tu vois ?', favRules: ['random', 'open'], trade: 'one', reward: 600, sig: 'c92',
            deck: ['c92', 'c86', 'c90', 'c41', 'c89'] }),
        foe({ id: 'npc_trifolium', name: 'Trifolium', gender: 'M', levelNum: 7, role: 'Valet du Cercle • Sodalitas', zone: 'sodalitas', x: 300, y: 260,
            hair: '#16a34a', hairStyle: 'jester', topColor: '#166534', pantsColor: '#14532d', weapon: 'cards', acc: ['glasses'],
            quote: 'Chut ! Personne ne doit savoir que le Cercle existe. Une partie ?', favRules: ['random', 'plus'], trade: 'one', reward: 700, sig: 'c93',
            deck: ['c93', 'c90', 'c91', 'c44', 'c42'] }),
        foe({ id: 'npc_cor', name: 'Domina Cor', gender: 'F', levelNum: 8, role: 'Dame de Coeur • Sodalitas', zone: 'sodalitas', x: 750, y: 260,
            hair: '#be123c', hairStyle: 'twin', topColor: '#9f1239', skirtColor: '#881337', weapon: 'fan',
            quote: 'Tu as battu huit duellistes pour arriver ici. Montre-moi pourquoi.', favRules: ['open', 'same', 'plus'], trade: 'diff', reward: 900, sig: 'c95',
            deck: ['c95', 'c94', 'c48', 'c50', 'c93'] }),
        foe({ id: 'npc_rex', name: 'Rex Chartarum', gender: 'M', levelNum: 10, role: 'Roi du Cercle • Sodalitas', zone: 'sodalitas', x: 520, y: 205,
            hair: '#f8fafc', hairStyle: 'crown', topColor: '#581c87', isRobe: true, weapon: 'cane', acc: ['beard', 'glasses', 'cape'],
            quote: 'J\'ai l\'air d\'un vieux monsieur ordinaire. Mes cartes, beaucoup moins.', favRules: ['same', 'plus', 'samewall', 'random'], trade: 'diff', reward: 2200, sig: 'c99',
            deck: ['c99', 'c60', 'c61', 'c63', 'c96'] }),
        foe({ id: 'npc_pietrus', name: 'Navarcha Pietrus', gender: 'M', levelNum: 9, role: 'Opérateur de la station • Selene', zone: 'selene', x: 340, y: 300,
            hair: '#78350f', hairStyle: 'bubble', topColor: '#e2e8f0', pantsColor: '#94a3b8', weapon: 'none',
            quote: 'En apesanteur, les cartes retombent toujours face visible. Presque toujours.', favRules: ['open', 'plus'], trade: 'diff', reward: 1400, sig: 'c97',
            deck: ['c94', 'c96', 'c97', 'c98', 'c66'] }),
        foe({ id: 'npc_adela', name: 'Adela Tyranna', gender: 'F', levelNum: 10, role: 'Tyrane scellée • Selene', zone: 'selene', x: 700, y: 270,
            hair: '#7f1d1d', hairStyle: 'crown_horns', topColor: '#450a0a', skirtColor: '#1c1917', skin: '#e7d3c9', weapon: 'scepter', acc: ['cape', 'tattoo'],
            quote: 'Le sceau est brisé. Il ne reste que toi et tes petits cartons.', favRules: ['same', 'plus', 'samewall', 'elemental'], trade: 'all', reward: 3000, sig: 'c100',
            deck: ['c100', 'c98', 'c97', 'c68', 'c69'] })
    );

    // Les nouvelles cartes circulent aussi chez les adversaires d'origine.
    const decks = {
        npc_marcus: ['c01', 'c71', 'c03', 'c73', 'c05'], npc_silvia: ['c02', 'c72', 'c06', 'c07', 'c08'],
        npc_celsus: ['c07', 'c74', 'c09', 'c10', 'c11'], npc_aurelia: ['c08', 'c75', 'c12', 'c76', 'c14'],
        npc_livia: ['c09', 'c11', 'c77', 'c15', 'c16'], npc_gaius: ['c15', 'c79', 'c18', 'c78', 'c20'],
        npc_flavius: ['c16', 'c17', 'c78', 'c21', 'c22'], npc_titus: ['c23', 'c81', 'c26', 'c28', 'c80'],
        npc_irvinus: ['c29', 'c84', 'c31', 'c83', 'c33'], npc_numismarius: ['c85', 'c30', 'c33', 'c34', 'c35'],
        npc_rinoa: ['c82', 'c32', 'c34', 'c35', 'c37'], npc_valeria: ['c86', 'c39', 'c41', 'c42', 'c46']
    };

    // Matériel distinctif des adversaires d'origine : coiffes, accessoires, armes.
    const looks = {
        npc_marcus: { acc: ['goggles'] }, npc_celsus: { acc: ['tattoo'] },
        npc_aurelia: { hairStyle: 'ponytail', acc: ['shield'], weapon: 'lance' }, npc_livia: { hairStyle: 'braids' },
        npc_gaius: { acc: ['beard'], weapon: 'axe' }, npc_flavius: { hairStyle: 'hood', acc: ['glasses'] },
        npc_quistia: { acc: ['glasses'] }, npc_titus: { hairStyle: 'greathelm', acc: ['shield'] },
        npc_numismarius: { acc: ['moustache', 'glasses'], weapon: 'cards' }, npc_severus: { acc: ['scar', 'cape'] },
        npc_caelius: { acc: ['beard'] }, npc_valeria: { hairStyle: 'hood', weapon: 'bow' },
        npc_laguna: { hairStyle: 'ponytail', weapon: 'mgun' }, npc_miles_cassius: { acc: ['shield', 'cape'] },
        npc_caraway: { acc: ['moustache'], weapon: 'cane' }, npc_pyro_vulcanus: { hairStyle: 'mohawk', weapon: 'hammer' },
        npc_bruma_priestess: { hairStyle: 'twin', weapon: 'fan' }, npc_edea: { acc: ['cape'] }
    };

    NPCS.forEach(n => {
        if (decks[n.id]) n.deck = decks[n.id];
        Object.assign(n, looks[n.id] || {});
        NPCS_MAP[n.id] = n;
    });
})();

/* ------------------------------------------------------------------ ÉCONOMIE */
const SINGLE_PRICE = [0, 30, 60, 110, 180, 280, 440, 680, 1080, 1680, 2800];
const SELL_PRICE = [0, 8, 15, 28, 45, 70, 110, 170, 270, 420, 700];

const PACKS = [
    { id: 'tiro', name: 'Paquet Tiro', icon: '🟢', price: 90, desc: 'Niveaux I et II', pool: c => c.lvl <= 2 },
    { id: 'bestia', name: 'Paquet Bestiaire', icon: '🪲', price: 220, desc: 'Bogomils, oiseaux Dido et larves (I à VII)', pool: c => c.fam === 'bestiaire' },
    { id: 'legio', name: 'Paquet Legio', icon: '🔵', price: 260, desc: 'Niveaux III et IV', pool: c => c.lvl === 3 || c.lvl === 4 },
    { id: 'centurio', name: 'Paquet Centurio', icon: '🟠', price: 650, desc: 'Niveaux V et VI', pool: c => c.lvl === 5 || c.lvl === 6 },
    { id: 'heros', name: 'Paquet des Héros', icon: '🗡️', price: 1100, desc: 'Héros des niveaux V à IX', pool: c => c.cat === 'Héros' && c.lvl <= 9 },
    { id: 'praetor', name: 'Paquet Praetor', icon: '🟣', price: 1500, desc: 'Niveaux VII et VIII', pool: c => c.lvl === 7 || c.lvl === 8 },
    { id: 'numina', name: 'Paquet Numina', icon: '✨', price: 2300, desc: 'Invocations des niveaux VIII et IX', pool: c => c.cat === 'Invocation' }
];

/* ------------------------------------------------------------------ PARCOURS */
const wonAgainst = id => !!(save && save.npcRecords[id] && save.npcRecords[id].w > 0);
const wonInZone = zoneId => NPCS.some(n => n.zone === zoneId && wonAgainst(n.id));
const beatenCount = () => NPCS.filter(n => wonAgainst(n.id)).length;
const playerRank = () => NPCS.reduce((best, n) => wonAgainst(n.id) ? Math.max(best, n.levelNum) : best, 0);

const ZONE_GATES = {
    plaine: { ok: () => beatenCount() >= 1, hint: 'Remportez un premier duel pour ouvrir le Portique Extérieur.' },
    portus: { ok: () => wonInZone('plaine'), hint: 'Battez un duelliste de la Plaine.' },
    galbadia: { ok: () => wonInZone('plaine'), hint: 'Battez un duelliste de la Plaine.' },
    caverna: { ok: () => wonInZone('galbadia'), hint: 'Battez un duelliste de l\'Hortus Galbadiae.' },
    sanctuarium: { ok: () => wonInZone('caverna'), hint: 'Battez un gardien de la Caverna Ignis.' },
    selene: { ok: () => wonAgainst('npc_ultimecia'), hint: 'Triomphez de l\'Impératrice Ultimecia.' },
    sodalitas: { ok: () => beatenCount() >= 8, hint: 'La porte reste close : battez 8 duellistes différents.' }
};
const isZoneUnlocked = zoneId => !ZONE_GATES[zoneId] || ZONE_GATES[zoneId].ok();
