// "Show completed" toggle QA: node qa/done-shots.js /tmp/done-shots
// Calendar (every view), project Dashboard/Board/List, Home Me; off then on; en and ko; 1440/1024/390.
const { chromium } = require('playwright');
const serve = require('./serve.js');
const OUT = process.argv[2] || '/tmp/done-shots';
(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const errs = []; const log = (...a) => console.log(...a);
  for (const lang of ['ko', 'en']) for (const w of [1440, 1024, 390]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 } });
    await serve(ctx);
    const pg = await ctx.newPage();
    const tag = `${lang}-${w}`;
    pg.on('pageerror', (e) => errs.push(tag + ' ' + e.message));
    await pg.addInitScript((lang) => { if (!localStorage.getItem('x_init')) { localStorage.setItem('x_init', '1'); localStorage.setItem('hhos._tour.jack', JSON.stringify({ closed: true, at: '2099' })); localStorage.setItem('hhos._demorole', 'admin'); localStorage.setItem('hhos._lang', lang); } }, lang);
    await pg.goto('http://app.local/#home/me'); await pg.waitForTimeout(900);
    // Finish two of my tasks today so every view has something completed to show.
    await pg.evaluate(() => { const me = HHOS.store.list('tasks').filter((t) => t.status !== 'done' && t.assignee === 'jack' && t.due).slice(0, 2); me.forEach((t) => HHOS.store.put('tasks', { id: t.id, status: 'done', doneAt: new Date().toISOString() })); window.__done = me.map((t) => t.id); });
    const shot = async (name) => { if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) errs.push('overflow ' + tag + ' ' + name); await pg.screenshot({ path: `${OUT}/${tag}-${name}.png`, fullPage: name.startsWith('home') || name.startsWith('prj') }); };
    const count = () => pg.evaluate(() => document.querySelectorAll('.trow.done, .cal-it.done, .cal-blk.done').length);
    await pg.goto('http://app.local/#home/me'); await pg.waitForTimeout(500);
    log(tag, 'home off', await count()); await shot('home-off');
    await pg.click('[data-done-tg=home]'); await pg.waitForTimeout(300);
    log(tag, 'home on', await count()); await shot('home-on');
    // project with the finished tasks
    const pid = await pg.evaluate(() => (HHOS.store.get('tasks', window.__done[0]) || {}).projectId || HHOS.store.list('projects')[0].id);
    await pg.goto('http://app.local/#projects/' + pid); await pg.waitForTimeout(500);
    log(tag, 'prj off', await count()); await shot('prj-dash-off');
    await pg.click('[data-done-tg=project]'); await pg.waitForTimeout(300);
    log(tag, 'prj on', await count()); await shot('prj-dash-on');
    for (const t of ['board', 'list']) { await pg.click(`[data-tab=${t}]`); await pg.waitForTimeout(300); await shot('prj-' + t); }
    await pg.goto('http://app.local/#calendar'); await pg.waitForTimeout(500);
    for (const v of ['month', 'week', 'day', 'list']) {
      await pg.click(`[data-view=${v}]`); await pg.waitForTimeout(300);
      const on = await pg.getAttribute('[data-f=done]', 'aria-pressed');
      if (on === 'true') { await pg.click('[data-f=done]'); await pg.waitForTimeout(200); }
      log(tag, 'cal', v, 'off', await count()); await shot('cal-' + v + '-off');
      await pg.click('[data-f=done]'); await pg.waitForTimeout(300);
      log(tag, 'cal', v, 'on', await count()); await shot('cal-' + v + '-on');
    }
    // the choice survives a reload
    await pg.reload(); await pg.waitForTimeout(700);
    log(tag, 'cal after reload pressed', await pg.getAttribute('[data-f=done]', 'aria-pressed'));
    if (lang === 'ko') log(tag, 'missing', JSON.stringify(await pg.evaluate(() => HHOS_I18N.missing())));
    await ctx.close();
  }
  await b.close();
  log('ERRORS', errs.length ? errs.join('\n') : 'none');
})();
