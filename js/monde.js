/**
 * Moteur d'exploration : décors des salles, déplacements, portails, dialogues,
 * cristal de mémoire et comptoir.
 */
const OVERLAY_IDS = ['pass-modal', 'duel-end-modal', 'ragequit-confirm-modal', 'pack-reveal-modal', 'settings-modal', 'rules-modal',
    'cards-drawer-modal', 'rivals-modal', 'map-modal', 'npc-modal', 'crystal-modal'];

const isShown = id => !document.getElementById(id).classList.contains('hidden');
const topOverlay = () => OVERLAY_IDS.find(isShown) || null;

function closeAllWindows() {
    OVERLAY_IDS.forEach(id => document.getElementById(id).classList.add('hidden'));
    activeDialogNpc = null;
}

/* The banner and the touch pad are locked while a dialogue is open (the pause button stays). */
function syncDialogLock() {
    const locked = isShown('npc-modal') || isShown('crystal-modal');
    document.querySelectorAll('#main-header button:not(#btn-header-pause), #virtual-touch-pad button')
        .forEach(button => { button.inert = locked; });
}
['npc-modal', 'crystal-modal'].forEach(id => {
    new MutationObserver(syncDialogLock).observe(document.getElementById(id), { attributes: true, attributeFilter: ['class'] });
});

const PLAYER_SPEED = 235;
const bgCache = {};
let lastTs = null;
let pendingTalk = null;
let worldTime = 0;

/* ---------------------------------------------------------------- DÉCORS */
const THEMES = {
    cubicula: { floor: ['#d6b98c', '#caa877'], wall: '#7c5a36', style: 'planks' },
    forum: { floor: ['#efe6d2', '#e2d5ba'], wall: '#b79c68', style: 'tiles' },
    taberna: { floor: ['#c89a66', '#b98650'], wall: '#6b3f22', style: 'planks' },
    bibliotheca: { floor: ['#9c7a5b', '#8c6b4e'], wall: '#3b2a4a', style: 'planks' },
    campus: { floor: ['#a7c98a', '#9abf7d'], wall: '#556b3a', style: 'grass' },
    mercatus: { floor: ['#e3cf9f', '#d6bd87'], wall: '#8a6a2f', style: 'tiles' },
    arena: { floor: ['#e8c98f', '#ddba7c'], wall: '#8b4a2b', style: 'sand' },
    plaine: { floor: ['#b5d77a', '#a8cc6d'], wall: '#4d7c3a', style: 'grass' },
    galbadia: { floor: ['#bfb3b0', '#ada09e'], wall: '#6b1f1f', style: 'tiles' },
    caverna: { floor: ['#5b443c', '#4c3831'], wall: '#241512', style: 'rock' },
    sanctuarium: { floor: ['#6d5b8c', '#5d4b7c'], wall: '#24143f', style: 'tiles' },
    portus: { floor: ['#b99a6d', '#a98a5e'], wall: '#1f6f8b', style: 'planks' },
    sodalitas: { floor: ['#2f6b4a', '#2a6043'], wall: '#3a1d3f', style: 'tiles' },
    selene: { floor: ['#9ca3af', '#8d94a1'], wall: '#0f172a', style: 'rock' }
};

