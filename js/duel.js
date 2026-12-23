/**
 * Préparation de la main, duel Trias (Ouvert, Identique, Plus, Muraille,
 * Élémentaire, Combo, Mort Subite, Aléatoire), IA, tribut et mode 2 joueurs.
 */
let duel = null;
let prep = null;

const isDuelRunning = () => !!(duel && !duel.over);
const cardPower = c => c.n + c.e + c.s + c.w;
const shuffle = list => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
};
const ownedList = () => Object.entries(save.collection).flatMap(([id, q]) => Array(Math.max(0, q)).fill(id)).filter(id => CARDS_MAP[id]);
const bestFive = ids => [...ids].sort((a, b) => cardPower(CARDS_MAP[b]) - cardPower(CARDS_MAP[a])).slice(0, 5);

/** Garantit qu'on peut toujours composer une main de 5 cartes. */
function ensureMinimumCards() {
    let missing = 5 - ownedList().length;
    if (missing <= 0) return;
    shuffle(CARDS_DB.filter(c => c.lvl === 1)).slice(0, missing).forEach(c => addCard(c.id));
    showToast('Le Recteur vous offre quelques cartes de Niveau I pour repartir.');
}

function addCard(id, qty = 1) { save.collection[id] = (save.collection[id] || 0) + qty; }

function removeCard(id) {
    if (!save.collection[id]) return;
    save.collection[id] -= 1;
    if (save.collection[id] <= 0) delete save.collection[id];
    while (save.activeDeck.filter(x => x === id).length > (save.collection[id] || 0)) {
        save.activeDeck.splice(save.activeDeck.lastIndexOf(id), 1);
    }
}

/* ---------------------------------------------------- PRÉPARATION */
function rulesForPrep() {
    if (prep.mode === 'solo') return getEffectiveRulesForNpc(NPCS_MAP[prep.npcId]);
    return { rules: getZoneRules(save.currentZone).rules, trade: 'none' };
}

function drawRandomHand() {
    return shuffle(prep.mode === 'solo' ? ownedList() : CARDS_DB.map(c => c.id)).slice(0, 5);
}

function resetPrepHand() {
    prep.random = rulesForPrep().rules.includes('random');
    if (prep.random) {
        prep.chosen = drawRandomHand();
    } else if (prep.mode === 'solo') {
        const left = { ...save.collection };
        prep.chosen = save.activeDeck.filter(id => CARDS_MAP[id] && left[id]-- > 0).slice(0, 5);
    } else {
        prep.chosen = [];
    }
}

function openPrep(config) {
    const origin = currentView() === 'title' ? 'title' : 'explore';
    prep = Object.assign({ player: 1, chosen: [], p1Deck: null, origin }, config);
    resetPrepHand();
    document.getElementById('deckprep-filter-lvl').value = 'all';
    switchView('deckprep');
    renderDeckPrep();
}

function startSoloDuelSetup(npcId) {
    if (isDuelRunning()) { showToast('Terminez d\'abord le duel en cours.'); return; }
    ensureMinimumCards();
    if (!save.metNpcs.includes(npcId)) save.metNpcs.push(npcId);
    sfx.click();
    openPrep({ mode: 'solo', npcId });
}

function startVersus2PSetup() {
    if (isDuelRunning()) { showToast('Terminez d\'abord le duel en cours.'); return; }
    if (!save) save = loadGameSave() || createInitialSave();
    sfx.click();
    openPrep({ mode: 'versus' });
}

function onRulesChanged() {
    if (!prep || document.getElementById('view-deckprep').classList.contains('hidden')) return;
    const nowRandom = rulesForPrep().rules.includes('random');
    if (nowRandom !== prep.random) resetPrepHand();
    renderDeckPrep();
}

