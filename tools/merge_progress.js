// Merge two progress records exactly as the app does, and print the result.
//   node tools/merge_progress.js first.json second.json > merged.json
// Per lesson the further-along side wins; answers, XP, review bank, sessions and lore cards
// are combined. Preferences come from the first file. Used to bring the record kept inside
// Claude and the record kept in the private GitHub repo back in step.
const fs = require('fs'), path = require('path');
global.window = { addEventListener() {} };
global.navigator = { language: 'en' };
global.localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };
global.SPRITES = { grid: {} };
require(path.join(__dirname, '..', 'js', 'core.js'));
require(path.join(__dirname, '..', 'js', 'store.js'));
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
if (!a || !b) { console.error('usage: node tools/merge_progress.js first.json second.json'); process.exit(1); }
process.stdout.write(JSON.stringify(window.E.store.merge(a, b), null, 1) + '\n');