function paintZoneBackground(zone) {
    const cv = document.createElement('canvas');
    cv.width = WW; cv.height = WH;
    const c = cv.getContext('2d');
    const t = THEMES[zone.theme] || THEMES.forum;
    let seed = zone.id.split('').reduce((a, ch) => a + ch.charCodeAt(0), 7);
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const rect = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
    const circle = (x, y, r, color, stroke) => {
        c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = color; c.fill();
        if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); }
    };
    const text = (str, x, y, size, color) => { c.fillStyle = color; c.font = `${size}px serif`; c.textAlign = 'center'; c.fillText(str, x, y); };

    rect(0, 0, WW, WH, t.floor[0]);
    if (t.style === 'tiles') {
        for (let y = 0; y < WH; y += 56) for (let x = 0; x < WW; x += 56) if ((x / 56 + y / 56) % 2 === 0) rect(x, y, 56, 56, t.floor[1]);
    } else if (t.style === 'planks') {
        for (let y = 0; y < WH; y += 34) {
            rect(0, y, WW, 2, t.floor[1]);
            for (let x = rnd() * 120; x < WW; x += 130 + rnd() * 90) rect(x, y, 2, 34, t.floor[1]);
        }
    } else if (t.style === 'grass') {
        for (let i = 0; i < 650; i++) rect(rnd() * WW, rnd() * WH, 2, 6, t.floor[1]);
        for (let i = 0; i < 70; i++) circle(rnd() * WW, rnd() * WH, 2.6, ['#fef08a', '#fff', '#f9a8d4'][i % 3]);
    } else {
        for (let i = 0; i < 260; i++) circle(rnd() * WW, rnd() * WH, 2 + rnd() * 9, t.floor[1]);
    }

    // Murs et colonnes
    rect(0, 0, WW, 56, t.wall); rect(0, WH - 24, WW, 24, t.wall); rect(0, 0, 34, WH, t.wall); rect(WW - 34, 0, 34, WH, t.wall);
    rect(34, 56, WW - 68, 5, '#C5A059');
    for (let x = 80; x < WW; x += 176) {
        rect(x, 8, 22, 50, 'rgba(255,255,255,0.22)'); rect(x - 4, 6, 30, 6, '#C5A059'); rect(x - 4, 54, 30, 6, '#C5A059');
    }

    const bed = (x, y) => { rect(x, y, 90, 46, '#5b3a21'); rect(x + 4, y + 4, 82, 38, '#274C77'); rect(x + 6, y + 8, 22, 30, '#f8fafc'); };
    const table = (x, y) => { circle(x, y, 30, '#7c4a24', '#3f2412'); circle(x - 8, y - 4, 6, '#fde68a'); circle(x + 10, y + 6, 5, '#e2e8f0'); circle(x - 44, y, 10, '#5b3a21'); circle(x + 44, y, 10, '#5b3a21'); };
    const shelf = (x, y) => {
        rect(x, y, 150, 56, '#3f2a1a');
        for (let i = 0; i < 18; i++) {
            const col = ['#9B2226', '#1E3A5F', '#047857', '#b45309', '#6d28d9'][Math.floor(rnd() * 5)];
            rect(x + 6 + i * 7.8, y + 6, 6, 20, col); rect(x + 6 + i * 7.8, y + 32, 6, 20, col);
        }
    };
    const tree = (x, y) => { rect(x - 5, y, 10, 22, '#6b4226'); circle(x, y - 6, 24, '#2f7d46'); circle(x - 14, y + 4, 15, '#3a8f52'); circle(x + 14, y + 3, 16, '#37864d'); };
    const banner = (x, y, col, mark) => { rect(x, y, 46, 70, col); c.fillStyle = col; c.beginPath(); c.moveTo(x, y + 70); c.lineTo(x + 23, y + 90); c.lineTo(x + 46, y + 70); c.fill(); text(mark, x + 23, y + 46, 26, '#E8BE63'); };
    const lava = (x, y, rx, ry) => { c.fillStyle = '#ea580c'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#facc15'; c.beginPath(); c.ellipse(x - 8, y - 3, rx * 0.55, ry * 0.5, 0, 0, Math.PI * 2); c.fill(); };

    switch (zone.theme) {
        case 'cubicula': [120, 120, 460, 760].forEach((x, i) => bed(i === 1 ? 130 : x, i === 1 ? 440 : 80 + (i % 2) * 0)); bed(460, 440); bed(760, 440); text('🕯️', 640, 130, 26, '#000'); break;
        case 'forum':
            circle(520, 315, 96, 'rgba(197,160,89,0.28)', '#C5A059'); circle(520, 315, 62, 'rgba(30,58,95,0.16)', '#1E3A5F'); text('✦', 520, 332, 54, '#C5A059');
            [[240, 180], [800, 180], [240, 430], [800, 430]].forEach(p => { circle(p[0], p[1], 22, '#f8f2e4', '#b79c68'); circle(p[0], p[1], 13, '#e5d7b6'); });
            break;
        case 'taberna': table(240, 170); table(800, 180); table(260, 440); table(810, 450); rect(420, 70, 200, 34, '#4a2a14'); text('PANIS BALAMBIANUS', 520, 93, 14, '#fde68a'); break;
        case 'bibliotheca': shelf(90, 72); shelf(260, 72); shelf(630, 72); shelf(800, 72); shelf(110, 470); shelf(780, 470); rect(440, 450, 160, 56, '#5b3a21'); text('📖', 520, 488, 28, '#000'); break;
        case 'campus': [[180, 160], [860, 160], [180, 450], [860, 450]].forEach(p => { rect(p[0] - 4, p[1], 8, 34, '#6b4226'); circle(p[0], p[1] - 6, 16, '#d6b98c', '#6b4226'); circle(p[0], p[1] - 6, 5, '#9B2226'); }); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 3; c.setLineDash([14, 10]); c.strokeRect(300, 160, 440, 300); c.setLineDash([]); break;
        case 'mercatus': [[120, 120, '#9B2226'], [300, 130, '#1E3A5F'], [760, 130, '#047857'], [130, 440, '#b45309'], [790, 440, '#6d28d9']].forEach(s => { rect(s[0], s[1] + 22, 130, 34, '#7c4a24'); for (let i = 0; i < 5; i++) rect(s[0] + i * 26, s[1], 26, 24, i % 2 ? '#f8fafc' : s[2]); text('🃏', s[0] + 65, s[1] + 48, 20, '#000'); }); break;
        case 'arena': circle(520, 320, 215, 'rgba(139,74,43,0.16)', '#8b4a2b'); circle(520, 320, 165, 'rgba(255,255,255,0.14)', '#C5A059'); for (let i = 0; i < 28; i++) circle(60 + i * 34, 72, 9, ['#9B2226', '#1E3A5F', '#fed7aa'][i % 3]); break;
        case 'plaine': [[130, 130], [210, 100], [880, 140], [150, 470], [900, 470], [800, 500]].forEach(p => tree(p[0], p[1])); c.strokeStyle = '#d9c28f'; c.lineWidth = 60; c.beginPath(); c.moveTo(0, 292); c.quadraticCurveTo(520, 250, 1040, 292); c.stroke(); break;
        case 'galbadia': banner(150, 70, '#7f1d1d', '⚔'); banner(330, 70, '#7f1d1d', '♜'); banner(660, 70, '#7f1d1d', '♜'); banner(840, 70, '#7f1d1d', '⚔'); circle(520, 330, 80, 'rgba(127,29,29,0.2)', '#7f1d1d'); text('✠', 520, 352, 60, '#7f1d1d'); break;
        case 'caverna': lava(200, 140, 90, 36); lava(840, 460, 110, 42); lava(210, 480, 70, 28); lava(850, 130, 66, 26); for (let i = 0; i < 12; i++) { const x = 60 + rnd() * 920; c.fillStyle = '#2b1a16'; c.beginPath(); c.moveTo(x, 56); c.lineTo(x + 14, 56); c.lineTo(x + 7, 90 + rnd() * 30); c.fill(); } break;
        case 'sanctuarium':
            circle(520, 310, 150, 'rgba(232,190,99,0.14)', '#E8BE63'); circle(520, 310, 112, 'rgba(0,0,0,0.12)', '#C5A059');
            ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => text(n, 520 + Math.sin(i * Math.PI / 6) * 130, 316 - Math.cos(i * Math.PI / 6) * 130, 15, '#fde68a'));
            c.strokeStyle = '#fde68a'; c.lineWidth = 5; c.beginPath(); c.moveTo(520, 310); c.lineTo(520, 222); c.moveTo(520, 310); c.lineTo(578, 332); c.stroke();
            break;
        case 'portus': rect(34, 400, WW - 68, 162, '#2b8db0'); for (let i = 0; i < 90; i++) rect(50 + rnd() * 940, 410 + rnd() * 140, 18, 2, '#bae6fd'); rect(450, 400, 140, 162, '#a98a5e'); for (let x = 60; x < 980; x += 90) rect(x, 388, 12, 26, '#5b3a21'); text('🎣', 190, 380, 30, '#000'); text('⚓', 860, 150, 44, '#1f3b4d'); break;
        case 'sodalitas': circle(520, 330, 120, '#256b46', '#E8BE63'); text('♣  ♦  ♥  ♠', 520, 342, 34, '#fde68a'); banner(180, 70, '#581c87', '♣'); banner(330, 70, '#9f1239', '♥'); banner(660, 70, '#9f1239', '♦'); banner(810, 70, '#1e1b4b', '♠'); break;
        case 'selene':
            for (let i = 0; i < 120; i++) circle(rnd() * WW, rnd() * 52, 1.3, '#fff');
            circle(900, 28, 20, '#38bdf8'); circle(893, 24, 7, '#22c55e');
            [[220, 180, 46], [820, 440, 62], [300, 470, 30], [760, 140, 28]].forEach(p => { circle(p[0], p[1], p[2], '#7f8794', '#cbd5e1'); circle(p[0] - 5, p[1] - 5, p[2] * 0.6, '#6b7280'); });
            c.strokeStyle = '#ef4444'; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.arc(520, 300, 110, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
            break;
    }
    return cv;
}

