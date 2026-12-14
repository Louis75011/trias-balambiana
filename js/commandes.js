/**
 * Clavier, pad tactile, manette (y compris navigation des menus), plein écran,
 * version, mode hors ligne et démarrage.
 */
const VERSION = '1.4.0';

const currentView = () => VIEWS.find(v => isShown(`view-${v}`)) || 'title';
const exploring = () => currentView() === 'explore' && !topOverlay();

/** Ferme la fenêtre du dessus, ou revient en arrière depuis la vue en cours. */
function closeTopLayer() {
    const top = topOverlay();
    if (top === 'duel-end-modal' || top === 'pass-modal') return;
    if (top === 'npc-modal') { closeNpcDialog(); return; }
    if (top === 'rules-modal') { closeRulesModal(); return; }
    if (top === 'cards-drawer-modal') { closeCardsDrawer(); return; }
    if (top) { document.getElementById(top).classList.add('hidden'); return; }
    const view = currentView();
    if (view === 'duel') askRageQuit();
    else if (view === 'shop') switchView('explore');
    else if (view === 'deckprep') document.getElementById('deckprep-btn-cancel').click();
}

function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
}

/* ----------------------------------------------------------- CLAVIER */
const MOVE_CODES = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'];

window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') { e.preventDefault(); closeTopLayer(); return; }
    if (e.target.tagName === 'SELECT') return;
    const key = e.key.toLowerCase();
    const top = topOverlay();
    const view = currentView();

    if (key === 'f') { toggleFullscreen(); return; }
    if ((key === 'c' || key === 'i') && view !== 'title' && view !== 'duel' && !versusFromTitle()) {
        if (top === 'cards-drawer-modal') closeCardsDrawer(); else if (!top) openCardsDrawer();
        return;
    }
    if (key === 'r') {
        if (top === 'rules-modal') closeRulesModal(); else if (!top) openRulesModal();
        return;
    }
    if ((top === 'duel-end-modal' || top === 'pass-modal') && (e.code === 'Space' || key === 'enter')) {
        e.preventDefault();
        if (!e.repeat) document.getElementById(top === 'pass-modal' ? 'pass-btn-ready' : 'duel-end-btn-ok').click();
        return;
    }
    // Physical key codes: on AZERTY the digit row types symbols without Shift.
    const digit = /^(?:Digit|Numpad)([1-5])$/.exec(e.code);
    if (view === 'duel' && !top && isDuelRunning() && digit) {
        const i = Number(digit[1]) - 1;
        if (duel.hands[duel.turn][i]) duelSelect(duel.turn, i);
        return;
    }
    if (exploring()) {
        if (MOVE_CODES.includes(e.code)) { e.preventDefault(); wKeys[e.code] = true; }
        if (key === 'e' || e.code === 'Space' || key === 'enter') {
            e.preventDefault();
            if (document.activeElement) document.activeElement.blur();
            if (!e.repeat && currentActionFn) currentActionFn();
        }
    }
});
window.addEventListener('keyup', (e) => { delete wKeys[e.code]; });
window.addEventListener('blur', releaseInputs);

/** Forget held keys, touches and stick, so nothing keeps walking after a pause or a focus loss. */
function releaseInputs() {
    wKeys = {};
    vPadDir = { up: false, down: false, left: false, right: false };
    gpStick = { x: 0, y: 0 };
}

/* --------------------------------------------------------- PAD TACTILE */
document.querySelectorAll('.vpad-dir').forEach(btn => {
    const set = (on) => (e) => { e.preventDefault(); vPadDir[btn.dataset.vdir] = on; };
    btn.style.touchAction = 'none';
    btn.addEventListener('pointerdown', set(true));
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => btn.addEventListener(type, set(false)));
});
document.getElementById('vpad-btn-action').onclick = () => { if (exploring() && currentActionFn) currentActionFn(); };

/* ------------------------------------------------------------- MANETTE */
let padFocus = null;
let padFocusPos = { x: 0, y: 0 };
let navRepeatAt = 0;

function focusables() {
    const top = topOverlay();
    const roots = top ? [document.getElementById(top)]
        : [document.getElementById('main-header'), document.getElementById(`view-${currentView()}`)];
    return roots.flatMap(root => [...root.querySelectorAll('button:not([disabled]), [onclick], input, select')])
        .filter(el => el.getClientRects().length > 0);
}
const centre = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

function setPadFocus(el) {
    if (padFocus) padFocus.classList.remove('pad-focus');
    padFocus = el;
    if (!el) return;
    el.classList.add('pad-focus');
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    padFocusPos = centre(el);
}

