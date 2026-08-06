import { readFile } from 'node:fs/promises';
import { JSDOM, VirtualConsole } from 'jsdom';

const html = await readFile(new URL('./cat feeder.html', import.meta.url), 'utf8');
const modulePattern = /<script type="module">([\s\S]*?)<\/script>/;
const moduleMatch = html.match(modulePattern);
const scriptCloseCount = (html.match(/<\/script>/g) || []).length;
const moduleEnd = html.indexOf('</script>');
const styleStart = html.indexOf('<style>', moduleEnd);

if (!moduleMatch) throw new Error('Inline application bundle is missing');
if (scriptCloseCount !== 1) throw new Error(`Expected one closing script tag, found ${scriptCloseCount}`);
if (styleStart === -1 || html.slice(moduleEnd + 9, styleStart).trim()) {
  throw new Error('Unexpected text exists between the application bundle and stylesheet');
}

const errors = [];
const virtualConsole = new VirtualConsole();
virtualConsole.on('jsdomError', (error) => errors.push(error));

const dom = new JSDOM(html.replace(modulePattern, ''), {
  runScripts: 'outside-only',
  url: new URL('./cat feeder.html', import.meta.url).href,
  pretendToBeVisual: true,
  virtualConsole,
});

dom.window.addEventListener('error', (event) => {
  errors.push(event.error || new Error(event.message));
});
dom.window.HTMLElement.prototype.scrollIntoView = () => {};

const pause = () => new Promise((resolve) => dom.window.setTimeout(resolve, 25));
const root = dom.window.document.getElementById('root');

const expectText = (text) => {
  if (!root.textContent.includes(text)) {
    throw new Error(`Expected screen text: ${text}\nActual screen: ${root.textContent.replace(/\s+/g, ' ').trim()}`);
  }
};

const press = async (label) => {
  const button = [...dom.window.document.querySelectorAll('button')]
    .find((item) => item.textContent.trim() === label);
  if (!button) throw new Error(`Physical button not found: ${label}`);
  button.click();
  await pause();
};

dom.window.eval(moduleMatch[1]);
await pause();

expectText('NEXT MEAL');
await press('UP');
expectText('CARE');
await press('OPEN');
expectText('NEXT MEAL');
await press('DOWN');
expectText('STATUS');
expectText('TODAY');
expectText('HISTORY');
await press('SETUP');
expectText('FOOD');
expectText('DRAWER');
await press('OPEN');
expectText('INFO');
await press('OPEN');
expectText('NEXT MEAL');
await press('SETUP');
expectText('SETTINGS');
await press('DOWN');
await press('DOWN');
await press('DOWN');
await press('SETUP');
expectText('DRAWER SPEED');
expectText('CALIBRATION');
expectText('NETWORK');

if (errors.length) throw errors[0];

console.log('Smoke test passed: render and physical-button navigation are working.');
dom.window.close();