/* ------------------------------------------------------------- DESSIN */
function drawPill(str, x, y, bg, fg, size = 11) {
    wCtx.font = `bold ${size}px Inter, sans-serif`;
    const w = wCtx.measureText(str).width + 14;
    const cx = Math.max(w / 2 + 4, Math.min(WW - w / 2 - 4, x));
    wCtx.fillStyle = bg;
    wCtx.beginPath(); wCtx.roundRect(cx - w / 2, y - size / 2 - 5, w, size + 10, 8); wCtx.fill();
    wCtx.fillStyle = fg;
    wCtx.textAlign = 'center'; wCtx.textBaseline = 'middle';
    wCtx.fillText(str, cx, y + 1);
}

function drawWorld() {
    const zone = ZONES[save.currentZone] || ZONES.forum;
    if (!bgCache[zone.id]) bgCache[zone.id] = paintZoneBackground(zone);
    wCtx.drawImage(bgCache[zone.id], 0, 0);

    zone.portals.forEach(p => {
        const open = isZoneUnlocked(p.to);
        wCtx.fillStyle = open ? 'rgba(30,58,95,0.78)' : 'rgba(68,64,60,0.82)';
        wCtx.strokeStyle = '#E8BE63'; wCtx.lineWidth = 3;
        wCtx.beginPath(); wCtx.roundRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 10); wCtx.fill(); wCtx.stroke();
        const label = (open ? '' : '🔒 ') + p.label;
        if (p.h > p.w) drawPill(label, p.x, p.y - p.h / 2 - 14, '#FAF6EE', '#1E3A5F');
        else drawPill(label, p.x, p.y, 'rgba(250,246,238,0.95)', '#1E3A5F', 10);
    });

    if (zone.hasCrystal) {
        const { x, y } = zone.crystalPos;
        const bob = Math.sin(worldTime * 2.4) * 4;
        wCtx.fillStyle = 'rgba(56,189,248,0.28)';
        wCtx.beginPath(); wCtx.arc(x, y + bob, 30, 0, Math.PI * 2); wCtx.fill();
        wCtx.fillStyle = '#38bdf8'; wCtx.strokeStyle = '#e0f2fe'; wCtx.lineWidth = 2;
        wCtx.beginPath(); wCtx.moveTo(x, y - 28 + bob); wCtx.lineTo(x + 15, y + bob); wCtx.lineTo(x, y + 24 + bob); wCtx.lineTo(x - 15, y + bob); wCtx.closePath(); wCtx.fill(); wCtx.stroke();
        drawPill('Lapis Memoriae', x, y + 42, '#1E3A5F', '#FAF6EE', 10);
    }
    if (zone.hasShopCounter) {
        const { x, y } = zone.shopPos;
        wCtx.fillStyle = '#7c4a24'; wCtx.fillRect(x - 80, y - 20, 160, 40);
        wCtx.fillStyle = '#E8BE63'; wCtx.fillRect(x - 80, y - 20, 160, 7);
        wCtx.font = '22px serif'; wCtx.textAlign = 'center'; wCtx.fillStyle = '#000'; wCtx.fillText('🃏 🪙 🎁', x, y + 6);
        drawPill('Comptoir du Mercatus', x, y + 36, '#1E3A5F', '#FAF6EE', 10);
    }

    const actors = NPCS.filter(n => n.zone === zone.id).map(n => ({ y: n.y, npc: n }));
    actors.push({ y: save.playerY, player: true });
    actors.sort((a, b) => a.y - b.y).forEach(a => {
        if (a.player) {
            drawHumanoidSprite(wCtx, save.playerX, save.playerY, PLAYER_LOOK, 1.3, save.walkCycle);
            drawPill('Scaurus', save.playerX, save.playerY + 40, 'rgba(155,34,38,0.92)', '#fff', 10);
            return;
        }
        const n = a.npc;
        drawHumanoidSprite(wCtx, n.x, n.y, n, 1.3, 0);
        drawPill(`${n.name} · ${n.levelStr}`, n.x, n.y + 40, wonAgainst(n.id) ? 'rgba(4,120,87,0.92)' : 'rgba(30,58,95,0.92)', '#FAF6EE', 10);
        if (wonAgainst(n.id)) drawPill('✓', n.x + 22, n.y - 42, '#047857', '#fff', 10);
        else if (!save.metNpcs.includes(n.id)) drawPill('!', n.x, n.y - 54 + Math.sin(worldTime * 4) * 2, '#E8BE63', '#1A160E', 12);
    });

    if (wClickDest) {
        wCtx.strokeStyle = 'rgba(155,34,38,0.8)'; wCtx.lineWidth = 2;
        wCtx.beginPath(); wCtx.arc(wClickDest.x, wClickDest.y + 22, 7, 0, Math.PI * 2); wCtx.stroke();
    }
}

