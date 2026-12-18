const fs = require('fs');
const css = fs.readFileSync('styles.css', 'utf8');
const lines = css.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('saas-account-dropdown')) {
    console.log(`${idx+1}: ${l}`);
  }
});