function renderDeckPrep() {
    const eff = rulesForPrep();
    const solo = prep.mode === 'solo';
    const npc = solo ? NPCS_MAP[prep.npcId] : null;
    document.getElementById('deckprep-mode-badge').textContent = solo ? `Duel contre ${npc.name} • ${npc.levelStr}` : 'Mode Versus • 2 joueurs sur le même écran';
    document.getElementById('deckprep-title').textContent = solo ? 'Vérifiez votre Main (5 Cartes)' : `Joueur ${prep.player} : composez votre main`;
    document.getElementById('deckprep-sub').textContent =
        `Lois actives : ${eff.rules.map(r => RULE_NAMES[r]).join(' • ') || 'Base seule'} | Tribut : ${TRADE_NAMES[eff.trade]}` +
        (prep.random ? ' | Main tirée au sort' : '');
    document.getElementById('deckprep-count').textContent = prep.chosen.length;
    document.getElementById('deckprep-btn-confirm').disabled = prep.chosen.length !== 5;
    document.getElementById('deckprep-btn-confirm').textContent = !solo && prep.player === 1 ? 'AU JOUEUR 2 ➔' : 'LANCER LE DUEL ➔';
    document.getElementById('deckprep-btn-auto').disabled = prep.random;
    document.getElementById('deckprep-btn-auto').textContent = solo ? '⚡ Deck Auto Optimal' : '🎲 Main au hasard (Niv. IV à VII)';

    document.getElementById('deckprep-slots').innerHTML = Array.from({ length: 5 }, (_, i) => {
        const id = prep.chosen[i];
        if (!id) return `<div class="aspect-[3/4] rounded-xl border-2 border-dashed border-stone-400 flex items-center justify-center text-[11px] font-bold text-stone-400">${i + 1}</div>`;
        return `<button type="button" onclick="prepRemove(${i})" class="block w-full cursor-pointer text-left">${buildCardHTML(CARDS_MAP[id], { owner: prep.player === 1 ? 'p1' : 'p2' })}</button>`;
    }).join('');

    const lvl = document.getElementById('deckprep-filter-lvl').value;
    const used = {};
    prep.chosen.forEach(id => { used[id] = (used[id] || 0) + 1; });
    const pool = CARDS_DB.filter(c => (lvl === 'all' || String(c.lvl) === lvl) && (!solo || save.collection[c.id] > 0)).reverse();

    document.getElementById('deckprep-pool').innerHTML = pool.map(c => {
        const left = (solo ? save.collection[c.id] : 1) - (used[c.id] || 0);
        const off = left <= 0 || prep.chosen.length >= 5 || prep.random;
        return `<button type="button" onclick="prepAdd('${c.id}')" ${off ? 'disabled' : ''} class="relative block w-full cursor-pointer text-left disabled:opacity-40 disabled:cursor-default">
            ${buildCardHTML(c)}
            ${solo ? `<span class="absolute top-1 left-1/2 -translate-x-1/2 z-20 px-1.5 rounded-full bg-[#1E3A5F] text-white font-mono-num text-[9px] font-bold">${left}</span>` : ''}
        </button>`;
    }).join('') || '<p class="col-span-full text-xs text-stone-500 py-4 text-center">Aucune carte à ce niveau.</p>';
}

function prepAdd(id) {
    if (prep.random || prep.chosen.length >= 5) return;
    prep.chosen.push(id);
    sfx.click();
    renderDeckPrep();
}
function prepRemove(i) {
    if (prep.random) return;
    prep.chosen.splice(i, 1);
    sfx.click();
    renderDeckPrep();
}

document.getElementById('deckprep-filter-lvl').onchange = renderDeckPrep;
document.getElementById('deckprep-btn-cancel').onclick = () => {
    sfx.click();
    const origin = prep ? prep.origin : 'explore';
    prep = null;
    switchView(origin);
};
document.getElementById('deckprep-btn-auto').onclick = () => {
    if (prep.random) return;
    prep.chosen = prep.mode === 'solo' ? bestFive(ownedList()) : shuffle(CARDS_DB.filter(c => c.lvl >= 4 && c.lvl <= 7)).slice(0, 5).map(c => c.id);
    sfx.click();
    renderDeckPrep();
};
document.getElementById('deckprep-btn-confirm').onclick = () => {
    if (!prep || prep.chosen.length !== 5) return;
    sfx.click();
    if (prep.mode === 'versus' && prep.player === 1) {
        prep.p1Deck = [...prep.chosen];
        prep.player = 2;
        resetPrepHand();
        renderDeckPrep();
        showPassScreen(2);
        return;
    }
    if (prep.mode === 'solo' && !prep.random) save.activeDeck = [...prep.chosen];
    beginDuel();
};

/* ------------------------------------------- VERSUS : PASSATION */
let passThen = null;

function showPassScreen(player, then = null) {
    passThen = then;
    document.getElementById('pass-title').textContent = `Passez l'écran au Joueur ${player}`;
    document.getElementById('pass-modal').classList.remove('hidden');
    if (readPads()) setPadFocus(document.getElementById('pass-btn-ready'));
}

document.getElementById('pass-btn-ready').onclick = () => {
    document.getElementById('pass-modal').classList.add('hidden');
    const then = passThen;
    passThen = null;
    sfx.click();
    if (then) then();
};
document.getElementById('pass-btn-pause').onclick = () => Salle.open();

/* -------------------------------------------------------- MOTEUR */
const SIDES = [
    { d: 'n', o: 's', dr: -1, dc: 0 }, { d: 'e', o: 'w', dr: 0, dc: 1 },
    { d: 's', o: 'n', dr: 1, dc: 0 }, { d: 'w', o: 'e', dr: 0, dc: -1 }
];
const neighbours = i => SIDES.map(s => {
    const r = Math.floor(i / 3) + s.dr, c = (i % 3) + s.dc;
    return { d: s.d, o: s.o, j: r >= 0 && r < 3 && c >= 0 && c < 3 ? r * 3 + c : null };
});
const sideValue = (cell, side) => Math.max(1, Math.min(10, cell.card[side] + cell.mod));
const elementMod = (card, cellEl) => !cellEl ? 0 : (card.el === cellEl ? 1 : -1);

