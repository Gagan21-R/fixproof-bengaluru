const { chromium } = require('../../demo/node_modules/playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(require('../../demo/browser.js')());
  const p = await b.newPage({ viewport: { width: 800, height: 1130 } });
  await p.goto('file:///' + path.resolve(__dirname, 'FIXPROOF_Group_Documentation.html').replace(/\\/g, '/'));
  await p.emulateMedia({ media: 'print' });
  const out = 'C:/Users/GAGANR~1/AppData/Local/Temp/claude/s/953664794957/scratchpad/pages/';
  for (const [n, sel] of [['a', 'h2:nth-of-type(2)'], ['b', '.arch'], ['c', '.er'], ['d', 'h2:nth-of-type(10)']]) {
    await p.locator(sel).first().scrollIntoViewIfNeeded();
    await p.screenshot({ path: out + n + '.png' });
  }
  console.log(await p.evaluate(() => document.body.scrollHeight));
  await b.close();
})();