/** Retrouve la cible la plus proche après un rafraîchissement de l'écran. */
function currentPadTarget(list) {
    if (padFocus && list.includes(padFocus)) return padFocus;
    const near = [...list].sort((a, b) => {
        const p = centre(a), q = centre(b);
        return Math.hypot(p.x - padFocusPos.x, p.y - padFocusPos.y) - Math.hypot(q.x - padFocusPos.x, q.y - padFocusPos.y);
    })[0];
    setPadFocus(near || null);
    return near || null;
}

function movePadFocus(dx, dy) {
    const list = focusables();
    if (!list.length) return;
    if (!padFocus || !list.includes(padFocus)) { currentPadTarget(list); return; }
    if (padFocus.tagName === 'SELECT' && dx) {
        padFocus.selectedIndex = Math.max(0, Math.min(padFocus.options.length - 1, padFocus.selectedIndex + dx));
        padFocus.dispatchEvent(new Event('change'));
        return;
    }
    const from = centre(padFocus);
    let best = null, bestScore = Infinity;
    list.forEach(el => {
        if (el === padFocus) return;
        const p = centre(el);
        const along = (p.x - from.x) * dx + (p.y - from.y) * dy;
        const across = Math.abs((p.x - from.x) * dy) + Math.abs((p.y - from.y) * dx);
        if (along <= 4) return;
        const score = along + across * 2.5;
        if (score < bestScore) { bestScore = score; best = el; }
    });
    if (best) setPadFocus(best);
}

/** Every connected pad is merged, so either player can use their own in Versus. */
function readPads() {
    const pads = (navigator.getGamepads ? [...navigator.getGamepads()] : []).filter(p => p && p.connected);
    if (!pads.length) return null;
    const buttons = [];
    const axes = [0, 0];
    pads.forEach(pad => {
        pad.buttons.forEach((b, i) => { buttons[i] = buttons[i] || b.pressed; });
        [0, 1].forEach(i => { if (Math.abs(pad.axes[i] || 0) > Math.abs(axes[i])) axes[i] = pad.axes[i]; });
    });
    return { buttons, axes };
}

function pollGamepadInput() {
    requestAnimationFrame(pollGamepadInput);
    const gp = readPads();
    gpStick = { x: 0, y: 0 };
    if (!gp) { gpPrevBtn = []; return; }
    if (gp.buttons.some(Boolean) || gp.axes.some(a => Math.abs(a) > 0.5)) noteInput('pad');
    // The common menu reads the pads itself.
    if (Salle.isOpen()) { gpPrevBtn = gp.buttons; return; }

    const held = i => !!gp.buttons[i];
    const pressed = i => held(i) && !gpPrevBtn[i];
    const axis = i => Math.abs(gp.axes[i]) > 0.28 ? gp.axes[i] : 0;
    const dirX = (held(15) ? 1 : 0) - (held(14) ? 1 : 0) || axis(0);
    const dirY = (held(13) ? 1 : 0) - (held(12) ? 1 : 0) || axis(1);

    // Select: the game's own settings window (Start is the pause menu).
    if (pressed(8) && !versusFromTitle()) {
        if (topOverlay() === 'settings-modal') closeSettingsModal(); else if (!topOverlay()) openSettingsModal();
    }

    if (exploring()) {
        setPadFocus(null);
        gpStick = { x: dirX, y: dirY };
        if (pressed(0) && currentActionFn) currentActionFn();
        if (pressed(3)) openCardsDrawer();
        if (pressed(2)) openRulesModal();
        if (pressed(4)) openRivalsModal();
        if (pressed(5)) openMapModal();
    } else {
        const now = performance.now();
        if (!dirX && !dirY) navRepeatAt = 0;
        else if (now >= navRepeatAt) {
            navRepeatAt = now + (navRepeatAt ? 160 : 380);
            if (Math.abs(dirX) > Math.abs(dirY)) movePadFocus(Math.sign(dirX), 0);
            else movePadFocus(0, Math.sign(dirY));
        }
        if (pressed(0)) {
            const el = currentPadTarget(focusables());
            if (el) el.click();
        }
        if (pressed(1)) closeTopLayer();
    }
    gpPrevBtn = gp.buttons;
}

/* ------------------------------------------------- PAUSE ET RÉGLAGES */
/** Back to the title: a running solo duel is forfeited, the adventure is stored. */
function returnToTitle() {
    if (isDuelRunning() && duel.mode === 'solo') applyForfeit();
    closeDuel();
    if (adventure) persistGameSave(false);
    closeAllWindows();
    prep = null;
    switchView('title');
}

/** Start opens the pause menu over any window, except while the opening signatures play (they take the button). */
const startMayPause = () => !(window.SalleIntro && window.SalleIntro.active());

