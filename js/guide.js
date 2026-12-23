/**
 * On-screen help: the bubbles of the exploration and of the card duel, drawn by js/socle.js
 * over the real screen. Texts follow the device last used (mouse and keyboard, touch, gamepad).
 */
let inputKind = window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse';
const noteInput = kind => { inputKind = kind; };
window.addEventListener('pointerdown', e => noteInput(e.pointerType === 'touch' ? 'touch' : 'mouse'), true);
window.addEventListener('keydown', () => noteInput('mouse'), true);

const byDevice = texts => texts[inputKind];

/* ------------------------------------------------------------- TARGETS */
let guideScroll = null;

/** Brings a target into view (phones), remembering where the page was. */
function reveal(el, block = 'nearest') {
    if (el && el.getClientRects().length) {
        if (guideScroll === null) guideScroll = window.scrollY;
        el.scrollIntoView({ block, inline: 'nearest' });
    }
    return el;
}
const shown = (selector, block) => () => reveal(document.querySelector(selector), block);

/** Called when the game resumes: back to where the player was. */
function restoreGuideScroll() {
    if (guideScroll !== null) window.scrollTo(0, guideScroll);
    guideScroll = null;
}

/** Viewport rectangle of a spot of the room, given in canvas coordinates. */
function worldRect(left, top, width, height) {
    reveal(wCanvas);
    const box = wCanvas.getBoundingClientRect();
    const scale = wCanvas.clientWidth / WW;
    return {
        x: box.left + wCanvas.clientLeft + left * scale, y: box.top + wCanvas.clientTop + top * scale,
        w: width * scale, h: height * scale
    };
}
/** A character and its name tag. */
const actorRect = (x, y) => worldRect(x - 36, y - 48, 72, 100);

/** The duellist of this room to point at: the nearest one not yet beaten. */
function guideRival() {
    const near = n => Math.hypot(n.x - save.playerX, n.y - save.playerY) + (wonAgainst(n.id) ? 5000 : 0);
    return NPCS.filter(n => n.zone === save.currentZone).sort((a, b) => near(a) - near(b))[0];
}

/* --------------------------------------------------------------- STEPS */
function exploreSteps() {
    const padShown = () => !document.getElementById('virtual-touch-pad').classList.contains('hidden');
    const rival = guideRival();
    // Frozen when the bubbles are built, like their texts.
    const touchPad = inputKind === 'touch' && padShown();
    return [
        {
            title: 'Vous êtes Scaurus',
            text: 'Battez aux cartes les duellistes de l\'Académie. Les victoires rapportent des deniers et ouvrent de nouvelles salles.',
            at: () => actorRect(save.playerX, save.playerY)
        },
        {
            title: 'Marcher',
            text: byDevice({
                touch: padShown() ? 'Touchez le sol pour vous y rendre, ou servez-vous des flèches.' : 'Touchez le sol pour vous y rendre.',
                pad: 'Marchez avec le stick ou la croix. Les passages au bord de la salle mènent ailleurs.',
                mouse: 'Cliquez sur le sol, ou marchez avec ZQSD et les flèches. Les passages au bord de la salle mènent ailleurs.'
            }),
            // The touch pad when it is there, otherwise a passage of the room.
            at: () => {
                if (touchPad) return reveal(document.getElementById('virtual-touch-pad'));
                const p = (ZONES[save.currentZone] || ZONES.forum).portals[0];
                return worldRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h);
            }
        },
        {
            title: 'Défier un duelliste',
            text: byDevice({
                touch: 'Touchez un duelliste : Scaurus s\'approche et lui parle. Choisissez ensuite « Défier au Trias ».',
                pad: 'Approchez-vous d\'un duelliste et appuyez sur A. Choisissez ensuite « Défier au Trias ».',
                mouse: 'Cliquez sur un duelliste, ou approchez-vous et appuyez sur E. Choisissez ensuite « Défier au Trias ».'
            }),
            at: rival ? () => actorRect(rival.x, rival.y) : () => reveal(wCanvas)
        },
        {
            title: 'Vos cartes',
            text: byDevice({
                touch: '« Mes Cartes » sert à choisir les cinq cartes qui combattront.',
                pad: 'Y ouvre « Mes Cartes » : choisissez-y les cinq cartes qui combattront.',
                mouse: '« Mes Cartes » (touche C) sert à choisir les cinq cartes qui combattront.'
            }) + ' Attention : perdre un duel peut vous coûter la meilleure.',
            at: shown('#btn-open-cards-drawer')
        }
    ];
}