/* ------------------------------------------------------------ BOUCLE */
function updateWorld(dt) {
    portalCooldown = Math.max(0, portalCooldown - dt);
    if (topOverlay()) return;
    const zone = ZONES[save.currentZone] || ZONES.forum;

    let dx = (wKeys.KeyD || wKeys.ArrowRight || vPadDir.right ? 1 : 0) - (wKeys.KeyA || wKeys.ArrowLeft || vPadDir.left ? 1 : 0) + gpStick.x;
    let dy = (wKeys.KeyS || wKeys.ArrowDown || vPadDir.down ? 1 : 0) - (wKeys.KeyW || wKeys.ArrowUp || vPadDir.up ? 1 : 0) + gpStick.y;

    if (dx || dy) { wClickDest = null; pendingTalk = null; }
    else if (wClickDest) {
        const vx = wClickDest.x - save.playerX, vy = wClickDest.y - save.playerY;
        if (Math.hypot(vx, vy) < 6) {
            wClickDest = null;
        } else { dx = vx; dy = vy; }
    }

    const len = Math.hypot(dx, dy);
    if (len > 0.15) {
        const step = Math.min(PLAYER_SPEED * dt, wClickDest ? len : Infinity) / len;
        save.playerX = Math.max(52, Math.min(WW - 52, save.playerX + dx * step));
        save.playerY = Math.max(76, Math.min(WH - 40, save.playerY + dy * step));
        save.walkCycle += dt * 13;
    } else {
        save.walkCycle = 0;
    }

    if (portalCooldown <= 0) {
        const p = zone.portals.find(q => Math.abs(save.playerX - q.x) < q.w / 2 + 6 && Math.abs(save.playerY - q.y) < q.h / 2 + 8);
        if (p) {
            if (isZoneUnlocked(p.to)) {
                travelToZone(p.to, p.spawnX, p.spawnY);
            } else {
                portalCooldown = 2;
                wClickDest = null;
                sfx.locked();
                showToast(ZONE_GATES[p.to].hint);
            }
            return;
        }
    }

    updateInteraction(zone);
}

