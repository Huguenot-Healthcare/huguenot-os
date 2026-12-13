// Docs & files edit/delete QA: node qa/docs-shots.js /tmp/docs-shots
const { chromium } = require('playwright');
const serve = require('./serve.js');
const OUT = process.argv[2] || '/tmp/docs-shots';
(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const errs = []; const log = (...a) => console.log(...a);
  for (const [role, lang] of [['admin', 'en'], ['admin', 'ko'], ['member', 'en'], ['member', 'ko']]) {
    for (const w of [1440, 1024, 390]) {
      const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 } });
      await serve(ctx);
      const pg = await ctx.newPage();
      pg.on('pageerror', (e) => errs.push(role + lang + w + ' ' + e.message));
      await pg.addInitScript(([role, lang]) => { if (!localStorage.getItem('x_init')) { localStorage.setItem('x_init', '1'); localStorage.setItem('hhos._tour.jack', JSON.stringify({ closed: true, at: '2099' })); localStorage.setItem('hhos._demorole', role); localStorage.setItem('hhos._lang', lang); } }, [role, lang]);
      await pg.goto('http://app.local/#docs'); await pg.waitForTimeout(900);
      const tag = `${role}-${lang}-${w}`;
      // add a file and a link
      await pg.click('[data-new=file]'); await pg.waitForTimeout(200);
      await pg.setInputFiles('[name=_file]', { name: '공급계약서.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 test') });
      await pg.click('.overlay [type=submit]'); await pg.waitForTimeout(500);
      await pg.click('[data-new=link]'); await pg.waitForTimeout(200);
      await pg.fill('.overlay [name=title]', 'Price list (Drive)'); await pg.fill('.overlay [name=url]', 'https://drive.google.com/x');
      await pg.click('.overlay [type=submit]'); await pg.waitForTimeout(500);
      const acts = await pg.$$eval('tbody tr', (rs) => rs.map((r) => r.innerText.split('\n')[0] + ':' + !!r.querySelector('[data-edit]')));
      log(tag, 'rows', acts.join(' | '));
      if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) errs.push('overflow list ' + tag);
      await pg.screenshot({ path: `${OUT}/${tag}-list.png`, fullPage: true });
      // edit the file
      const fileRow = await pg.$('tbody tr:has-text("공급계약서") [data-edit]');
      await fileRow.click(); await pg.waitForTimeout(300);
      await pg.screenshot({ path: `${OUT}/${tag}-edit-file.png` });
      await pg.setInputFiles('.overlay [name=_file]', { name: 'contract-v2.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 test two') });
      await pg.selectOption('.overlay [name=folder]', 'contracts');
      await pg.click('.overlay [type=submit]'); await pg.waitForTimeout(600);
      const after = await pg.evaluate(() => HHOS.store.list('docs').filter((d) => d.kind === 'file').map((d) => d.title + '/' + d.fileName + '/' + d.folder));
      log(tag, 'after replace', after.join(','));
      // edit the link
      await (await pg.$('tbody tr:has-text("Price list") [data-edit]')).click(); await pg.waitForTimeout(300);
      await pg.screenshot({ path: `${OUT}/${tag}-edit-link.png` });
      await pg.fill('.overlay [name=title]', 'Price list 2027'); await pg.click('.overlay [type=submit]'); await pg.waitForTimeout(400);
      // delete the link
      await (await pg.$('tbody tr:has-text("Price list 2027") [data-del]')).click(); await pg.waitForTimeout(300);
      await pg.screenshot({ path: `${OUT}/${tag}-delete.png` });
      await pg.click('.overlay [type=submit]'); await pg.waitForTimeout(400);
      log(tag, 'link gone', !(await pg.$('tbody tr:has-text("Price list 2027")')));
      // a page someone else owns
      await pg.click('tbody tr:has-text("Order intake")'); await pg.waitForTimeout(400);
      log(tag, 'page buttons', (await pg.$$eval('.page-head button', (bs) => bs.map((x) => x.innerText.trim()))).join(','));
      await pg.screenshot({ path: `${OUT}/${tag}-page-other.png` });
      if (role === 'admin') {
        await pg.click('#del'); await pg.waitForTimeout(300);
        await pg.screenshot({ path: `${OUT}/${tag}-page-delete.png` });
        await pg.click('.overlay [type=submit]'); await pg.waitForTimeout(500);
        const n = await pg.evaluate(() => HHOS.store.list('notifications').filter((x) => x.to === 'jwsong').map((x) => x.text).slice(-1)[0]);
        log(tag, 'back at list', !!(await pg.$('#dq')), 'notif', n);
      }
      if (lang === 'ko') log(tag, 'missing', JSON.stringify(await pg.evaluate(() => HHOS_I18N.missing())));
      await ctx.close();
    }
  }
  console.log('errors', errs);
  await b.close();
})();
