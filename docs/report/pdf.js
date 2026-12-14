const { chromium } = require('../../demo/node_modules/playwright');
const launchOpts = require('../../demo/browser.js');
const path = require('path');
(async () => {
  const b = await chromium.launch(launchOpts());
  const p = await b.newPage();
  await p.goto('file:///' + path.resolve(__dirname, 'FIXPROOF_Group_Documentation.html').replace(/\\/g, '/'), { waitUntil: 'load' });
  await p.pdf({
    path: path.resolve(__dirname, 'FIXPROOF_Group_Documentation.pdf'), format: 'A4', printBackground: true,
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:8px;width:100%;padding:0 14mm;display:flex;justify-content:space-between;font-family:Arial"><span>FIXPROOF Bengaluru · Group Project Documentation · S-003</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>',
    margin: { top: '16mm', bottom: '18mm', left: '14mm', right: '14mm' },
  });
  await b.close();
})();