function updateInteraction(zone) {
    const dist = (x, y) => Math.hypot(save.playerX - x, save.playerY - y);
    let label = null;
    currentActionFn = null;

    const npc = NPCS.filter(n => n.zone === zone.id && dist(n.x, n.y) < 66).sort((a, b) => dist(a.x, a.y) - dist(b.x, b.y))[0];
    if (npc) {
        label = `Parler à ${npc.name}`;
        currentActionFn = () => openNpcDialog(npc);
        if (pendingTalk === npc.id) { pendingTalk = null; wClickDest = null; openNpcDialog(npc); }
    } else if (zone.hasCrystal && dist(zone.crystalPos.x, zone.crystalPos.y) < 70) {
        label = 'Toucher le Lapis Memoriae';
        currentActionFn = openCrystal;
    } else if (zone.hasShopCounter && dist(zone.shopPos.x, zone.shopPos.y) < 90) {
        label = 'Commercer au Mercatus';
        currentActionFn = () => switchView('shop');
    }
    document.getElementById('world-prompt').classList.toggle('hidden', !label);
    if (label) document.getElementById('world-prompt-text').textContent = label;
}

function worldFrame(ts) {
    if (Salle.isOpen()) {
        lastTs = null;
        worldAnimId = requestAnimationFrame(worldFrame);
        return;
    }
    const dt = lastTs === null ? 0 : Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    worldTime += dt;
    updateWorld(dt);
    if (worldAnimId === null) return;
    drawWorld();
    worldAnimId = requestAnimationFrame(worldFrame);
}

function startWorldLoop() {
    if (!save) save = loadGameSave() || createInitialSave();
    if (worldAnimId !== null) return;
    lastTs = null;
    portalCooldown = Math.max(portalCooldown, 0.4);
    drawWorld();
    worldAnimId = requestAnimationFrame(worldFrame);
}

function stopWorldLoop() {
    if (worldAnimId !== null) cancelAnimationFrame(worldAnimId);
    worldAnimId = null;
    wKeys = {};
    wClickDest = null;
    pendingTalk = null;
}

