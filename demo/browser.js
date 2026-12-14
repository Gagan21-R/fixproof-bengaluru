// Picks a browser for Playwright: CHROMIUM_PATH env, else installed Microsoft Edge, else Playwright's bundled Chromium.
const fs = require('fs');
module.exports = function launchOpts() {
  if (process.env.CHROMIUM_PATH) return { executablePath: process.env.CHROMIUM_PATH };
  const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
  return edge ? { channel: 'msedge' } : {};
};