/**
 * Applique les captures de la carte posée en `idx` (modifie `board`).
 * Identique et Plus comparent les valeurs imprimées ; la capture de base et les
 * combos tiennent compte du bonus élémentaire.
 */
function resolveCaptures(board, idx, rules) {
    const me = board[idx];
    const flipped = [];
    const events = [];
    const combo = [];
    const around = neighbours(idx);
    const flip = j => { board[j] = { ...board[j], owner: me.owner }; flipped.push(j); };
    const foes = list => list.filter(j => board[j].owner !== me.owner);

    if (rules.includes('same')) {
        const matches = [];
        let walls = 0;
        around.forEach(a => {
            if (a.j === null) { if (rules.includes('samewall') && me.card[a.d] === 10) walls++; }
            else if (board[a.j] && me.card[a.d] === board[a.j].card[a.o]) matches.push(a.j);
        });
        if (matches.length >= 1 && matches.length + walls >= 2) {
            const taken = foes(matches);
            if (taken.length) { taken.forEach(flip); combo.push(...taken); events.push(walls ? 'MURAILLE !' : 'IDENTIQUE !'); }
        }
    }
    if (rules.includes('plus')) {
        const sums = {};
        around.forEach(a => { if (a.j !== null && board[a.j]) (sums[me.card[a.d] + board[a.j].card[a.o]] ||= []).push(a.j); });
        Object.values(sums).filter(g => g.length >= 2).forEach(group => {
            const taken = foes(group);
            if (taken.length) { taken.forEach(flip); combo.push(...taken); events.push('PLUS !'); }
        });
    }
    around.forEach(a => {
        if (a.j !== null && board[a.j] && board[a.j].owner !== me.owner && sideValue(me, a.d) > sideValue(board[a.j], a.o)) flip(a.j);
    });
    while (combo.length) {
        const k = combo.shift();
        neighbours(k).forEach(a => {
            if (a.j !== null && board[a.j] && board[a.j].owner !== me.owner && sideValue(board[k], a.d) > sideValue(board[a.j], a.o)) {
                flip(a.j);
                combo.push(a.j);
                events.push('COMBO !');
            }
        });
    }
    return { flipped, events: [...new Set(events)] };
}

function rollElements(rules) {
    const cells = Array(9).fill(null);
    if (!rules.includes('elemental')) return cells;
    const pool = Object.keys(ELEMENTS).filter(k => k !== 'none');
    shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 2 + Math.floor(Math.random() * 3))
        .forEach(i => { cells[i] = pool[Math.floor(Math.random() * pool.length)]; });
    return cells;
}

function beginDuel() {
    const eff = rulesForPrep();
    const solo = prep.mode === 'solo';
    const npc = solo ? NPCS_MAP[prep.npcId] : null;
    const p1 = solo ? prep.chosen : prep.p1Deck;
    const p2 = solo ? (prep.random ? drawNpcHand(npc) : npc.deck) : prep.chosen;
    duel = {
        mode: prep.mode, origin: prep.origin, veiled: false, npc, rules: eff.rules, trade: eff.trade,
        start: { p1: [...p1], p2: [...p2] },
        hands: { p1: p1.map(id => ({ id, origin: 'p1' })), p2: p2.map(id => ({ id, origin: 'p2' })) },
        board: Array(9).fill(null), elements: rollElements(eff.rules),
        levels: new Set([Salle.difficulty()]),
        turn: Math.random() < 0.5 ? 'p1' : 'p2', selected: null, over: false, busy: false, round: 1, timer: null, pending: null
    };
    prep = null;
    document.getElementById('duel-end-modal').classList.add('hidden');
    document.getElementById('ragequit-confirm-modal').classList.add('hidden');
    document.getElementById('duel-event-banner').classList.add('hidden');
    document.getElementById('btn-duel-ragequit').textContent = solo ? '🏳️ Rage Quit' : '🚪 Quitter';
    switchView('duel');
    startTurn(`${playerName(duel.turn)} COMMENCE`);
}

/** Under « Aléatoire » the opponent also draws, among the levels of its own deck. */
function drawNpcHand(npc) {
    const levels = npc.deck.map(id => CARDS_MAP[id].lvl);
    const low = Math.min(...levels), high = Math.max(...levels);
    return shuffle(CARDS_DB.filter(c => c.lvl >= low && c.lvl <= high)).slice(0, 5).map(c => c.id);
}

