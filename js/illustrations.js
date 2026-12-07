/**
 * Illustrations SVG : héros composés (coiffure, casque, visage, tenue, arme,
 * bouclier, ailes) et variantes du bestiaire. Remplace ou complète getUniqueCardSVG.
 */
(() => {
    const INK = '#18181b';
    const st = (w = 2) => `stroke="${INK}" stroke-width="${w}"`;

    /* ------------------------------------------------------------ ARMES */
    const WEAPONS = {
        sword: () => `<path d="M86 66 L100 20 L104 24 L91 68 Z" fill="#e2e8f0" ${st(1.6)}/><path d="M80 64 L96 72" stroke="#C5A059" stroke-width="4"/><path d="M88 68 L84 82" stroke="#451a03" stroke-width="4"/>`,
        gunblade: () => `<path d="M84 66 L102 14 L108 22 L92 70 Z" fill="#cbd5e1" ${st(1.6)}/><rect x="78" y="64" width="18" height="9" rx="2" fill="#475569" ${st(1.4)} transform="rotate(18 87 68)"/><path d="M80 74 L74 86 L82 88" stroke="#451a03" stroke-width="4" fill="none"/>`,
        whip: () => `<path d="M80 62 Q106 48 94 28 Q82 14 100 8 Q112 6 106 20" stroke="#d97706" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M78 66 L84 56" stroke="#451a03" stroke-width="5"/>`,
        cane: () => `<path d="M90 92 V36 Q90 28 100 30" stroke="#fef3c7" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="90" cy="44" r="3" fill="#C5A059"/>`,
        staff: () => `<path d="M92 94 V14" stroke="#92400e" stroke-width="4.5" stroke-linecap="round"/><circle cx="92" cy="14" r="5" fill="#C5A059" ${st(1.4)}/>`,
        scepter: () => `<path d="M92 92 V26" stroke="#facc15" stroke-width="3.5"/><path d="M84 24 Q92 6 100 24" stroke="#facc15" stroke-width="2.5" fill="none"/><circle cx="92" cy="21" r="5.5" fill="#38bdf8" stroke="#fff" stroke-width="1.5"/>`,
        rifle: () => `<path d="M32 78 L100 30" stroke="#334155" stroke-width="5" stroke-linecap="round"/><path d="M32 78 L46 80 L52 66" fill="#78350f" ${st(1.4)}/><path d="M64 52 L74 46" stroke="#94a3b8" stroke-width="3"/>`,
        mgun: () => `<rect x="30" y="56" width="60" height="10" rx="3" fill="#1e293b" ${st(1.4)}/><rect x="88" y="58" width="16" height="4" fill="#94a3b8"/><path d="M50 66 L48 82 L58 80 L60 66" fill="#334155" ${st(1.4)}/>`,
        nunchaku: () => `<path d="M82 62 L92 38" stroke="#451a03" stroke-width="6" stroke-linecap="round"/><path d="M92 38 Q102 26 104 44" stroke="#94a3b8" stroke-width="2" fill="none" stroke-dasharray="3 2"/><path d="M104 44 L100 70" stroke="#451a03" stroke-width="6" stroke-linecap="round"/>`,
        bow: () => `<path d="M90 16 Q114 52 90 90" stroke="#92400e" stroke-width="4" fill="none"/><path d="M90 16 L90 90" stroke="#f8fafc" stroke-width="1.2"/><path d="M68 53 H102 M102 53 l-7 -4 M102 53 l-7 4" stroke="#e2e8f0" stroke-width="2" fill="none"/>`,
        hammer: () => `<path d="M88 90 L94 28" stroke="#78350f" stroke-width="5" stroke-linecap="round"/><rect x="80" y="16" width="28" height="16" rx="3" fill="#64748b" ${st()}/>`,
        axe: () => `<path d="M90 92 V18" stroke="#78350f" stroke-width="5"/><path d="M90 20 Q110 18 108 44 Q100 36 90 38 Z" fill="#cbd5e1" ${st()}/>`,
        lance: () => `<path d="M92 96 V10" stroke="#C5A059" stroke-width="3.5"/><path d="M92 0 L98 18 L92 24 L86 18 Z" fill="#e2e8f0" ${st(1.4)}/><path d="M92 26 L108 32 L92 40 Z" fill="#dc2626"/>`,
        halberd: () => `<path d="M92 94 V14" stroke="#94a3b8" stroke-width="3.5"/><path d="M92 8 L96 22 H88 Z" fill="#e2e8f0" ${st(1.3)}/><path d="M92 22 Q110 24 104 42 Q100 32 92 34 Z" fill="#e2e8f0" ${st(1.4)}/>`,
        harpoon: () => `<path d="M90 94 V14" stroke="#94a3b8" stroke-width="4"/><path d="M82 26 L90 10 L98 26 M86 36 L90 28 L94 36" stroke="#e2e8f0" stroke-width="3" fill="none"/>`,
        katar: () => `<polygon points="20,50 32,56 30,76" fill="#cbd5e1" ${st(1.6)}/><polygon points="100,50 88,56 90,76" fill="#cbd5e1" ${st(1.6)}/><path d="M26 66 H36 M84 66 H94" stroke="#451a03" stroke-width="4"/>`,
        fan: () => `<path d="M84 66 L74 34 Q94 20 108 38 Z" fill="#f8fafc" ${st(1.6)}/><path d="M84 66 L83 28 M84 66 L96 29 M84 66 L104 33" stroke="#be123c" stroke-width="1.6"/>`,
        shuriken: () => `<path d="M92 22 L98 40 L116 46 L98 52 L92 70 L86 52 L68 46 L86 40 Z" fill="#cbd5e1" ${st(1.8)}/><circle cx="92" cy="46" r="5" fill="#475569"/>`,
        gauntlets: () => `<rect x="24" y="54" width="16" height="16" rx="5" fill="#dc2626" ${st()}/><rect x="80" y="54" width="16" height="16" rx="5" fill="#dc2626" ${st()}/><path d="M28 58 H36 M84 58 H92" stroke="#fef08a" stroke-width="2"/>`,
        boomerang: () => `<path d="M80 30 Q112 40 100 74 L92 70 Q100 46 78 40 Z" fill="#e2e8f0" ${st(1.8)}/><circle cx="84" cy="62" r="4" fill="#38bdf8"/>`,
        cards: () => [-26, -4, 18].map((a, i) => `<rect x="82" y="40" width="14" height="22" rx="2" fill="#fff" ${st(1.4)} transform="rotate(${a} 89 66)"/><text x="${86 + i}" y="52" font-size="9" fill="#b91c1c" transform="rotate(${a} 89 66)">♥</text>`).join(''),
        none: () => ''
    };

    /* ---------------------------------------------- CHEVEUX ET COIFFES */
    const BACK_HAIR = {
        long: c => `<path d="M46 24 Q40 52 44 64 H76 Q80 52 74 24 Z" fill="${c}"/>`,
        braids: c => `<path d="M48 30 L40 62 M72 30 L80 62" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-dasharray="5 2"/>`,
        twin: c => `<ellipse cx="42" cy="36" rx="7" ry="14" fill="${c}"/><ellipse cx="78" cy="36" rx="7" ry="14" fill="${c}"/>`,
        tail: c => `<path d="M68 18 Q90 24 80 54 Q78 36 68 30 Z" fill="${c}"/>`,
        bob: c => `<path d="M46 20 Q44 40 50 42 H70 Q76 40 74 20 Z" fill="${c}"/>`
    };
    const TOP_HAIR = {
        short: c => `<path d="M48 28 Q48 13 60 14 Q72 13 72 28 Q66 19 54 22 Z" fill="${c}"/>`,
        spiky: c => `<path d="M48 28 L45 14 L53 18 L56 8 L62 16 L70 9 L70 19 L77 17 L72 28 Q60 18 48 28 Z" fill="${c}" ${st(1.1)}/>`,
        long: c => `<path d="M48 28 Q46 13 60 14 Q74 13 72 28 Q62 18 48 28 Z" fill="${c}"/>`,
        bob: c => `<path d="M48 30 Q46 12 60 13 Q74 12 72 30 L70 22 H50 Z" fill="${c}"/>`,
        bun: c => `<circle cx="60" cy="11" r="6" fill="${c}" ${st(1.1)}/><path d="M49 26 Q50 14 60 15 Q70 14 71 26 Q60 19 49 26 Z" fill="${c}"/>`,
        braids: c => `<path d="M48 28 Q46 13 60 14 Q74 13 72 28 L60 18 Z" fill="${c}"/>`,
        twin: c => `<path d="M48 28 Q46 13 60 14 Q74 13 72 28 L60 19 Z" fill="${c}"/>`,
        tail: c => `<path d="M48 28 Q46 12 62 14 Q74 14 72 28 Q62 18 48 28 Z" fill="${c}"/>`,
        mohawk: c => `<path d="M55 22 L52 4 L58 10 L61 1 L65 10 L70 6 L65 22 Z" fill="${c}" ${st(1.1)}/>`,
        bald: () => ''
    };
    const HEADGEAR = {
        cowboy: () => `<ellipse cx="60" cy="19" rx="23" ry="5" fill="#78350f" ${st(1.6)}/><path d="M50 19 Q50 5 60 9 Q70 5 70 19 Z" fill="#92400e" ${st(1.6)}/>`,
        straw: () => `<ellipse cx="60" cy="20" rx="25" ry="6" fill="#eab308" ${st(1.6)}/><path d="M49 20 Q60 2 71 20 Z" fill="#facc15" ${st(1.6)}/><path d="M50 18 H70" stroke="#b91c1c" stroke-width="2.5"/>`,
        crest: () => `<path d="M48 14 Q60 -4 74 12" stroke="#dc2626" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M47 30 Q45 10 60 11 Q75 10 73 30 L68 22 H52 Z" fill="#b45309" ${st(1.6)}/>`,
        greathelm: () => `<path d="M47 40 V20 Q60 6 73 20 V40 Z" fill="#94a3b8" ${st()}/><path d="M50 26 H70 M60 26 V38" stroke="${INK}" stroke-width="2.5"/><path d="M60 10 Q72 0 78 10" stroke="#2563eb" stroke-width="4" fill="none"/>`,
        visor: () => `<path d="M47 30 Q45 10 60 11 Q75 10 73 30 Z" fill="#991b1b" ${st(1.8)}/><rect x="49" y="22" width="22" height="6" fill="#09090b"/><circle cx="55" cy="25" r="1.5" fill="#f87171"/><circle cx="65" cy="25" r="1.5" fill="#f87171"/><path d="M52 12 Q60 2 68 12" stroke="#dc2626" stroke-width="5" fill="none"/>`,
        horns: () => `<path d="M50 19 Q30 14 36 0 Q42 12 54 12 M70 19 Q90 14 84 0 Q78 12 66 12" stroke="#facc15" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M50 18 Q60 8 70 18" stroke="#facc15" stroke-width="3" fill="none"/>`,
        crown: () => `<path d="M48 19 L46 6 L54 12 L60 2 L66 12 L74 6 L72 19 Z" fill="#facc15" ${st(1.4)}/><circle cx="60" cy="13" r="2" fill="#dc2626"/>`,
        hood: c => `<path d="M43 42 Q40 10 60 9 Q80 10 77 42 L70 40 Q74 18 60 18 Q46 18 50 40 Z" fill="${c || '#166534'}" ${st(1.6)}/>`,
        jester: () => `<path d="M49 18 Q36 8 34 22 Q42 18 50 22 Z" fill="#16a34a" ${st(1.4)}/><path d="M71 18 Q84 8 86 22 Q78 18 70 22 Z" fill="#7e22ce" ${st(1.4)}/><path d="M48 21 Q60 4 72 21 Z" fill="#facc15" ${st(1.4)}/><circle cx="34" cy="23" r="3" fill="#facc15"/><circle cx="86" cy="23" r="3" fill="#facc15"/>`,
        goggles: () => `<path d="M48 21 H72" stroke="#451a03" stroke-width="3"/><circle cx="54" cy="20" r="4.5" fill="#fbbf24" ${st(1.6)}/><circle cx="66" cy="20" r="4.5" fill="#fbbf24" ${st(1.6)}/>`,
        bandana: () => `<path d="M49 22 Q60 17 71 22 L71 18 Q60 11 49 18 Z" fill="#dc2626" ${st(1.1)}/><path d="M71 20 L80 26 M71 21 L77 32" stroke="#dc2626" stroke-width="2.5"/>`
    };
    const FACE = {
        glasses: () => `<rect x="51" y="25" width="7.5" height="5" fill="none" stroke="#1e3a8a" stroke-width="1.4"/><rect x="61.5" y="25" width="7.5" height="5" fill="none" stroke="#1e3a8a" stroke-width="1.4"/><path d="M58.5 27 H61.5" stroke="#1e3a8a" stroke-width="1.2"/>`,
        scar: () => `<path d="M53 21 L66 32" stroke="#be123c" stroke-width="1.8"/>`,
        beard: c => `<path d="M49 31 Q50 48 60 49 Q70 48 71 31 Q60 40 49 31 Z" fill="${c || '#e2e8f0'}" ${st(1)}/>`,
        moustache: c => `<path d="M52 35 Q56 31 60 34 Q64 31 68 35" stroke="${c || '#475569'}" stroke-width="2.6" fill="none"/>`,
        eyepatch: () => `<path d="M49 22 L71 29" stroke="${INK}" stroke-width="1.4"/><circle cx="64.5" cy="27" r="3.6" fill="${INK}"/>`,
        tattoo: () => `<path d="M52 22 q-2 8 2 12 q3 -5 0 -12" fill="none" stroke="#1f2937" stroke-width="1.5"/>`
    };

    /* ------------------------------------------------------------ TENUES */
    const BODIES = {
        coat: (c, t) => `<path d="M44 42 H76 L86 96 H66 L60 62 L54 96 H34 Z" fill="${c}" ${st()}/><path d="M52 42 L60 58 L68 42" stroke="${t}" stroke-width="2.5" fill="none"/>`,
        jacket: (c, t) => `<path d="M50 70 V94 M70 70 V94" stroke="#1e293b" stroke-width="9"/><rect x="43" y="41" width="34" height="34" rx="6" fill="${c}" ${st()}/><path d="M60 42 V74 M44 68 H76" stroke="${t}" stroke-width="2.2"/>`,
        armor: (c, t) => `<path d="M50 74 V95 M70 74 V95" stroke="#334155" stroke-width="10"/><path d="M42 42 H78 L73 78 H47 Z" fill="${c}" ${st()}/><circle cx="41" cy="45" r="8" fill="${t}" ${st(1.6)}/><circle cx="79" cy="45" r="8" fill="${t}" ${st(1.6)}/><path d="M60 46 V76 M48 60 H72" stroke="${t}" stroke-width="2"/>`,
        dress: (c, t) => `<path d="M50 41 H70 L68 58 L82 96 H38 L52 58 Z" fill="${c}" ${st()}/><path d="M52 58 H68" stroke="${t}" stroke-width="3"/><path d="M42 90 H78" stroke="${t}" stroke-width="2"/>`,
        robe: (c, t) => `<path d="M45 41 H75 L86 96 H34 Z" fill="${c}" ${st()}/><path d="M60 42 V96 M48 42 L60 66 L72 42" stroke="${t}" stroke-width="2.5" fill="none"/>`,
        toga: (c, t) => `<path d="M45 41 H75 L82 96 H38 Z" fill="${c}" ${st()}/><path d="M46 44 L78 80 M52 41 L80 70" stroke="${t}" stroke-width="3.5" fill="none"/>`
    };

    function hero(o) {
        const skin = o.skin || '#fed7aa';
        const hair = o.hair || '#451a03';
        const parts = [];
        if (o.wings) parts.push(`<path d="M46 50 Q12 14 8 62 Q20 56 24 68 Q32 58 46 66 Z M74 50 Q108 14 112 62 Q100 56 96 68 Q88 58 74 66 Z" fill="${o.wings}" ${st(1.8)}/>`);
        if (o.cape) parts.push(`<path d="M46 42 Q30 74 28 96 H92 Q90 74 74 42 Z" fill="${o.cape}" ${st(1.8)}/>`);
        if (BACK_HAIR[o.cut]) parts.push(BACK_HAIR[o.cut](hair));
        parts.push(BODIES[o.body || 'jacket'](o.color || '#1E3A5F', o.trim || '#E8BE63'));
        if (o.fur) parts.push(`<path d="M44 42 q6 8 10 0 q6 9 12 0 q5 8 10 0 l-4 -5 h-24 Z" fill="#f8fafc" ${st(1.2)}/>`);
        parts.push(`<circle cx="60" cy="28" r="12" fill="${skin}" ${st(1.8)}/><circle cx="55.5" cy="27.5" r="1.7" fill="${INK}"/><circle cx="64.5" cy="27.5" r="1.7" fill="${INK}"/><path d="M56 35 Q60 37 64 35" stroke="${INK}" stroke-width="1.2" fill="none"/>`);
        (o.face || []).forEach(f => parts.push(FACE[f](o.beard)));
        parts.push((TOP_HAIR[o.cut] || TOP_HAIR.short)(hair));
        if (o.head) parts.push(HEADGEAR[o.head](o.hoodColor));
        if (o.shield) parts.push(`<path d="M20 52 H44 V66 Q42 80 32 86 Q22 80 20 66 Z" fill="${o.shield}" ${st()}/><circle cx="32" cy="66" r="5" fill="#E8BE63" ${st(1.4)}/>`);
        parts.push((WEAPONS[o.weapon] || WEAPONS.none)());
        return parts.join('');
    }

    /* --------------------------------------------------------- BESTIAIRE */
    const bogomil = (body, line, horn, extra = '') => `
        <path d="M42 42 L24 32 M40 56 L18 56 M42 72 L24 84 M78 42 L96 32 M80 56 L102 56 M78 72 L96 84" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>
        ${horn}
        <ellipse cx="60" cy="60" rx="23" ry="29" fill="${body}" stroke="#0f172a" stroke-width="2.5"/>
        <path d="M60 32 V89 M40 46 Q60 54 80 46" stroke="${line}" stroke-width="2" fill="none"/>
        <circle cx="52" cy="38" r="3" fill="#fef08a"/><circle cx="68" cy="38" r="3" fill="#fef08a"/>${extra}`;

    const bird = (body, wing, crest, extra = '') => `
        <path d="M52 78 L46 98 L38 98 M68 78 L72 98 L82 98" stroke="#78350f" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path d="M38 58 Q14 34 20 66 Q14 70 36 72 Z" fill="${wing}" ${st(1.8)}/>
        <ellipse cx="58" cy="64" rx="23" ry="19" fill="${body}" ${st(2.2)}/>
        <path d="M68 50 Q78 30 70 22 Q56 20 58 48" fill="${body}" ${st()}/>
        <path d="M60 20 L62 6 L68 16 L75 7 L76 22 Z" fill="${crest}"/>
        <path d="M76 25 L98 31 L77 36 Z" fill="#fde047" ${st(1.5)}/>
        <circle cx="69" cy="27" r="2.8" fill="#09090b"/>${extra}`;

    const larva = (shades, line, extra = '') => `
        <path d="M76 40 L84 22 M86 44 L98 28" stroke="${line}" stroke-width="2.5" stroke-linecap="round"/>
        ${[[24, 74, 10], [40, 68, 12], [58, 62, 13], [78, 52, 16]].map((p, i) =>
            `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${shades[i]}" ${st()}/>`).join('')}
        <circle cx="73" cy="49" r="3" fill="#09090b"/><circle cx="85" cy="49" r="3" fill="#09090b"/>${extra}`;

    const CROWN = (x, y) => `<path d="M${x - 12} ${y} L${x - 14} ${y - 14} L${x - 5} ${y - 7} L${x} ${y - 18} L${x + 5} ${y - 7} L${x + 14} ${y - 14} L${x + 12} ${y} Z" fill="#facc15" stroke="#78350f" stroke-width="1.6"/>`;

    const ART = {
        c23: hero({ cut: 'spiky', hair: '#facc15', head: 'goggles', body: 'armor', color: '#ca8a04', trim: '#fef08a', weapon: 'sword' }) +
            `<path d="M18 20 L30 34 L22 36 L34 52" stroke="#fef08a" stroke-width="3.5" fill="none"/>`,
        c51: hero({ head: 'visor', body: 'armor', color: '#7f1d1d', trim: '#b91c1c', weapon: 'halberd' }),
        c58: hero({ cut: 'braids', hair: '#09090b', skin: '#b7791f', body: 'robe', color: '#f8fafc', trim: '#0f766e', weapon: 'katar' }),
        c59: hero({ cut: 'bald', skin: '#e7b48f', head: 'bandana', face: ['scar'], body: 'armor', color: '#1e3a5f', trim: '#64748b', weapon: 'harpoon' }),
        c60: hero({ cut: 'bob', hair: '#92400e', body: 'dress', color: '#facc15', trim: '#b45309', weapon: 'nunchaku' }),
        c61: hero({ cut: 'spiky', hair: '#facc15', face: ['tattoo'], body: 'jacket', color: '#9a3412', trim: '#1e293b', weapon: 'gauntlets' }),
        c62: hero({ cut: 'bun', hair: '#facc15', face: ['glasses'], body: 'dress', color: '#1E3A5F', trim: '#E8BE63', weapon: 'whip' }),
        c63: hero({ cut: 'tail', hair: '#92400e', head: 'cowboy', body: 'coat', color: '#92400e', trim: '#fde68a', weapon: 'rifle' }),
        c64: hero({ cut: 'long', hair: '#18181b', body: 'dress', color: '#0284c7', trim: '#e0f2fe', weapon: 'boomerang' }),
        c65: hero({ cut: 'short', hair: '#fde68a', face: ['scar'], body: 'coat', color: '#f8fafc', trim: '#dc2626', weapon: 'gunblade' }),
        c66: hero({ cut: 'tail', hair: '#09090b', body: 'jacket', color: '#1d4ed8', trim: '#93c5fd', weapon: 'mgun' }),
        c67: hero({ cut: 'short', hair: '#f8fafc', face: ['beard', 'glasses'], body: 'toga', color: '#FAF6EE', trim: '#C5A059', weapon: 'cane' }),
        c68: hero({ cut: 'long', hair: '#1e1b4b', skin: '#f1f5f9', head: 'horns', cape: '#581c87', body: 'dress', color: '#3b0764', trim: '#facc15', weapon: 'scepter' }),
        c69: hero({ cut: 'long', hair: '#f8fafc', skin: '#f1f5f9', head: 'horns', wings: '#18181b', body: 'dress', color: '#701a75', trim: '#facc15', face: ['tattoo'] }) +
            `<circle cx="60" cy="64" r="8" fill="#38bdf8" stroke="#fff" stroke-width="2"/>`,
        c70: hero({ cut: 'spiky', hair: '#5c3a21', face: ['scar'], body: 'jacket', color: '#18181b', trim: '#C5A059', fur: true, weapon: 'gunblade' }),
        c83: hero({ head: 'crest', skin: '#e7b48f', body: 'armor', color: '#b45309', trim: '#facc15', shield: '#b91c1c', weapon: 'sword' }),
        c84: hero({ cut: 'braids', hair: '#c2410c', head: 'hood', hoodColor: '#166534', body: 'jacket', color: '#14532d', trim: '#bbf7d0', weapon: 'bow' }),
        c85: hero({ cut: 'bald', head: 'goggles', face: ['beard'], beard: '#7c2d12', body: 'jacket', color: '#57534e', trim: '#78350f', weapon: 'hammer' }),
        c88: hero({ head: 'greathelm', cape: '#1d4ed8', body: 'armor', color: '#cbd5e1', trim: '#C5A059', shield: '#1e3a8a', weapon: 'lance' }),
        c89: hero({ cut: 'short', hair: '#e2e8f0', head: 'straw', face: ['beard'], body: 'coat', color: '#155e75', trim: '#fde68a', weapon: 'harpoon' }),
        c91: hero({ cut: 'bob', hair: '#cbd5e1', face: ['eyepatch'], body: 'coat', color: '#312e81', trim: '#a5b4fc', weapon: 'shuriken' }),
        c92: hero({ cut: 'bald', skin: '#d6a77a', face: ['beard'], beard: '#18181b', body: 'jacket', color: '#78350f', trim: '#facc15', weapon: 'staff' }),
        c93: hero({ cut: 'short', hair: '#16a34a', head: 'jester', face: ['glasses'], body: 'jacket', color: '#166534', trim: '#facc15', weapon: 'cards' }),
        c99: hero({ cut: 'short', hair: '#f8fafc', head: 'crown', face: ['beard', 'glasses'], cape: '#9f1239', body: 'robe', color: '#581c87', trim: '#facc15', weapon: 'cards' }),
        c100: hero({ cut: 'twin', hair: '#7f1d1d', skin: '#e7d3c9', head: 'horns', face: ['tattoo'], wings: '#7f1d1d', body: 'robe', color: '#450a0a', trim: '#fb7185', weapon: 'scepter' }) +
            `<path d="M44 14 Q60 -12 76 14" stroke="#fb7185" stroke-width="3" fill="none"/>`,

        c71: bogomil('#dc2626', '#fecaca', `<path d="M60 34 Q58 18 70 6 Q66 20 66 34 Z" fill="#fde047" ${st(1.6)}/>`),
        c74: bogomil('#eab308', '#fef9c3', `<path d="M52 32 L44 16 M68 32 L76 16" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
            `<path d="M92 14 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 Z" fill="#fff"/>`),
        c81: bogomil('#0f766e', '#99f6e4', `<path d="M46 32 L38 14 L52 26 M74 32 L82 14 L68 26 M60 32 V12" stroke="#cbd5e1" stroke-width="3.5" fill="none"/>`,
            `<path d="M39 56 H81 M41 72 H79" stroke="#cbd5e1" stroke-width="5"/>${[46, 60, 74].map(x => `<circle cx="${x}" cy="56" r="1.8" fill="#0f172a"/><circle cx="${x}" cy="72" r="1.8" fill="#0f172a"/>`).join('')}`),
        c90: bogomil('#134e4a', '#5eead4', `<path d="M48 34 Q22 22 30 2 Q36 18 54 24 M72 34 Q98 22 90 2 Q84 18 66 24" stroke="#fde047" stroke-width="6" fill="none" stroke-linecap="round"/>`,
            `<path d="M46 60 L60 48 L74 60 L60 76 Z" fill="#f43f5e" stroke="#fef08a" stroke-width="2"/>`),
        c72: bird('#fde047', '#facc15', '#fb923c', `<path d="M50 14 L56 20 L62 12 L68 20 L76 14 L74 4 Q62 -4 52 4 Z" fill="#f8fafc" ${st(1.5)}/>`),
        c75: bird('#1f2937', '#312e81', '#a855f7', `<circle cx="69" cy="27" r="2.8" fill="#facc15"/>`),
        c80: bird('#b45309', '#d97706', '#dc2626', `<path d="M56 24 Q62 10 76 20 L76 28 L56 30 Z" fill="#94a3b8" ${st(1.6)}/><path d="M40 62 Q58 78 78 60" stroke="#cbd5e1" stroke-width="6" fill="none"/><circle cx="59" cy="70" r="4" fill="#dc2626"/>`),
        c87: bird('#ea580c', '#b91c1c', '#facc15', `${CROWN(66, 12)}<path d="M22 52 L6 40 M22 62 L2 58 M24 70 L8 78" stroke="#fde047" stroke-width="3.5" stroke-linecap="round"/>`),
        c73: larva(['#7dd3fc', '#a5f3fc', '#bae6fd', '#e0f2fe'], '#fff', `<path d="M54 44 L58 36 L62 44 L58 50 Z M36 52 L40 44 L44 52 L40 57 Z" fill="#fff" stroke="#0369a1" stroke-width="1.5"/>`),
        c76: larva(['#7e22ce', '#9333ea', '#a855f7', '#fde047'], '#fef08a', `<path d="M30 40 L40 52 L32 54 L44 66 M92 62 L100 74 L92 76 L104 88" stroke="#fef08a" stroke-width="3" fill="none"/>`),
        c86: larva(['#065f46', '#047857', '#059669', '#34d399'], '#facc15', `${CROWN(78, 36)}<circle cx="24" cy="92" r="6" fill="#bbf7d0" ${st(1.4)}/><circle cx="40" cy="94" r="6" fill="#bbf7d0" ${st(1.4)}/>`),
        c77: `<path d="M60 10 V22" stroke="#78350f" stroke-width="4"/><path d="M60 18 C88 26 86 80 60 98 C34 80 32 26 60 18 Z" fill="#a3a24a" ${st(2.4)}/><path d="M40 40 Q60 52 80 40 M38 58 Q60 72 82 58 M46 76 Q60 86 74 76" stroke="#eab308" stroke-width="2.5" fill="none"/><path d="M50 50 q4 -4 8 0 M64 50 q4 -4 8 0" stroke="${INK}" stroke-width="2" fill="none"/>`,
        c78: `<path d="M58 52 Q18 6 10 40 Q8 58 56 62 Z M62 52 Q102 6 110 40 Q112 58 64 62 Z" fill="#4338ca" ${st()}/><path d="M56 64 Q22 68 28 92 Q48 94 58 70 Z M64 64 Q98 68 92 92 Q72 94 62 70 Z" fill="#6366f1" ${st()}/><circle cx="32" cy="38" r="8" fill="#fef08a" ${st(1.4)}/><circle cx="88" cy="38" r="8" fill="#fef08a" ${st(1.4)}/><circle cx="35" cy="36" r="4" fill="#1e1b4b"/><circle cx="91" cy="36" r="4" fill="#1e1b4b"/><ellipse cx="60" cy="62" rx="6" ry="24" fill="#1e1b4b"/><path d="M56 38 Q48 20 40 22 M64 38 Q72 20 80 22" stroke="#c7d2fe" stroke-width="2" fill="none"/>`,
        c79: `<path d="M30 46 Q24 16 46 28 Q60 8 74 28 Q96 16 90 46 Q100 66 80 74 L40 74 Q20 66 30 46 Z" fill="#c2410c" ${st(2.2)}/><circle cx="60" cy="54" r="22" fill="#fb923c" ${st(2.2)}/><ellipse cx="60" cy="64" rx="13" ry="9" fill="#fef3c7"/><circle cx="51" cy="50" r="3.5" fill="${INK}"/><circle cx="69" cy="50" r="3.5" fill="${INK}"/><circle cx="60" cy="59" r="3" fill="${INK}"/><path d="M52 66 Q60 73 68 66" stroke="${INK}" stroke-width="2" fill="none"/><path d="M48 76 L42 96 M72 76 L78 96" stroke="#c2410c" stroke-width="7" stroke-linecap="round"/>`,
        c82: `<path d="M36 78 Q18 66 22 46" stroke="#a16207" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="54" cy="72" rx="24" ry="16" fill="#d6a35c" ${st(2.2)}/><path d="M42 84 V98 M66 84 V98" stroke="#d6a35c" stroke-width="7" stroke-linecap="round"/><circle cx="74" cy="42" r="18" fill="#e7bd7f" ${st(2.2)}/><path d="M60 32 Q48 28 52 56 Q62 50 64 38 Z M86 28 Q100 30 94 52 Q86 44 84 34 Z" fill="#7c2d12" ${st(1.6)}/><ellipse cx="82" cy="50" rx="10" ry="7" fill="#fef3c7"/><circle cx="88" cy="47" r="3" fill="${INK}"/><circle cx="72" cy="38" r="2.6" fill="${INK}"/><path d="M58 56 Q72 70 88 58 L76 78 Z" fill="#2563eb" ${st(1.6)}/>`,
        c94: `<path d="M60 46 Q30 4 6 24 Q22 30 14 44 Q30 44 26 58 Q42 54 60 62 Q78 54 94 58 Q90 44 106 44 Q98 30 114 24 Q90 4 60 46 Z" fill="#f97316" stroke="#fef08a" stroke-width="2.2"/><ellipse cx="60" cy="56" rx="10" ry="18" fill="#fde047" stroke="#9a3412" stroke-width="2"/><path d="M56 40 L52 24 L60 32 L68 22 L64 40 Z" fill="#ef4444"/><circle cx="57" cy="48" r="2" fill="${INK}"/><circle cx="63" cy="48" r="2" fill="${INK}"/><path d="M54 72 Q40 88 46 102 M60 74 V104 M66 72 Q80 88 74 102" stroke="#fb923c" stroke-width="4" fill="none" stroke-linecap="round"/>`,
        c95: `<ellipse cx="60" cy="76" rx="30" ry="18" fill="#44403c" ${st(2.4)}/>${[[34, 48], [86, 48], [60, 36]].map(p => `<polygon points="${p[0] - 13},${p[1] - 8} ${p[0] - 9},${p[1] - 24} ${p[0] - 1},${p[1] - 11}" fill="#292524"/><polygon points="${p[0] + 13},${p[1] - 8} ${p[0] + 9},${p[1] - 24} ${p[0] + 1},${p[1] - 11}" fill="#292524"/><circle cx="${p[0]}" cy="${p[1]}" r="15" fill="#57534e" ${st()}/><circle cx="${p[0] - 5}" cy="${p[1] - 3}" r="2.5" fill="#ef4444"/><circle cx="${p[0] + 5}" cy="${p[1] - 3}" r="2.5" fill="#ef4444"/><path d="M${p[0] - 7} ${p[1] + 6} l3 5 l3 -5 l2 5 l3 -5 l3 5" stroke="#fff" stroke-width="1.5" fill="none"/>`).join('')}<path d="M40 72 Q60 84 80 72" stroke="#facc15" stroke-width="4" fill="none"/>`,
        c96: `<path d="M44 16 H76 V54 H100 V30 H112 V68 H76 V104 H44 V80 H20 V42 H32 V66 H44 Z" fill="#22c55e" stroke="#052e16" stroke-width="2.8"/><path d="M52 16 L46 2 M60 16 V0 M68 16 L74 2" stroke="#052e16" stroke-width="3.5" stroke-linecap="round"/><circle cx="52" cy="34" r="4" fill="${INK}"/><circle cx="68" cy="34" r="4" fill="${INK}"/><ellipse cx="60" cy="48" rx="5" ry="7" fill="${INK}"/><path d="M14 20 l10 6 M16 90 l10 -6 M104 82 l-12 -4 M96 12 l-8 10" stroke="#fef9c3" stroke-width="2.5"/>`,
        c97: `<path d="M12 30 Q36 6 60 26 Q84 6 108 30 Q92 26 84 40 H36 Q28 26 12 30 Z" fill="#e0e7ff" stroke="#312e81" stroke-width="2.2"/><path d="M30 96 L40 48 H80 L90 96 Z" fill="#4338ca" ${st(2.4)}/><path d="M40 52 L18 40 M80 52 L102 40" stroke="#4338ca" stroke-width="10" stroke-linecap="round"/><circle cx="60" cy="52" r="13" fill="#6366f1" ${st()}/><circle cx="55" cy="50" r="2.4" fill="#fde047"/><circle cx="65" cy="50" r="2.4" fill="#fde047"/><path d="M42 74 q18 -12 36 0 q-18 14 -30 2" stroke="#fff" stroke-width="2.5" fill="none"/>`,
        c98: `<path d="M24 34 Q6 22 16 8 Q20 22 34 24 M58 34 Q76 22 66 8 Q62 22 48 24" stroke="#fef3c7" stroke-width="4.5" fill="none" stroke-linecap="round"/><rect x="18" y="46" width="46" height="46" rx="12" fill="#92400e" ${st(2.4)}/><circle cx="41" cy="38" r="16" fill="#b45309" ${st(2.2)}/><circle cx="35" cy="36" r="2.6" fill="${INK}"/><circle cx="47" cy="36" r="2.6" fill="${INK}"/><circle cx="41" cy="48" r="5" fill="none" stroke="#facc15" stroke-width="2"/><rect x="70" y="70" width="30" height="26" rx="8" fill="#1d4ed8" ${st(2.2)}/><circle cx="85" cy="62" r="12" fill="#60a5fa" ${st(2)}/><path d="M76 54 L70 44 L80 50 M94 54 L100 44 L90 50" stroke="#fef3c7" stroke-width="3" fill="none"/><circle cx="81" cy="61" r="2" fill="${INK}"/><circle cx="89" cy="61" r="2" fill="${INK}"/>`
    };

    // Détails ajoutés à des créatures d'origine un peu sobres.
    const EXTRA = {
        c25: `<path d="M58 40 L62 48 L66 40 L70 46" stroke="#fff" stroke-width="2" fill="none"/><path d="M46 88 L38 100 M72 88 L80 100" stroke="#7f1d1d" stroke-width="6" stroke-linecap="round"/>`,
        c32: `<path d="M34 86 Q14 82 12 64" stroke="#c2410c" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M48 86 V100 M68 86 V100" stroke="#7c2d12" stroke-width="7" stroke-linecap="round"/>`,
        c35: `<path d="M56 84 Q50 100 66 100 L72 94" stroke="#4338ca" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M54 34 L46 20 L60 30 L74 20 L66 34" fill="#312e81"/>`,
        c38: `<path d="M50 52 H70" stroke="#451a03" stroke-width="3"/><circle cx="40" cy="74" r="5" fill="#fde047"/><circle cx="60" cy="78" r="5" fill="#38bdf8"/><circle cx="80" cy="74" r="5" fill="#fde047"/><path d="M60 28 V12" stroke="#451a03" stroke-width="2.5"/><circle cx="60" cy="10" r="4" fill="#ef4444"/>`,
        c40: `<path d="M94 92 V22" stroke="#d6d3d1" stroke-width="3.5"/><path d="M94 24 Q112 20 108 40 Q104 30 94 32" fill="#e2e8f0"/><path d="M50 20 L54 8 L60 18 L66 8 L70 20" fill="none" stroke="#facc15" stroke-width="2.5"/>`
    };

    let seq = 0;
    const legacyArt = getUniqueCardSVG;
    getUniqueCardSVG = function (card) {
        const gid = `g_${card.id}_${++seq}`;
        if (ART[card.id]) {
            return `<svg viewBox="0 0 120 120" class="w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                <defs><radialGradient id="${gid}" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="${card.bg1}"/><stop offset="100%" stop-color="${card.bg2}"/></radialGradient></defs>
                <rect width="120" height="120" fill="url(#${gid})"/>
                <rect x="5" y="5" width="110" height="110" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.2"/>
                <g transform="translate(6, 9) scale(0.96)">${ART[card.id]}</g>
            </svg>`;
        }
        let svg = legacyArt(card).split(`g_${card.id}`).join(gid);
        if (EXTRA[card.id]) svg = svg.replace('</g>', EXTRA[card.id] + '</g>');
        return svg;
    };
})();