function travelToZone(zoneId, x, y) {
    if (isDuelRunning()) { showToast('Terminez d\'abord le duel en cours.'); return; }
    if (!isZoneUnlocked(zoneId)) { sfx.locked(); showToast(ZONE_GATES[zoneId].hint); return; }
    save.currentZone = zoneId;
    save.playerX = x;
    save.playerY = y;
    wClickDest = null;
    pendingTalk = null;
    portalCooldown = 0.7;
    sfx.stepDoor();
    document.getElementById('world-prompt').classList.add('hidden');
    persistGameSave(false);
    if (document.getElementById('view-explore').classList.contains('hidden')) switchView('explore');
}

/* ---------------------------------------------------------- DIALOGUES */
function openNpcDialog(npc) {
    activeDialogNpc = npc;
    wKeys = {}; wClickDest = null;
    if (!save.metNpcs.includes(npc.id)) { save.metNpcs.push(npc.id); persistGameSave(false); }
    sfx.click();

    const eff = getEffectiveRulesForNpc(npc);
    document.getElementById('npc-modal-name').textContent = npc.name;
    document.getElementById('npc-modal-level').textContent = npc.levelStr;
    document.getElementById('npc-modal-role').textContent = npc.role;
    document.getElementById('npc-modal-quote').textContent = `« ${npc.quote} »`;
    document.getElementById('npc-modal-rules').textContent = eff.rules.map(r => RULE_NAMES[r]).join(' • ') || 'Base seule';
    document.getElementById('npc-modal-reward').textContent = `${TRADE_NAMES[eff.trade]} • +${npc.reward} D`;
    document.getElementById('npc-modal-sig').textContent = CARDS_MAP[npc.sig].name;

    const lesson = document.getElementById('npc-modal-lesson');
    const toLearn = npc.favRules.filter(r => !save.learned.includes(r));
    lesson.classList.toggle('hidden', toLearn.length === 0);
    lesson.textContent = `📚 Apprendre : ${toLearn.map(r => RULE_NAMES[r]).join(', ')}`;

    document.getElementById('npc-modal').classList.remove('hidden');
    drawNpcPortraitCanvas(document.getElementById('npc-modal-portrait'), npc);
}

function closeNpcDialog() {
    document.getElementById('npc-modal').classList.add('hidden');
    activeDialogNpc = null;
}

function openCrystal() {
    wKeys = {}; wClickDest = null;
    sfx.crystalSave();
    document.getElementById('crystal-modal').classList.remove('hidden');
}
const closeCrystal = () => document.getElementById('crystal-modal').classList.add('hidden');

document.getElementById('npc-modal-close').onclick = () => { sfx.click(); closeNpcDialog(); };
document.getElementById('npc-modal-challenge').onclick = () => {
    const npc = activeDialogNpc;
    closeNpcDialog();
    if (npc) startSoloDuelSetup(npc.id);
};
document.getElementById('npc-modal-lesson').onclick = () => {
    const npc = activeDialogNpc;
    if (!npc) return;
    const learned = npc.favRules.filter(r => !save.learned.includes(r));
    save.learned.push(...learned);
    persistGameSave(false);
    sfx.combo();
    showToast(`Règle apprise : ${learned.map(r => RULE_NAMES[r]).join(', ')}`);
    document.getElementById('npc-modal-lesson').classList.add('hidden');
};
document.getElementById('crystal-btn-save').onclick = () => { persistGameSave(true); closeCrystal(); };
document.getElementById('crystal-btn-2p').onclick = () => { closeCrystal(); startVersus2PSetup(); };
document.getElementById('crystal-btn-close').onclick = () => { sfx.click(); closeCrystal(); };
document.getElementById('world-prompt-btn').onclick = () => { if (currentActionFn) currentActionFn(); };

wCanvas.addEventListener('pointerdown', (e) => {
    if (!save || topOverlay()) return;
    const r = wCanvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (WW / r.width);
    const y = (e.clientY - r.top) * (WH / r.height);
    const zone = ZONES[save.currentZone] || ZONES.forum;
    const npc = NPCS.find(n => n.zone === zone.id && Math.abs(n.x - x) < 30 && Math.abs(n.y - y) < 42);
    if (npc) {
        pendingTalk = npc.id;
        wClickDest = { x: npc.x + (save.playerX < npc.x ? -42 : 42), y: npc.y + 6 };
    } else {
        pendingTalk = null;
        wClickDest = { x: Math.max(52, Math.min(WW - 52, x)), y: Math.max(76, Math.min(WH - 40, y - 18)) };
    }
});