/** Shows the new turn; in Versus with hidden hands, only after the device has been passed. */
function startTurn(banner) {
    duel.veiled = duel.mode === 'versus' && !duel.rules.includes('open');
    // Opening move of a duel: the time for the on-screen help (once per device).
    const opening = duel.round === 1 && duel.board.every(c => !c);
    renderDuel();
    if (duel.veiled) {
        showPassScreen(duel.turn === 'p1' ? 1 : 2, () => {
            duel.veiled = false;
            renderDuel();
            if (banner) flashBanner(banner);
            if (opening) firstDuelGuide();
        });
        return;
    }
    if (banner) flashBanner(banner);
    maybeAiTurn();
    if (opening) firstDuelGuide();
}

const playerName = side => {
    if (duel.mode === 'versus') return side === 'p1' ? 'JOUEUR 1' : 'JOUEUR 2';
    return side === 'p1' ? 'SCAURUS' : duel.npc.name.toUpperCase();
};
const scoreOf = side => duel.board.filter(c => c && c.owner === side).length + duel.hands[side].length;
/** Duel delays only run while nothing covers the board (pause menu, game window, hidden tab). */
const duelFrozen = () => Salle.isOpen() || document.hidden || !!topOverlay();

function later(fn, ms) {
    const owner = duel;
    let left = ms;
    let last = performance.now();
    const tick = () => {
        if (duel !== owner) return;
        const now = performance.now();
        if (!duelFrozen()) left -= now - last;
        last = now;
        if (left <= 0) fn();
        else owner.timer = setTimeout(tick, Math.max(10, Math.min(60, left)));
    };
    owner.timer = setTimeout(tick, Math.min(60, ms));
}

function flashBanner(text) {
    const b = document.getElementById('duel-event-banner');
    b.textContent = text;
    b.classList.remove('hidden', 'anim-banner');
    void b.offsetWidth;
    b.classList.add('anim-banner');
}

function renderDuel(flipped = []) {
    if (!duel) return;
    const solo = duel.mode === 'solo';
    document.getElementById('duel-p1-label').textContent = playerName('p1');
    document.getElementById('duel-p2-label').textContent = playerName('p2');
    document.getElementById('duel-p1-score').textContent = scoreOf('p1');
    document.getElementById('duel-p2-score').textContent = scoreOf('p2');
    document.getElementById('duel-p1-hand-title').textContent = `Main de ${playerName('p1')}`;
    document.getElementById('duel-p2-hand-title').textContent = `Main de ${playerName('p2')}`;
    document.getElementById('duel-turn-badge').textContent = `TOUR DE ${playerName(duel.turn)}`;
    document.getElementById('duel-rules-subtitle').textContent =
        `Lois : ${duel.rules.map(r => RULE_NAMES[r]).join(' • ') || 'Base seule'} | Tribut : ${TRADE_NAMES[duel.trade]}` +
        (duel.round > 1 ? ` | Manche ${duel.round}` : '');

    document.getElementById('duel-grid').innerHTML = duel.board.map((cell, i) => {
        const el = duel.elements[i];
        if (cell) {
            return `<div class="${flipped.includes(i) ? 'anim-flip' : ''}">${buildCardHTML(cell.card, { owner: cell.owner, mod: cell.mod })}</div>`;
        }
        return `<button type="button" onclick="duelClickCell(${i})" aria-label="Case ${i + 1}" class="aspect-[3/4] rounded-xl border-2 border-dashed border-[#8F6519]/60 bg-white/45 hover:bg-amber-100 flex items-center justify-center text-2xl cursor-pointer">
            ${el ? ELEMENTS[el].icon : ''}
        </button>`;
    }).join('');

    ['p1', 'p2'].forEach(side => {
        const myTurn = duel.turn === side;
        const visible = solo ? (side === 'p1' || duel.rules.includes('open')) : ((myTurn && !duel.veiled) || duel.rules.includes('open'));
        const playable = myTurn && (!solo || side === 'p1');
        document.getElementById(`duel-${side}-hand`).innerHTML = duel.hands[side].map((h, i) => {
            if (!visible) {
                return `<div class="aspect-[3/4] rounded-xl border-2 border-[#C5A059] bg-gradient-to-br from-[#274C77] to-[#12253C] flex items-center justify-center font-roman font-black text-[#E8BE63] text-sm">BGU</div>`;
            }
            const sel = playable && duel.selected === i;
            return `<button type="button" onclick="duelSelect('${side}', ${i})" ${playable ? '' : 'disabled'} class="block w-full text-left cursor-pointer disabled:cursor-default rounded-xl transition ${sel ? 'ring-4 ring-amber-400 -translate-y-1' : ''}">${buildCardHTML(CARDS_MAP[h.id], { owner: side })}</button>`;
        }).join('');
    });
}