function duelSteps() {
    const solo = duel.mode === 'solo';
    const side = solo || duel.turn === 'p1' ? 'p1' : 'p2';
    const hand = `#duel-${side}-hand`;
    const how = byDevice({
        touch: 'touchez-en une, puis une case libre du plateau.',
        pad: 'choisissez-en une avec la croix et A, puis une case libre et A.',
        mouse: 'cliquez-en une (ou touches 1 à 5), puis une case libre du plateau.'
    });
    return [
        {
            title: 'Le but',
            text: (solo ? 'Finissez avec plus de cartes à votre couleur (le bleu) que l\'adversaire.' : 'Joueur 1 en bleu, Joueur 2 en rouge : finissez avec le plus de cartes à votre couleur.') +
                ' La carte restée en main compte aussi.',
            at: shown('#duel-topbar')
        },
        {
            title: solo ? 'Voici votre main' : `La main du Joueur ${side === 'p1' ? 1 : 2}`,
            text: `À votre tour, ${how}`,
            at: shown(hand)
        },
        {
            title: 'Quatre chiffres',
            text: 'Un par côté : haut, gauche, droite, bas. Plus il est grand, plus le côté est fort (A vaut 10).',
            at: shown(`${hand} .font-mono-num`)
        },
        {
            title: 'Prendre une carte',
            text: 'Posez contre une carte adverse : si votre chiffre est plus fort que celui qu\'il touche, elle passe à votre couleur. On ne prend qu\'au moment où l\'on pose.',
            at: shown('#duel-grid', 'end')
        }
    ];
}

function prepSteps() {
    return [
        {
            title: 'Cinq cartes',
            text: 'Voici la main qui va combattre. Touchez ou cliquez une carte choisie pour la retirer.',
            at: shown('#deckprep-slots')
        },
        {
            title: 'La réserve',
            text: 'Complétez la main avec les cartes disponibles. Les chiffres les plus grands sont les plus forts.',
            at: shown('#deckprep-pool')
        },
        {
            title: 'Au combat',
            text: 'Avec cinq cartes, ce bouton s\'allume et passe à la suite.',
            at: shown('#deckprep-btn-confirm')
        }
    ];
}

/** General presentation; `replay` adds the bubble of the title button. */
function overviewSteps(replay = false) {
    const steps = [
        {
            title: 'L\'Académie',
            text: 'Explorez les salles et défiez les duellistes à un jeu de cartes sur neuf cases. Les victoires rapportent des deniers et ouvrent de nouvelles salles.'
        },
        {
            title: 'Prendre une carte',
            text: 'Chaque carte a un chiffre par côté. Posez contre une carte adverse : si votre chiffre est plus fort que celui qu\'il touche, elle passe à votre couleur.'
        },
        {
            title: 'Gagner le duel',
            text: 'Quand les neuf cases sont pleines, le plus de cartes à sa couleur l\'emporte, main comprise. À deux sur le même écran : « Versus 2 joueurs ».'
        }
    ];
    if (replay) steps.push({ title: 'L\'aide revient', text: 'Les bulles sur l\'écran reviendront à votre prochaine partie. « Comment jouer » est aussi dans le menu Pause.' });
    return steps;
}

/** Bubbles of the screen the player is on (« Comment jouer » of the pause menu). */
function guideSteps() {
    if (topOverlay()) return overviewSteps();
    const view = currentView();
    if (view === 'explore') return exploreSteps();
    if (view === 'duel' && isDuelRunning() && !duel.veiled) return duelSteps();
    if (view === 'deckprep') return prepSteps();
    return overviewSteps();
}

/* ------------------------------------------------------------ TRIGGERS */
const RECIT_INTRO = [
    { title: 'L\u2019Académie des cartes', text: 'Au Jardin de Balamb, on règle les querelles au Trias : neuf cases, dix cartes, et l\u2019honneur pour enjeu. Vous arrivez avec un jeu modeste et beaucoup d\u2019audace.' },
    { title: 'Le temps se dérègle', text: 'De salle en salle, les maîtres parlent d\u2019une magicienne qui veut figer les heures. Elle ne redoute qu\u2019une chose : perdre aux cartes.' },
    { title: 'L\u2019abbé Benoît, joueur à ses heures', text: '« Je ne parie jamais, sauf des noix. Jouez franc, et rendez ce que vous gagnez en trop. »\n\nTempus fugit, virtus manet.', ok: 'Entrer à l\u2019Académie' }
];
const RECIT_FIN = [
    { title: 'La dernière carte', text: 'La tyrane est scellée et les horloges de l\u2019Académie repartent toutes à la même heure, ce qui n\u2019était jamais arrivé.' },
    { title: 'Tempus fugit, virtus manet', text: '« Le temps fuit, la vertu demeure. »\nL\u2019abbé Benoît vous rend vos noix : il a perdu, et il en est ravi. Votre nom rejoint ceux des maîtres du Trias.', ok: 'Fermer le livre' }
];
const firstExploreGuide = () => Salle.firstGuide('recit', RECIT_INTRO).then(() => Salle.firstGuide('exploration', exploreSteps()));
const firstDuelGuide = () => Salle.firstGuide(duel.mode === 'solo' ? 'duel' : 'versus', duelSteps());

document.getElementById('btn-title-guide').onclick = () => {
    Salle.resetGuides();
    Salle.guide(overviewSteps(true));
};
