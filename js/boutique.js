/**
 * Mercatus : paquets scellés, cartes à l'unité (niveaux I à IX) et vente des doublons.
 */
let shopTab = 'packs';
let shopLvl = 1;

const keptCopies = id => Math.max(1, save.activeDeck.filter(x => x === id).length);
const spareCopies = id => Math.max(0, (save.collection[id] || 0) - keptCopies(id));
const spareList = () => CARDS_DB.filter(c => spareCopies(c.id) > 0);

function renderShopView() {
    if (!save) save = loadGameSave() || createInitialSave();
    const dups = spareList();
    document.getElementById('shop-denarii-val').textContent = save.denarii;
    document.getElementById('shop-tab-dup-count').textContent = dups.reduce((n, c) => n + spareCopies(c.id), 0);

    document.querySelectorAll('.shop-tab-btn').forEach(btn => {
        const active = btn.dataset.shoptab === shopTab;
        btn.className = 'shop-tab-btn px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ' +
            (active ? 'btn-royal' : 'bg-white border border-stone-300 text-stone-700');
    });
    ['packs', 'singles', 'duplicates'].forEach(t => document.getElementById(`shop-pane-${t}`).classList.toggle('hidden', t !== shopTab));

    document.getElementById('shop-packs-container').innerHTML = PACKS.map(p => {
        const pool = CARDS_DB.filter(p.pool);
        const missing = pool.filter(c => !save.collection[c.id]).length;
        return `<div class="marble-card-box rounded-2xl p-4 flex flex-col items-center text-center">
            <div class="text-4xl mb-1">${p.icon}</div>
            <h3 class="font-roman font-black text-sm text-[#1E3A5F]">${p.name}</h3>
            <p class="text-[11px] text-stone-600 mb-1">${p.desc}</p>
            <p class="text-[10px] font-bold text-emerald-800 mb-3">${missing ? `${missing} carte${missing > 1 ? 's' : ''} à découvrir sur ${pool.length}` : 'Série complète'}</p>
            <button type="button" onclick="buyPack('${p.id}')" ${save.denarii < p.price ? 'disabled' : ''} class="btn-gold mt-auto w-full py-2 rounded-xl text-xs font-extrabold disabled:opacity-40 cursor-pointer">Acheter • ${p.price} D</button>
        </div>`;
    }).join('');

    document.getElementById('shop-single-lvl-filters').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(l =>
        `<button type="button" onclick="setShopLvl(${l})" class="px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${shopLvl === l ? 'bg-[#1E3A5F] text-white' : 'bg-white text-stone-700 border border-stone-300'}">Niv.${ROMAN[l]}</button>`).join('');

    document.getElementById('shop-singles-container').innerHTML = CARDS_DB.filter(c => c.lvl === shopLvl).map(c => `
        <div class="flex flex-col gap-1">
            ${buildCardHTML(c)}
            <span class="text-[10px] font-semibold text-center text-stone-600">Possédées : ${save.collection[c.id] || 0}</span>
            <button type="button" onclick="buySingle('${c.id}')" ${save.denarii < SINGLE_PRICE[c.lvl] ? 'disabled' : ''} class="btn-gold w-full py-1.5 rounded-lg text-[11px] font-extrabold disabled:opacity-40 cursor-pointer">${SINGLE_PRICE[c.lvl]} D</button>
        </div>`).join('');

    const gain = dups.reduce((sum, c) => sum + spareCopies(c.id) * SELL_PRICE[c.lvl], 0);
    document.getElementById('shop-all-dups-gain').textContent = gain;
    document.getElementById('shop-btn-sell-all-dups').disabled = gain === 0;
    document.getElementById('shop-duplicates-container').innerHTML = dups.map(c => `
        <div class="flex flex-col gap-1">
            ${buildCardHTML(c)}
            <span class="text-[10px] font-semibold text-center text-stone-600">En surplus : ${spareCopies(c.id)}</span>
            <button type="button" onclick="sellCard('${c.id}')" class="btn-gold w-full py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer">Vendre +${SELL_PRICE[c.lvl]} D</button>
        </div>`).join('') || '<p class="col-span-full text-center text-xs text-stone-500 py-8">Aucun doublon à vendre pour le moment.</p>';
}

function afterTrade() {
    persistGameSave(false);
    renderShopView();
}

function setShopLvl(l) { shopLvl = l; sfx.click(); renderShopView(); }

function buyPack(packId) {
    const pack = PACKS.find(p => p.id === packId);
    if (!pack || save.denarii < pack.price) return;
    const pool = CARDS_DB.filter(pack.pool);
    const got = Array.from({ length: 5 }, () => pool[Math.floor(Math.random() * pool.length)]);
    save.denarii -= pack.price;
    const fresh = got.map(c => { const isNew = !save.collection[c.id]; addCard(c.id); return isNew; });
    sfx.combo();
    document.getElementById('pack-reveal-title').textContent = `${pack.name} : 5 cartes !`;
    document.getElementById('pack-reveal-grid').innerHTML = got.map((c, i) => `
        <div class="anim-flip">${buildCardHTML(c)}
            <div class="text-[10px] font-black mt-1 ${fresh[i] ? 'text-emerald-700' : 'text-stone-500'}">${fresh[i] ? 'NOUVELLE' : 'Doublon'}</div>
        </div>`).join('');
    document.getElementById('pack-reveal-modal').classList.remove('hidden');
    afterTrade();
}

function buySingle(id) {
    const c = CARDS_MAP[id];
    if (!c || c.lvl > 9 || save.denarii < SINGLE_PRICE[c.lvl]) return;
    save.denarii -= SINGLE_PRICE[c.lvl];
    addCard(id);
    sfx.flip();
    showToast(`${c.name} rejoint votre album.`);
    afterTrade();
}

function sellCard(id) {
    if (spareCopies(id) < 1) return;
    save.denarii += SELL_PRICE[CARDS_MAP[id].lvl];
    removeCard(id);
    sfx.click();
    afterTrade();
}

document.getElementById('shop-btn-sell-all-dups').onclick = () => {
    let total = 0;
    spareList().forEach(c => {
        for (let n = spareCopies(c.id); n > 0; n--) { total += SELL_PRICE[c.lvl]; removeCard(c.id); }
    });
    if (!total) return;
    save.denarii += total;
    sfx.crystalSave();
    showToast(`Doublons vendus : +${total} Deniers.`);
    afterTrade();
};
document.querySelectorAll('.shop-tab-btn').forEach(btn => {
    btn.onclick = () => { shopTab = btn.dataset.shoptab; sfx.click(); renderShopView(); };
});
document.getElementById('pack-reveal-close').onclick = () => document.getElementById('pack-reveal-modal').classList.add('hidden');