function duelSelect(side, i) {
    if (!isDuelRunning() || duel.busy || duel.turn !== side) return;
    duel.selected = i;
    sfx.click();
    renderDuel();
}

function duelClickCell(i) {
    if (!isDuelRunning() || duel.busy || duel.board[i]) return;
    if (duel.mode === 'solo' && duel.turn !== 'p1') return;
    if (duel.selected === null) { showToast('Choisissez d\'abord une carte de votre main.'); return; }
    playCard(duel.turn, duel.selected, i);
}

function playCard(side, handIndex, cellIndex) {
    const [h] = duel.hands[side].splice(handIndex, 1);
    const card = CARDS_MAP[h.id];
    duel.board[cellIndex] = { card, owner: side, origin: h.origin, mod: elementMod(card, duel.elements[cellIndex]) };
    duel.selected = null;
    duel.busy = true;
    sfx.place();
    const { flipped, events } = resolveCaptures(duel.board, cellIndex, duel.rules);
    renderDuel(flipped);
    if (events.length) { flashBanner(events.join(' ')); sfx.combo(); }
    else if (flipped.length) sfx.flip();

    later(() => {
        if (duel.board.every(Boolean)) { endRound(); return; }
        duel.turn = side === 'p1' ? 'p2' : 'p1';
        duel.busy = false;
        startTurn();
    }, events.length ? 850 : 420);
}

function maybeAiTurn() {
    if (!isDuelRunning() || duel.mode !== 'solo' || duel.turn !== 'p2') return;
    duel.busy = true;
    later(() => {
        const move = chooseAiMove();
        playCard('p2', move.h, move.cell);
    }, settings.aiDelay || 850);
}

/** Most cards the player could flip by answering on this board. */
function bestReplyFlips(board) {
    let best = 0;
    duel.hands.p1.forEach(h => {
        const card = CARDS_MAP[h.id];
        board.forEach((occupied, cell) => {
            if (occupied) return;
            const sim = [...board];
            sim[cell] = { card, owner: 'p1', mod: elementMod(card, duel.elements[cell]) };
            best = Math.max(best, resolveCaptures(sim, cell, duel.rules).flipped.length);
        });
    });
    return best;
}

function chooseAiMove() {
    const level = duel.npc.levelNum;
    const difficulty = Salle.difficulty();
    const hard = difficulty === 'difficile';
    const moves = [];
    duel.hands.p2.forEach((h, hi) => {
        const card = CARDS_MAP[h.id];
        duel.board.forEach((occupied, cell) => {
            if (occupied) return;
            const sim = [...duel.board];
            sim[cell] = { card, owner: 'p2', mod: elementMod(card, duel.elements[cell]) };
            const { flipped } = resolveCaptures(sim, cell, duel.rules);
            let score = flipped.length * 10 + sim[cell].mod * 2 - cardPower(card) * 0.1;
            neighbours(cell).forEach(a => { if (a.j !== null && !sim[a.j]) score -= (10 - sideValue(sim[cell], a.d)) * 0.5 * Math.min(1, level / 6); });
            if (hard) score -= bestReplyFlips(sim) * 5;
            moves.push({ h: hi, cell, score: score + Math.random() * (11 - level) * (hard ? 0.8 : 1.4) });
        });
    });
    if (!hard && level <= 2 && Math.random() < 0.3) return moves[Math.floor(Math.random() * moves.length)];
    moves.sort((a, b) => b.score - a.score);
    // Easy: now and then settle for a move from the upper half that is not the best one.
    if (difficulty === 'facile' && moves.length > 1 && Math.random() < 0.4) {
        return moves[1 + Math.floor(Math.random() * Math.ceil((moves.length - 1) / 2))];
    }
    return moves[0];
}

function endRound() {
    const s1 = scoreOf('p1'), s2 = scoreOf('p2');
    if (s1 === s2 && duel.rules.includes('suddendeath') && duel.round < 4) {
        const next = { p1: [...duel.hands.p1], p2: [...duel.hands.p2] };
        duel.board.forEach(c => next[c.owner].push({ id: c.card.id, origin: c.origin }));
        duel.hands = next;
        duel.board = Array(9).fill(null);
        duel.elements = rollElements(duel.rules);
        duel.round++;
        duel.turn = Math.random() < 0.5 ? 'p1' : 'p2';
        duel.busy = false;
        sfx.combo();
        startTurn('MORT SUBITE !');
        return;
    }
    finishDuel(s1, s2);
}

/* ------------------------------------------------------- RECORDS */
const DIFFICULTIES = ['facile', 'normal', 'difficile'];

