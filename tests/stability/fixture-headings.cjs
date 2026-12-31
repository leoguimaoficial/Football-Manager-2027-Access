const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {chromium} = require('../companion/node_modules/playwright');
const {default: AxeBuilder} = require('../companion/node_modules/@axe-core/playwright');

const root = path.resolve(__dirname, '../..');
const read = name => fs.readFileSync(path.join(root, 'FM27Access.Plugin/Server', name), 'utf8');
const cases = JSON.parse(execFileSync('pwsh', ['-NoProfile', '-File', path.join(__dirname, 'fixture-headings.ps1')],
  {cwd:root, encoding:'utf8', timeout:30000}));
const body = item => '<main><h1>Calendar</h1><div role="tablist" aria-label="Calendar">' +
  '<button role="tab" aria-selected="true" id="matches">Matches</button></div>' + item.html + '</main>';

async function run() {
  const browser = await chromium.launch({headless:true});
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><html lang="en"><title>Calendar</title><div id="fmroot">' +
      body(cases[0]) + '</div></html>');
    await page.evaluate(() => {
      window.FMTOKEN = 'calendar';
      window.FM_CAPABILITIES = {matchAudio:false};
      window.EventSource = class extends EventTarget {};
      window.requests = [];
      window.fetch = url => new Promise(resolve => requests.push({url, reply: text =>
        resolve({ok:true, headers:new Headers({'X-FM-Token':'calendar'}), text:async () => text})}));
    });
    await page.addScriptTag({content:read('idiomorph.min.js')});
    await page.addScriptTag({content:read('app.js')});
    const show = item => page.evaluate(({markup,lang}) => {
      document.documentElement.lang = lang;
      document.getElementById('fmroot').innerHTML = markup;
    }, {markup:body(item),lang:item.lang});
    for (const item of cases) {
      await show(item);
      const played = item.lang === 'pt' ? 'Jogos disputados' : 'Played fixtures';
      const upcoming = item.lang === 'pt' ? 'Próximos jogos' : 'Upcoming fixtures';
      const start = item.page * 50;
      const total = Math.min(50, item.past + item.future - start);
      const unknown = item.lang === 'pt' ? 'Jogos com estado por confirmar' : 'Fixtures with unconfirmed status';
      const past = Math.max(0, Math.min(total, item.past - start));
      const future = total - past;
      const unresolved = item.pending >= 0;
      const counts = new Map([[played, past - Number(unresolved && item.pending < item.past)],
        [upcoming, future - Number(unresolved && item.pending >= item.past)], [unknown, Number(unresolved)]]);
      const expected = item.pending === -2 ? [] : [...counts.keys()].filter(key => counts.get(key));
      const headings = page.getByRole('heading', {level:3});
      assert.deepEqual(await headings.allTextContents(), expected, item.name);
      assert.equal(await page.locator('tbody tr').count(), total, item.name);
      const rows = await page.locator('tbody tr').evaluateAll(rows => rows.map(row => row.cells[2].textContent));
      const expectedRows = Array.from({length:total}, (_,i) => 'Opponent ' + (start + i + 1));
      if (unresolved) expectedRows.push(expectedRows.splice(item.pending - start, 1)[0]);
      assert.deepEqual(rows, expectedRows);
      for (const title of [played, upcoming, unknown]) {
        assert.equal(item.text.includes(title + ':'), expected.includes(title), item.name);
        const table = page.getByRole('table', {name:title, exact:true});
        assert.equal(await table.count(), expected.includes(title) ? 1 : 0);
        if (expected.includes(title)) {
          assert.equal(await table.locator('tbody tr').count(), counts.get(title));
          assert.equal(await table.locator('tbody').first().getAttribute('aria-label'), 'August');
          if (title === unknown) assert.equal(await table.locator('tbody tr td').nth(2).textContent(), 'Opponent ' + (item.pending + 1));
        }
      }
      if (expected.includes(upcoming)) {
        const time = await page.getByRole('table', {name:upcoming}).locator('tbody tr').first().locator('td').nth(1).textContent();
        assert.equal(time, item.time);
      }
      await page.getByRole('tab', {name:'Matches'}).click();
      await page.keyboard.press('h');
      assert.deepEqual(await page.evaluate(() => requests.map(r => r.url)), []);
      assert.deepEqual(await headings.allTextContents(), expected);
      if (['mixed','unknown-time','page-one','page-two','pending','pending-upcoming'].includes(item.name)) {
        const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
        assert.deepEqual(audit.violations.map(v => v.id), [], item.name);
      }
      console.log(JSON.stringify({case:item.name, past, future, headings:expected, time:item.time, plainHCommands:0}));
    }
    const first = cases.find(c => c.name === 'page-one');
    const second = cases.find(c => c.name === 'page-two');
    await show(first);
    const reply = async (i, text) => {
      await page.waitForFunction(i => requests.length > i, i, {timeout:2000});
      await page.evaluate(({i,text}) => requests[i].reply(text), {i,text});
    };
    await page.getByRole('button', {name:'Next page'}).first().press('Enter');
    await reply(0, 'Page 2 of 2');
    await reply(1, '');
    await reply(2, body(second));
    await page.getByRole('heading', {name:'Upcoming fixtures'}).waitFor({timeout:2000});
    assert.equal(await page.locator('tbody tr').count(), 3);
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Previous page');
    assert.deepEqual(await page.evaluate(() => requests.map(r => r.url.split('?')[0])), ['/activate','/speak','/body']);
    // The fixture number is the stable record key in this model. Filtering
    // out the played fixtures changes ordinals, not the remaining identities.
    const schedule = (item, selected) => body(item).replace(/<tr><td>Day (\d+)<\/td>/g, (text, ordinal) => {
      const key = Number(ordinal) + (item.name === 'upcoming-only' ? 7 : 0);
      return '<tr><td><input type="radio" name="schedule" id="fixture' + key +
        '" aria-label="Fixture ' + key + '" ' + (key === selected ? 'checked' : '') + '>Day ' + ordinal + '</td>';
    });
    const mixed = cases.find(item => item.name === 'unknown-time');
    const scheduleId = 'calendar-pager-table';
    const scenarios = [
      ['played-only', 8, 1, scheduleId], ['empty', 8, 0, scheduleId],
      ['upcoming-only', 1, 8, scheduleId], ['page-two', 1, 51, scheduleId],
      ['upcoming-only', 8, 8, 'fixture8'], ['pending', 1, 1, 'fixture1'],
      ['played-only', 8, 1, 'matches'], ['played-only', 8, 1, ''],
    ];
    for (const [name, initial, selected, focused] of scenarios) {
      const index = await page.evaluate(() => requests.length);
      await page.evaluate(markup => { document.getElementById('fmroot').innerHTML = markup; }, schedule(mixed, initial));
      await page.locator('#fixture' + initial).focus();
      await page.evaluate(() => FM.core.refresh());
      if (focused === 'matches') await page.locator('#matches').focus();
      let markup = schedule(cases.find(item => item.name === name), selected);
      if (!focused) markup = markup.replaceAll('data-fm-schedule=', 'data-other-schedule=');
      await reply(index, markup);
      await page.waitForFunction(() => !FM.core.refreshing, null, {timeout:2000});
      assert.equal(await page.evaluate(() => document.activeElement.id), focused, name);
      assert.deepEqual(await page.locator('input:checked').evaluateAll(inputs => inputs.map(input => input.id)),
        selected ? ['fixture' + selected] : []);
      if (focused === scheduleId) {
        assert.equal(await page.locator('#' + scheduleId).getAttribute('tabindex'), '-1');
        assert.equal(await page.locator('#' + scheduleId).getAttribute('data-fm-schedule'), scheduleId);
      }
      assert.equal(await page.evaluate(() => requests.length), index + 1);
    }
    console.log('Eight schedule transitions retained the selected record, current table or explicit user focus.');
    assert.deepEqual(errors, []);
    console.log('Page turn: 50 completed fixtures to three upcoming fixtures with no kick-off time, one activation.');
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
