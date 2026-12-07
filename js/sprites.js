/**
 * Personnages en pied : tenues, capes, boucliers, coiffures, casques,
 * accessoires de visage et armes distinctes.
 */
function drawHumanoidSprite(ctx, x, y, opts, scale = 1.0, walkPhase = 0) {
    const acc = opts.acc || [];
    const swing = Math.sin(walkPhase) * 4;
    const INK = '#18181b';

    const poly = (pts, fill, stroke = INK, width = 1.3) => {
        ctx.beginPath();
        pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
        ctx.closePath();
        if (fill) { ctx.fillStyle = fill; ctx.fill(); }
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
    };
    const line = (pts, color, width = 2) => {
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
        ctx.beginPath();
        pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
        ctx.stroke();
    };
    const disc = (cx, cy, r, fill, stroke, width = 1.2) => {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
        if (fill) { ctx.fillStyle = fill; ctx.fill(); }
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
    };
    const dome = (cx, cy, r, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 0); ctx.fill(); };

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(20, 24, 22, 0.28)';
    ctx.beginPath(); ctx.ellipse(0, 22, 13, 5.5, 0, 0, Math.PI * 2); ctx.fill();

    if (acc.includes('cape')) poly([[-8, -13], [8, -13], [14 - swing * 0.4, 17], [-14 - swing * 0.4, 17]], '#9f1239');

    const hair = opts.hair || '#92400e';
    if (opts.hairStyle === 'twin') { disc(-9, -17, 4.5, hair); disc(9, -17, 4.5, hair); }
    if (opts.hairStyle === 'ponytail') line([[5, -27], [11, -22], [10, -12]], hair, 4);
    if (opts.hairStyle === 'braids') { line([[-7, -22], [-9, -9]], hair, 3.4); line([[7, -22], [9, -9]], hair, 3.4); }

    if (opts.gender === 'F') {
        ctx.fillStyle = '#3f2e21';
        ctx.fillRect(-6, 18 + swing * 0.3, 4.5, 4);
        ctx.fillRect(1.5, 18 - swing * 0.3, 4.5, 4);
        const sway = swing * 0.55;
        poly([[-6, -2], [6, -2], [13 + sway, 19], [-13 + sway, 19]], opts.skirtColor || '#1E3A5F');
        line([[-2, 0], [-4 + sway * 0.8, 18]], 'rgba(255,255,255,0.22)', 1);
        line([[2, 0], [4 + sway * 0.8, 18]], 'rgba(255,255,255,0.22)', 1);
        line([[-12.5 + sway, 17.5], [12.5 + sway, 17.5]], '#E8BE63', 1.8);
        poly([[-7, -14], [7, -14], [6, -2], [-6, -2]], opts.topColor || '#274C77');
        ctx.fillStyle = '#E8BE63'; ctx.fillRect(-6, -3.5, 12, 2.5);
        line([[-7, -12], [-10, -2 - swing * 0.5]], opts.skin || '#fed7aa', 3);
        line([[7, -12], [10, -2 + swing * 0.5]], opts.skin || '#fed7aa', 3);
    } else {
        if (opts.isRobe) {
            poly([[-9, -14], [9, -14], [11, 19], [-11, 19]], opts.topColor || '#FAF6EE', INK, 1.4);
            line([[0, -14], [0, 19]], '#C5A059', 2);
        } else {
            ctx.fillStyle = opts.pantsColor || '#1e293b';
            ctx.fillRect(-7, 2 + swing * 0.5, 5.5, 14);
            ctx.fillRect(1.5, 2 - swing * 0.5, 5.5, 14);
            ctx.fillStyle = '#3f2e21';
            ctx.fillRect(-7.5, 15 + swing * 0.5, 6.5, 6);
            ctx.fillRect(1, 15 - swing * 0.5, 6.5, 6);
            poly([[-9, -14], [9, -14], [8, 3], [-8, 3]], opts.topColor || '#1E3A5F', INK, 1.4);
            line([[-3, -14], [0, -5], [3, -14]], '#E8BE63', 1.6);
        }
        line([[-9.5, -11], [-12, -swing * 0.6]], opts.topColor || '#1E3A5F', 4);
        line([[9.5, -11], [12, swing * 0.6]], opts.topColor || '#1E3A5F', 4);
    }
    if (acc.includes('fur')) { [-6, -2, 2, 6].forEach(px => disc(px, -13, 3, '#f8fafc')); }

    switch (opts.weapon) {
        case 'gunblade':
        case 'sword':
            line([[11, -1], [22, -17]], opts.weapon === 'gunblade' ? '#e2e8f0' : '#94a3b8', 3);
            line([[10, -4], [15, 0]], '#C5A059', 2.2);
            break;
        case 'cane': line([[13, 19], [13, -8], [17, -10]], '#fef3c7', 2.4); break;
        case 'staff': line([[13, 19], [13, -18]], '#92400e', 2.6); disc(13, -19, 3, '#C5A059'); break;
        case 'scepter': line([[13, 19], [13, -16]], '#C5A059', 2.4); disc(13, -19, 3.4, '#38bdf8', '#fff'); break;
        case 'halberd': line([[13, 20], [13, -24]], '#cbd5e1', 2.4); poly([[10, -21], [13, -29], [20, -18], [13, -17]], '#e2e8f0'); break;
        case 'lance': line([[13, 20], [13, -26]], '#C5A059', 2.4); poly([[13, -34], [16, -26], [10, -26]], '#e2e8f0'); poly([[13, -25], [22, -22], [13, -19]], '#dc2626', null); break;
        case 'harpoon': line([[13, 20], [13, -22]], '#94a3b8', 2.4); line([[9, -17], [13, -26], [17, -17]], '#e2e8f0', 2); break;
        case 'axe': line([[13, 19], [13, -18]], '#78350f', 2.8); poly([[13, -19], [22, -18], [21, -7], [13, -10]], '#cbd5e1'); break;
        case 'hammer': line([[13, 18], [14, -14]], '#78350f', 2.8); poly([[7, -22], [22, -22], [22, -13], [7, -13]], '#64748b'); break;
        case 'whip':
            ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(10, -1); ctx.quadraticCurveTo(26, -6, 17, -20); ctx.quadraticCurveTo(14, -26, 22, -27); ctx.stroke();
            break;
        case 'rifle': line([[4, 4], [22, -13]], '#451a03', 3.2); break;
        case 'mgun': line([[-4, 0], [20, -3]], '#1e293b', 4.5); line([[6, 0], [5, 7]], '#334155', 3); break;
        case 'bow':
            ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(13, -18); ctx.quadraticCurveTo(24, -2, 13, 14); ctx.stroke();
            line([[13, -18], [13, 14]], '#f8fafc', 0.8);
            break;
        case 'boomerang': line([[10, -12], [19, -6], [16, 5]], '#38bdf8', 3); break;
        case 'nunchaku': line([[10, -1], [15, -9]], '#451a03', 3); line([[15, -9], [19, -4]], '#94a3b8', 1); line([[19, -4], [19, 6]], '#451a03', 3); break;
        case 'shuriken': poly([[17, -13], [19, -6], [26, -4], [19, -2], [17, 5], [15, -2], [8, -4], [15, -6]], '#cbd5e1'); break;
        case 'fan': poly([[11, 0], [9, -13], [17, -17], [23, -10]], '#f8fafc'); line([[11, 0], [16, -15]], '#be123c', 1.2); break;
        case 'cards': poly([[10, -8], [16, -10], [19, 1], [13, 3]], '#fff'); poly([[15, -11], [21, -9], [19, 3], [13, 1]], '#fff'); break;
        case 'gauntlets': disc(-12, 0 - swing * 0.6, 4, '#dc2626', INK); disc(12, 0 + swing * 0.6, 4, '#dc2626', INK); break;
        case 'book': ctx.fillStyle = '#7c3aed'; ctx.fillRect(9, -5, 7, 9); ctx.fillStyle = '#fef3c7'; ctx.fillRect(14.5, -4, 1.5, 7); break;
    }

    if (acc.includes('shield')) poly([[-18, -8], [-7, -8], [-7, 2], [-12.5, 9], [-18, 2]], '#b91c1c', '#E8BE63', 1.6);

    // Tête
    disc(0, -21, 7.5, opts.skin || '#fed7aa', INK, 1.3);
    ctx.fillStyle = INK;
    ctx.fillRect(-3.2, -22, 1.8, 2.2);
    ctx.fillRect(1.6, -22, 1.8, 2.2);

    if (acc.includes('beard')) poly([[-6, -19], [6, -19], [4, -11], [0, -9], [-4, -11]], '#e5e7eb', INK, 0.8);
    if (acc.includes('moustache')) line([[-4, -17], [0, -18.5], [4, -17]], '#475569', 1.8);
    if (acc.includes('scar')) line([[-4, -26], [4, -19]], '#be123c', 1.2);
    if (acc.includes('tattoo')) line([[-5, -24], [-4, -17]], '#1f2937', 1.4);
    if (acc.includes('glasses')) {
        ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 0.9;
        ctx.strokeRect(-4.4, -23, 3.8, 3.4); ctx.strokeRect(0.6, -23, 3.8, 3.4);
    }
    if (acc.includes('eyepatch')) { line([[-7, -26], [6, -20]], INK, 1); disc(2.6, -21, 2.2, INK); }

    switch (opts.hairStyle) {
        case 'helmet':
            dome(0, -22.5, 8.8, '#991b1b');
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, -26, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
            break;
        case 'greathelm':
            poly([[-8.5, -14], [-8.5, -25], [0, -32], [8.5, -25], [8.5, -14]], '#94a3b8');
            line([[-5, -22], [5, -22]], INK, 1.8); line([[0, -22], [0, -16]], INK, 1.8);
            line([[0, -31], [7, -34]], '#2563eb', 3);
            break;
        case 'crown_horns':
            line([[-6, -26], [-11, -34], [-4, -36]], '#facc15', 2.5);
            line([[6, -26], [11, -34], [4, -36]], '#facc15', 2.5);
            dome(0, -23, 8, hair);
            break;
        case 'crown': dome(0, -23, 8, hair); poly([[-7, -27], [-8, -35], [-3, -31], [0, -37], [3, -31], [8, -35], [7, -27]], '#facc15'); break;
        case 'long':
            poly([[-8.2, -22], [-6, -29], [0, -31], [6, -29], [8.2, -22], [9.5, -9], [6.5, -9], [6.5, -20], [0, -27], [-6.5, -20], [-6.5, -9], [-9.5, -9]], hair, null);
            break;
        case 'bob': poly([[-9, -15], [-8, -27], [0, -31], [8, -27], [9, -15], [6, -16], [5, -25], [-5, -25], [-6, -16]], hair, null); break;
        case 'bun': disc(0, -31, 4.2, hair); dome(0, -23, 8, hair); break;
        case 'spiky': poly([[-8, -22], [-9, -30], [-3, -27], [0, -33], [4, -27], [9, -30], [8, -22], [0, -26]], hair, null); break;
        case 'mohawk': poly([[-2.5, -27], [-3, -37], [0, -33], [3, -38], [3, -27]], hair, null); break;
        case 'bald': break;
        case 'hat':
            ctx.fillStyle = '#78350f';
            ctx.beginPath(); ctx.ellipse(0, -26, 12, 3.2, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillRect(-6, -32, 12, 6);
            break;
        case 'straw':
            ctx.fillStyle = '#eab308';
            ctx.beginPath(); ctx.ellipse(0, -26, 13, 3.4, 0, 0, Math.PI * 2); ctx.fill();
            dome(0, -26, 7, '#facc15');
            break;
        case 'hood':
            ctx.strokeStyle = opts.topColor || '#166534'; ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.arc(0, -21, 8.8, Math.PI * 0.78, Math.PI * 2.22); ctx.stroke();
            break;
        case 'jester':
            poly([[-7, -25], [-14, -31], [-6, -30], [0, -34], [6, -30], [14, -31], [7, -25]], hair);
            disc(-14, -31, 2, '#facc15'); disc(14, -31, 2, '#facc15');
            break;
        case 'bubble': dome(0, -23, 8, hair); disc(0, -22, 11.5, 'rgba(186,230,253,0.35)', '#e2e8f0', 1.8); break;
        default: dome(0, -23, 8, hair);
    }

    if (acc.includes('goggles')) { line([[-7.5, -27], [7.5, -27]], '#451a03', 1.6); disc(-3, -27, 2.6, '#fbbf24', INK, 0.9); disc(3, -27, 2.6, '#fbbf24', INK, 0.9); }

    ctx.restore();
}

const PLAYER_LOOK = {
    gender: 'M', hair: '#5c3a21', hairStyle: 'spiky', topColor: '#18181b', pantsColor: '#27272a',
    skin: '#fed7aa', weapon: 'gunblade', acc: ['scar', 'fur']
};