/** Changing the difficulty mid-duel: a win counts for the easiest level used. */
function noteDifficulty(level) {
    if (isDuelRunning()) duel.levels.add(level);
}
const easiestLevel = () => DIFFICULTIES.find(level => duel.levels.has(level)) || 'normal';
/** A draw, a defeat or a forfeit ends the streak of every level used in the duel. */
const breakStreaks = () => duel.levels.forEach(level => Salle.set(`streak_${level}`, 0));

/** Records a finished solo duel and returns the lines to show on the end screen. */
function recordDuel(result) {
    Salle.add({ win: 'wins', lose: 'losses', draw: 'draws' }[result]);
    if (result !== 'win') { breakStreaks(); return []; }
    const lines = [];
    const level = easiestLevel();
    const streak = Salle.add(`streak_${level}`);
    if (Salle.best(`series_${level}`, streak) && streak > 1) lines.push(`Nouveau record ! ${streak} victoires de suite en ${level}.`);

    const npc = duel.npc;
    const old = Salle.stat('strongest', null);
    const oldNpc = old && NPCS_MAP[old.id];
    const harder = oldNpc && npc.levelNum === oldNpc.levelNum && DIFFICULTIES.indexOf(level) > DIFFICULTIES.indexOf(old.level);
    if (!oldNpc || npc.levelNum > oldNpc.levelNum || harder) {
        Salle.set('strongest', { id: npc.id, level });
        // An unknown old difficulty is filled in quietly.
        if (!harder || old.level) lines.push(`Nouveau record ! Duelliste le plus fort battu : ${npc.name} (${npc.levelStr}, ${level}).`);
    }
    if (duel.board.every(c => c.owner === 'p1')) {
        Salle.add('perfect');
        lines.push('Victoire parfaite : tout le plateau à votre couleur !');
    }
    return lines;
}

/** Rows of the « Records » screen of the pause menu. */
function recordRows() {
    const [wins, draws, losses] = ['wins', 'draws', 'losses'].map(name => Salle.stat(name));
    const played = wins + draws + losses > 0;
    const strongest = Salle.stat('strongest', null);
    const npc = strongest && NPCS_MAP[strongest.id];
    const outOf = (name, total) => (Salle.stat(name) ? `${Salle.stat(name)} / ${total}` : '-');
    return [
        ['Duels gagnés, nuls, perdus', played ? `${wins} / ${draws} / ${losses}` : '-'],
        ...DIFFICULTIES.map(level => [`Série de victoires, ${level}`, Salle.stat(`series_${level}`) || '-']),
        ['Victoires parfaites', played ? Salle.stat('perfect') : '-'],
        ['Plus fort battu', npc ? `${npc.name} (${ROMAN[npc.levelNum]}${strongest.level ? ', ' + strongest.level : ''})` : '-'],
        ['Duellistes battus', outOf('beaten', NPCS.length)],
        ['Cartes réunies', outOf('cards', CARDS_DB.length)]
    ];
}

/* ------------------------------------------------- FIN ET TRIBUT */
function tributeCount(winnerScore, loserScore) {
    if (duel.trade === 'one') return 1;
    if (duel.trade === 'all') return 5;
    if (duel.trade === 'diff') return Math.max(1, Math.min(5, winnerScore - loserScore));
    return 0;
}

/** Tribut « Directe » : chaque camp garde les cartes à sa couleur. */
function directSwaps() {
    const cards = duel.board.filter(Boolean).map(c => ({ id: c.card.id, origin: c.origin, owner: c.owner }))
        .concat(['p1', 'p2'].flatMap(side => duel.hands[side].map(h => ({ id: h.id, origin: h.origin, owner: side }))));
    return {
        gained: cards.filter(c => c.origin === 'p2' && c.owner === 'p1').map(c => c.id),
        lost: cards.filter(c => c.origin === 'p1' && c.owner === 'p2').map(c => c.id)
    };
}

const miniCards = (ids, owner) => `<div class="grid grid-cols-5 gap-2">${ids.map(id => buildCardHTML(CARDS_MAP[id], { owner })).join('')}</div>`;