Salle.init({
    id: 'trias-balambiana',
    music: false,
    sfx: true,
    onVolume: ({ sfx: level }) => onSfxSlider(level),
    difficulty: true,
    onDifficulty: noteDifficulty,
    saveKeys: [SAVE_KEY, SETTINGS_KEY],
    records: recordRows,
    controls: [
        ['Marcher', 'ZQSD, flèches, clic', 'Stick, croix'],
        ['Parler, interagir', 'E, Espace, Entrée', 'A'],
        ['Mes cartes', 'C ou I', 'Y'],
        ['Règles', 'R', 'X'],
        ['Adversaires', 'Bandeau', 'LB'],
        ['Carte des salles', 'Bandeau', 'RB'],
        ['Réglages du jeu', 'Bandeau', 'Select'],
        ['Choisir une carte en duel', '1 à 5, clic', 'Croix puis A'],
        ['Abandonner un duel', 'Bouton Rage Quit', 'B'],
        ['Fermer, retour', 'Échap', 'B'],
        ['Plein écran', 'F', 'Ce menu'],
        ['Pause', 'Échap', 'Start']
    ],
    onPause: () => {
        // So that a save code taken from the menu is up to date.
        if (adventure) persistGameSave(false);
        releaseInputs();
        wClickDest = null;
        document.body.classList.add('game-paused');
        if (sfx.ctx && sfx.ctx.state === 'running') sfx.ctx.suspend();
    },
    onResume: () => {
        document.body.classList.remove('game-paused');
        restoreGuideScroll();
        if (sfx.ctx && sfx.ctx.state === 'suspended') sfx.ctx.resume();
    },
    guide: guideSteps,
    onTitle: returnToTitle,
    canTitle: () => document.getElementById('view-title').classList.contains('hidden'),
    onLeave: returnToTitle,
    leaveWarning: 'Cartes, deniers, salles et règles sont sauvegardés. Un duel en cours ne l\'est pas : en solo, le quitter compte comme un abandon (tribut convenu cédé).',
    // Shop and hand selection are screens that Escape leaves, so it does not open the menu there.
    canOpenByKey: () => topOverlay() === 'pass-modal' || (!topOverlay() && !['shop', 'deckprep'].includes(currentView())),
    canOpenByPad: startMayPause,
    button: false
});
document.getElementById('btn-header-pause').onclick = () => Salle.open();
document.getElementById('btn-title-pause').onclick = () => Salle.open();

/** With a pad plugged in, the two pause buttons (title and banner) say which pad button opens them. */
const padHints = ['btn-header-pause', 'btn-title-pause'].map(id => {
    const hint = document.createElement('span');
    hint.textContent = ' (Start)';
    hint.style.display = 'none';
    document.getElementById(id).appendChild(hint);
    return hint;
});
const markPadHints = () => padHints.forEach(hint => { hint.style.display = readPads() ? 'inline' : 'none'; });
window.addEventListener('gamepadconnected', markPadHints);
window.addEventListener('gamepaddisconnected', markPadHints);
markPadHints();
document.getElementById('btn-title-portal').onclick = () => Salle.goPortal();

/* ------------------------------------------------------------ DÉMARRAGE */
document.getElementById('btn-title-fullscreen').onclick = toggleFullscreen;
document.getElementById('btn-header-fullscreen').onclick = toggleFullscreen;
document.getElementById('app-version').textContent = `v${VERSION}`;
document.querySelectorAll('[data-card-total]').forEach(el => { el.textContent = CARDS_DB.length; });
document.querySelectorAll('[data-zone-total]').forEach(el => { el.textContent = Object.keys(ZONES).length; });
document.querySelectorAll('[data-npc-total]').forEach(el => { el.textContent = NPCS.length; });

/** Heights used by the short-screen layout: banner above, help bar and touch pad below the map. */
function measureLayout() {
    const heightOf = id => document.getElementById(id).offsetHeight;
    const root = document.documentElement.style;
    if (heightOf('main-header')) root.setProperty('--head-h', `${heightOf('main-header')}px`);
    const below = ['virtual-touch-pad', 'explore-keys'].reduce((sum, id) => sum + (heightOf(id) ? heightOf(id) + 8 : 0), 0);
    if (below) root.setProperty('--below-h', `${below}px`);
}
// The banner can also rewrap on its own (fonts, window width).
if (window.ResizeObserver) {
    const observer = new ResizeObserver(measureLayout);
    ['main-header', 'virtual-touch-pad', 'explore-keys'].forEach(id => observer.observe(document.getElementById(id)));
}

window.addEventListener('resize', applySettingsToUI);
noteProgress(loadGameSave());
if (loadGameSave()) document.getElementById('btn-start-continue').classList.remove('hidden');
applySettingsToUI();
requestAnimationFrame(pollGamepadInput);

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
}
