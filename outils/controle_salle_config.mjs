/* Trias Balambiana: game-specific part of controle_salle.mjs. */
export default {
  url: '/',
  storage: { 'salle_guide_trias-balambiana': JSON.stringify({ recit: 1, exploration: 1, duel: 1, versus: 1 }) },
  ready: (page) => page.waitForFunction(() => typeof Salle !== 'undefined' && /^v\d/.test(document.getElementById('app-version').textContent) && document.getElementById('view-title') && !document.getElementById('view-title').classList.contains('hidden'), null, { timeout: 8000 }).then(() => true).catch(() => false),
  // Identifier of the element the pad cursor stands on.
  focusId: () => { const el = document.querySelector('.pad-focus'); return el ? (el.id || el.textContent.trim().slice(0, 20)) : ''; },
  target: 'btn-start-new',
  targetEffectLabel: 'la partie commence (vue Exploration)',
  targetEffect: () => !document.getElementById('view-explore').classList.contains('hidden'),
  states: [
    {
      name: 'titre',
      pauseSelectors: ['#btn-title-pause'],
      enter: async () => {}
    },
    {
      name: 'titre (téléphone 390x844)',
      viewport: { width: 390, height: 844 },
      pauseSelectors: ['#btn-title-pause'],
      enter: async () => {}
    },
    {
      name: 'exploration',
      pauseSelectors: ['#btn-header-pause'],
      enter: async (page) => { await page.evaluate(() => document.getElementById('btn-start-new').click()); await page.waitForTimeout(500); },
      extra: async (page, t) => {
        t.check('manette branchée : le bouton Pause indique Start', await page.evaluate(() => /Start/.test(document.getElementById('btn-header-pause').innerText)));
        // Start must also work over a window (the rules), which used to swallow it.
        await page.evaluate(() => document.getElementById('btn-open-rules').click());
        await page.waitForTimeout(400);
        await t.plug(page, true, true);
        await t.press(page, 0, t.START);
        await page.waitForTimeout(400);
        t.check('exploration, fenêtre des règles ouverte : Start ouvre quand même le menu Pause', await t.salleOpen(page));
        await t.press(page, 0, t.START);
        await page.waitForTimeout(300);
      }
    }
  ]
};