function finishDuel(s1, s2) {
    duel.over = true;
    const badge = document.getElementById('duel-end-badge');
    const title = document.getElementById('duel-end-title');
    const sub = document.getElementById('duel-end-sub');
    const box = document.getElementById('duel-end-trade');
    const ok = document.getElementById('duel-end-btn-ok');
    ok.disabled = false;
    const result = s1 > s2 ? 'win' : (s1 < s2 ? 'lose' : 'draw');

    if (duel.mode === 'versus') {
        badge.textContent = 'FIN DU DUEL À DEUX';
        title.textContent = result === 'draw' ? 'ÉGALITÉ !' : `VICTOIRE DU JOUEUR ${result === 'win' ? 1 : 2} !`;
        sub.textContent = `Score : ${s1} à ${s2}`;
        box.innerHTML = '<p class="text-xs text-stone-600">Duel amical : aucune carte ne change de main.</p>';
    } else {
        duel.rules.forEach(r => { if (!save.learned.includes(r)) save.learned.push(r); });
        const npc = duel.npc;
        const before = Object.keys(ZONE_GATES).filter(isZoneUnlocked);
        const rec = save.npcRecords[npc.id] || { w: 0, l: 0 };
        const firstWin = result === 'win' && rec.w === 0;
        if (result === 'win') rec.w++;
        if (result === 'lose') rec.l++;
        save.npcRecords[npc.id] = rec;
        save.porticoUnlocked = beatenCount() >= 1;

        const lines = recordDuel(result).map(text => `<p class="record-line">${text}</p>`);
        const recordCount = lines.length;
        if (result === 'win') {
            const reward = firstWin ? npc.reward : Math.round(npc.reward * 0.6);
            save.denarii += reward;
            lines.push(`<p class="text-sm font-extrabold text-amber-800 mb-2">🪙 +${reward} Deniers</p>`);
            if (firstWin) {
                addCard(npc.sig);
                lines.push(`<p class="text-xs font-bold text-emerald-800 mb-2">Première victoire : ${npc.name} vous remet sa carte signature, ${CARDS_MAP[npc.sig].name}.</p>`);
            }
        } else if (result === 'draw') {
            const reward = Math.round(npc.reward * 0.2);
            save.denarii += reward;
            lines.push(`<p class="text-sm font-extrabold text-amber-800">🪙 +${reward} Deniers de consolation</p>`);
        }

        if (duel.trade === 'direct') {
            const { gained, lost } = directSwaps();
            gained.forEach(id => addCard(id));
            lost.forEach(removeCard);
            if (gained.length) lines.push(`<p class="text-xs font-bold mb-1">Cartes remportées</p>${miniCards(gained, 'p1')}`);
            if (lost.length) lines.push(`<p class="text-xs font-bold mt-2 mb-1">Cartes perdues</p>${miniCards(lost, 'p2')}`);
        } else if (result === 'win' && duel.trade !== 'none') {
            const count = tributeCount(s1, s2);
            duel.pending = { count, picked: count >= 5 ? [0, 1, 2, 3, 4] : [] };
            lines.push('<div id="tribute-pick"></div>');
        } else if (result === 'lose' && duel.trade !== 'none') {
            const lost = bestFive(duel.start.p1).slice(0, tributeCount(s2, s1));
            lost.forEach(removeCard);
            lines.push(`<p class="text-xs font-bold text-rose-900 mb-2">${npc.name} prélève son tribut :</p>${miniCards(lost, 'p2')}`);
        }

        const opened = Object.keys(ZONE_GATES).filter(isZoneUnlocked).filter(z => !before.includes(z));
        if (opened.length) lines.push(`<p class="text-xs font-extrabold text-sky-900 mt-3">🔓 Nouveau passage : ${opened.map(z => ZONES[z].name).join(', ')}</p>`);
        if (firstWin && npc.id === 'npc_ultimecia') lines.push('<p class="text-sm font-roman font-black text-purple-900 mt-2">Le temps reprend son cours. Le parcours est accompli, Maître du Trias ! La Statio Selenes vous attend en épilogue.</p>');
        if (firstWin && npc.id === 'npc_adela') lines.push('<p class="text-sm font-roman font-black text-purple-900 mt-2">La tyrane est de nouveau scellée. Épilogue terminé : Scaurus entre dans la légende.</p>');
        if (firstWin && npc.id === 'npc_adela') setTimeout(() => Salle.guide(RECIT_FIN), 1500);

        ensureMinimumCards();
        persistGameSave(false);
        badge.textContent = `FIN DU DUEL • ${npc.levelStr}`;
        title.textContent = result === 'win' ? 'VICTOIRE !' : (result === 'lose' ? 'DÉFAITE' : 'ÉGALITÉ');
        sub.textContent = `Score : ${s1} à ${s2}`;
        if (lines.length === recordCount && result !== 'win') lines.push('<p class="text-xs text-stone-600">Personne ne cède de carte.</p>');
        box.innerHTML = lines.join('');
        if (result === 'win') sfx.fanfare();
    }
    document.getElementById('duel-end-modal').classList.remove('hidden');
    renderTribute();
}

function renderTribute() {
    const host = document.getElementById('tribute-pick');
    const ok = document.getElementById('duel-end-btn-ok');
    if (!host || !duel.pending) return;
    const { count, picked } = duel.pending;
    host.innerHTML = `<p class="text-xs font-bold text-[#1E3A5F] mb-2">Choisissez ${count} carte${count > 1 ? 's' : ''} adverse${count > 1 ? 's' : ''} (${picked.length}/${count})</p>
        <div class="grid grid-cols-5 gap-2">${duel.start.p2.map((id, i) => `
            <button type="button" onclick="pickTribute(${i})" class="block w-full text-left rounded-xl cursor-pointer ${picked.includes(i) ? 'ring-4 ring-emerald-500' : 'opacity-80'}">${buildCardHTML(CARDS_MAP[id])}</button>`).join('')}
        </div>`;
    ok.disabled = picked.length < count;
}

