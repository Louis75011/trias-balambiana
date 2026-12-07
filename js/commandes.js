/**
 * Clavier, pad tactile, manette (y compris navigation des menus), plein écran,
 * version, mode hors ligne et démarrage.
 */
const VERSION = '1.0.0';

const currentView = () => VIEWS.find(v => isShown(`view-${v}`)) || 'title';
const exploring = () => currentView() === 'explore' && !topOverlay();

/** Ferme la fenêtre du dessus, ou revient en arrière depuis la vue en cours. */
function closeTopLayer() {
    const top = topOverlay();
    if (top === 'duel-end-modal') return;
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
    if ((key === 'c' || key === 'i') && view !== 'title' && view !== 'duel') {
        if (top === 'cards-drawer-modal') closeCardsDrawer(); else if (!top) openCardsDrawer();
        return;
    }
    if (key === 'r') {
        if (top === 'rules-modal') closeRulesModal(); else if (!top) openRulesModal();
        return;
    }
    if (top === 'duel-end-modal' && (e.code === 'Space' || key === 'enter')) {
        e.preventDefault();
        document.getElementById('duel-end-btn-ok').click();
        return;
    }
    if (view === 'duel' && !top && isDuelRunning() && /^[1-5]$/.test(e.key)) {
        const i = Number(e.key) - 1;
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
window.addEventListener('blur', () => { wKeys = {}; });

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

function pollGamepadInput() {
    const pads = navigator.getGamepads ? [...navigator.getGamepads()] : [];
    const gp = pads.find(p => p && p.connected);
    requestAnimationFrame(pollGamepadInput);
    gpStick = { x: 0, y: 0 };
    if (!gp) { gpPrevBtn = []; return; }

    const held = i => !!(gp.buttons[i] && gp.buttons[i].pressed);
    const pressed = i => held(i) && !gpPrevBtn[i];
    const axis = i => Math.abs(gp.axes[i] || 0) > 0.28 ? gp.axes[i] : 0;
    const dirX = (held(15) ? 1 : 0) - (held(14) ? 1 : 0) || axis(0);
    const dirY = (held(13) ? 1 : 0) - (held(12) ? 1 : 0) || axis(1);

    if (pressed(9)) { if (topOverlay() === 'settings-modal') closeSettingsModal(); else if (!topOverlay()) openSettingsModal(); }

    if (exploring()) {
        setPadFocus(null);
        gpStick = { x: dirX, y: dirY };
        if (pressed(0) && currentActionFn) currentActionFn();
        if (pressed(3)) openCardsDrawer();
        if (pressed(2)) openRulesModal();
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
    gpPrevBtn = gp.buttons.map(b => b.pressed);
}

/* ------------------------------------------------------------ DÉMARRAGE */
document.getElementById('btn-title-fullscreen').onclick = toggleFullscreen;
document.getElementById('btn-header-fullscreen').onclick = toggleFullscreen;
document.getElementById('app-version').textContent = `v${VERSION}`;
document.querySelectorAll('[data-card-total]').forEach(el => { el.textContent = CARDS_DB.length; });
document.querySelectorAll('[data-zone-total]').forEach(el => { el.textContent = Object.keys(ZONES).length; });
document.querySelectorAll('[data-npc-total]').forEach(el => { el.textContent = NPCS.length; });

window.addEventListener('resize', applySettingsToUI);
if (loadGameSave()) document.getElementById('btn-start-continue').classList.remove('hidden');
applySettingsToUI();
requestAnimationFrame(pollGamepadInput);

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
}
