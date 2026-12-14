// Start in a disposable copy of the 17 August 2026 Arsenal meeting checkpoint.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {default: AxeBuilder} = require('@axe-core/playwright');

(async () => {
  const c = await require('./original-client.cjs')();
  const {page, poll, settled, activate, fetchText} = c;
  const output = path.resolve(__dirname, '../../artifacts/single-player-meeting');
  fs.mkdirSync(output, {recursive: true});
  const checks = [];
  const button = name => page.getByRole('button', {name, exact: true});
  const menu = name => page.getByRole('menuitem', {name, exact: true});
  const question = page.locator('[data-fm-conversation-question]').last();
  const answers = page.locator('button[data-fm-conversation-answer]');
  const player = button('David Raya');
  const finish = button('Terminar conversa');

  async function capture(label) {
    fs.writeFileSync(path.join(output, `${label}.aria.txt`), await page.locator('#fmroot').ariaSnapshot());
    const tree = await fetchText('/gui');
    fs.writeFileSync(path.join(output, `${label}.tree.txt`), tree);
    const audit = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    assert.deepEqual(audit.violations.map(v => v.id), [], label);
    checks.push(label);
    return tree;
  }

  async function openChat(folder, action) {
    await activate(button('Acções'));
    await menu('Interacção').press('ArrowRight');
    await menu(folder).press('ArrowRight');
    await menu(action).press('Enter');
    await poll(async () => await page.title() === 'Conversa rápida' && await question.count(), 'native dialogue');
  }

  async function orderedActions(actions, count) {
    await poll(async () => await actions.count() === count && await player.count() === 2, 'actual actions and player branches');
    await settled();
    const questionId = await question.getAttribute('id');
    const [speakerId, participantId] = await player.evaluateAll(controls => controls.map(control => control.id));
    const actionIds = await actions.evaluateAll(controls => controls.map(control => control.id));
    const ordered = [speakerId, questionId, ...actionIds, participantId];
    assert.ok(ordered.every(Boolean));
    assert.ok(await page.evaluate(ids => ids.every((id, index) => index === 0 || Boolean(
      document.getElementById(ids[index - 1]).compareDocumentPosition(document.getElementById(id))
        & Node.DOCUMENT_POSITION_FOLLOWING)), ordered), 'Expected speaker, dialogue, actions, and participant details in reading order');
  }

  async function answer(control) {
    const line = await question.textContent();
    await activate(control);
    await poll(async () => await question.textContent() !== line && await question.evaluate(
      element => document.activeElement === element), 'native next line receives keyboard focus');
  }

  async function conclude(label) {
    await orderedActions(finish, 1);
    const tree = await capture(label);
    assert.match(tree, /SIVisible name="ExitButtonsVisible" visible=True\s+\[\d+\] StreamedObjectList name="NewsResponseOptionalButtons" visible=True/);
    assert.equal(await question.evaluate(element => element === document.activeElement), true);
    await page.keyboard.press('Tab');
    assert.equal(await finish.evaluate(element => element === document.activeElement), true);
    await page.keyboard.press('Enter');
    await poll(async () => (await fetchText('/gui')).startsWith('[0] Panel name="PlayerReport"'), 'actual return to player report');
    await playerReport();
  }

  async function playerReport() {
    await page.getByRole('heading', {name: 'David Raya', exact: true}).waitFor();
  }

  try {
    await page.keyboard.press('Alt+2');
    await poll(async () => (await fetchText('/gui')).startsWith('[0] Panel name="TeamSquadReport"'), 'actual Arsenal squad');
    await activate(player.first());
    await playerReport();

    await openChat('Elogiar', 'Elogiar conduta');
    await orderedActions(answers, 3);
    await capture('praise-opening');
    await answer(answers.first());
    await conclude('praise-conclusion');

    await openChat('Avisar', 'Criticar conduta');
    await orderedActions(answers, 3);
    await capture('warning-opening');
    await answer(answers.first());
    await orderedActions(answers, 4);
    await capture('warning-follow-up');
    await answer(answers.filter({hasText: /^Peço desculpa se fui injusto/}));
    await conclude('warning-conclusion');
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
    console.log(JSON.stringify({passed: checks, health: JSON.parse(await fetchText('/health'))}, null, 2));
  } catch (error) {
    fs.writeFileSync(path.join(output, 'failed.aria.txt'), await page.locator('#fmroot').ariaSnapshot());
    fs.writeFileSync(path.join(output, 'failed.tree.txt'), await fetchText('/gui'));
    throw error;
  } finally { await c.browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