function pickTribute(i) {
    const p = duel.pending;
    if (!p || p.count >= 5) return;
    const at = p.picked.indexOf(i);
    if (at >= 0) p.picked.splice(at, 1);
    else {
        if (p.picked.length >= p.count) p.picked.shift();
        p.picked.push(i);
    }
    sfx.click();
    renderTribute();
}

/** Remet les cartes gagnées, y compris si l'on quitte l'écran sans avoir tout choisi. */
function settleTribute() {
    if (!duel || !duel.pending) return;
    const { count, picked } = duel.pending;
    const rest = duel.start.p2.map((id, i) => i).filter(i => !picked.includes(i))
        .sort((a, b) => cardPower(CARDS_MAP[duel.start.p2[b]]) - cardPower(CARDS_MAP[duel.start.p2[a]]));
    picked.concat(rest).slice(0, count).forEach(i => addCard(duel.start.p2[i]));
    duel.pending = null;
    persistGameSave(false);
}

function closeDuel() {
    settleTribute();
    if (duel) clearTimeout(duel.timer);
    duel = null;
    passThen = null;
    document.getElementById('pass-modal').classList.add('hidden');
    document.getElementById('duel-end-modal').classList.add('hidden');
    document.getElementById('ragequit-confirm-modal').classList.add('hidden');
}

document.getElementById('duel-end-btn-ok').onclick = () => {
    if (duel && duel.pending && duel.pending.picked.length < duel.pending.count) return;
    sfx.click();
    const origin = duel ? duel.origin : 'explore';
    closeDuel();
    switchView(origin);
};

/* ------------------------------------------------------ ABANDON */
/** Cards ceded when giving up now: the agreed tribute, as for a defeat. */
function forfeitLoss() {
    if (duel.mode !== 'solo' || duel.trade === 'none') return [];
    const best = bestFive(duel.start.p1);
    if (duel.trade === 'direct') {
        const { lost } = directSwaps();
        return lost.length ? lost : best.slice(0, 1);
    }
    return best.slice(0, tributeCount(scoreOf('p2'), scoreOf('p1')));
}

const cardNames = ids => ids.map(id => CARDS_MAP[id].name).join(', ');

function applyForfeit() {
    const lost = forfeitLoss();
    const rec = save.npcRecords[duel.npc.id] || { w: 0, l: 0 };
    rec.l++;
    save.npcRecords[duel.npc.id] = rec;
    // Not counted in the records, but it must not protect a winning streak.
    breakStreaks();
    lost.forEach(removeCard);
    ensureMinimumCards();
    persistGameSave(false);
    return lost;
}

function askRageQuit() {
    if (!isDuelRunning()) return;
    let text = 'Duel amical : quitter ne coûte rien.';
    if (duel.mode === 'solo') {
        const lost = forfeitLoss();
        text = 'Abandonner compte comme une défaite. ' + (lost.length
            ? `Tribut convenu (${TRADE_NAMES[duel.trade]}) : vous cédez ${cardNames(lost)}.`
            : 'Tribut Amical : aucune carte à céder.');
    }
    document.getElementById('rq-penalty-desc').textContent = text;
    document.getElementById('ragequit-confirm-modal').classList.remove('hidden');
}

document.getElementById('btn-duel-ragequit').onclick = askRageQuit;
document.getElementById('rq-btn-cancel').onclick = () => document.getElementById('ragequit-confirm-modal').classList.add('hidden');
document.getElementById('rq-btn-confirm').onclick = () => {
    const origin = duel ? duel.origin : 'explore';
    if (isDuelRunning() && duel.mode === 'solo') {
        const lost = applyForfeit();
        showToast(lost.length ? `Abandon : vous cédez ${cardNames(lost)}.` : 'Abandon : défaite enregistrée.');
    }
    closeDuel();
    switchView(origin);
};

const versusFromTitle = () => !!((prep && prep.origin === 'title') || (duel && duel.origin === 'title'));

// Pendant un duel, quitter la vue passe par la confirmation d'abandon.
const rawSwitchView = switchView;
switchView = function (viewName) {
    if (isDuelRunning() && viewName !== 'duel') {
        if (viewName === 'title') closeDuel();
        else { askRageQuit(); return; }
    }
    if (duel && duel.over && viewName !== 'duel') closeDuel();
    rawSwitchView(viewName);
    document.getElementById('main-header').classList.toggle('from-title', versusFromTitle());
};
