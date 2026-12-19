// Run on a native post-match interview or press conference in a disposable career.
// --answer submits real keyboard responses and leaves the final action available.
const assert = require('node:assert/strict');
const {default: AxeBuilder} = require('@axe-core/playwright');
const originalClient = require('./original-client.cjs');

function journalistNames(tree) {
  const lines = tree.split(/\r?\n/);
  const list = lines.findIndex(line => /WrappedObjectList name="Journalists" visible=True/.test(line));
  const names = [];
  assert.ok(list >= 0, 'Native journalist roster');
  const depth = Number(lines[list].trim().match(/^\[(\d+)\]/)[1]);
  for (const line of lines.slice(list + 1)) {
    const level = line.trim().match(/^\[(\d+)\]/);
    if (level && Number(level[1]) <= depth) break;
    const name = line.match(/SIText name="Name" visible=True text=".*?<style="[^"]+">([^<]+)</);
    if (name) names.push(name[1]);
  }
  assert.ok(names.length, 'Native attendees have names');
  return names;
}

function nativeQuestionCount(tree) {
  const lines = tree.split(/\r?\n/);
  const active = lines.findIndex(line => /VisualElement name="PressConferenceInProgress" visible=True$/.test(line));
  if (active < 0 || !lines[active + 1]?.includes('SIRadialGauge name="ProgressIndicator"')) return;
  return lines[active + 2]?.match(/SIText name="FinishedText" visible=True text="([^"]+)"$/)?.[1];
}

async function run() {
  const client = await originalClient();
  const {page, activate, poll, settled, fetchText} = client;
  const answers = page.locator('[data-fm-conversation-answer]');
  const question = page.locator('[data-fm-conversation-question]').last();
  const start = page.getByRole('button', {name: /^Iniciar Conferência de Imprensa$/i});
  const finish = page.getByRole('button', {name: /^Finalizar Conferência de Imprensa$/i});
  const submit = process.argv.includes('--answer');
  const observations = [];
  let previousProgress;

  async function checkOrder(lifecycle) {
    const tree = await fetchText('/gui');
    assert.match(tree.split('\n')[0], /Panel name="(?:PressConferenceCard|PostMatchTunnelInterviewPanel)"/);
    const progress = nativeQuestionCount(tree);
    if (tree.startsWith('[0] Panel name="PressConferenceCard"') && !lifecycle) {
      assert.ok(progress, 'The active question has a native localized count');
      assert.notEqual(progress, previousProgress, 'The native question count advances');
      const count = page.locator('#fmroot').getByText(progress, {exact: true});
      assert.equal(await count.count(), 1, 'The Companion exposes the native question count once');
      assert.equal(await count.evaluate(element => element.closest('p')?.textContent.trim()), progress,
        'The count is readable as its own paragraph');
    }
    if (previousProgress) {
      assert.equal(await page.locator('#fmroot').getByText(previousProgress, {exact: true}).count(), 0,
        'The previous question count is gone');
    }
    previousProgress = progress;
    const names = journalistNames(tree);
    const result = await page.evaluate(({names, lifecycle}) => {
      const root = document.getElementById('fmroot');
      const turns = root.querySelectorAll('[data-fm-conversation-question]');
      const question = turns[turns.length - 1];
      const actions = lifecycle
        ? [...root.querySelectorAll('button')].filter(b => /^(Iniciar|Finalizar) Conferência de Imprensa$/i.test(b.textContent.trim()))
        : [...root.querySelectorAll('[data-fm-conversation-answer]')];
      const paragraphs = [...root.querySelectorAll('p')];
      const people = names.map(name => paragraphs.findLast(p => p.textContent.trim() === name));
      const before = (a, b) => Boolean(a && b && a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      const boundary = lifecycle ? question : actions.at(-1);
      return {
        question: question?.textContent.trim(),
        answers: actions.map(button => button.textContent.trim()),
        beforeAudience: people.every(person => before(boundary, person)),
        actionOrder: actions.every(button => lifecycle ? before(button, question) : before(question, button)),
      };
    }, {names, lifecycle});
    assert.ok(result.question && result.answers.length, 'Real question and actions are visible');
    assert.ok(result.beforeAudience, 'Every native journalist follows the dialogue and answers');
    assert.ok(result.actionOrder, 'Start/finish precedes the dialogue and the replies follow their question');
    observations.push({attendees: names.length, progress, ...result});
    return result;
  }

  try {
    const press = (await fetchText('/gui')).startsWith('[0] Panel name="PressConferenceCard"');
    if (await start.count()) {
      const opening = await checkOrder(true);
      if (submit) {
        await activate(start);
        await poll(async () => (await question.count()) > 0
          && (await question.innerText()).trim() !== opening.question, 'native first question');
        await poll(() => question.evaluate(e => document.activeElement === e), 'focused first question');
      }
    }
    for (let turn = 0; turn < 10 && (submit || turn === 0); turn++) {
      if (await start.count()) break;
      const finished = await finish.count() > 0;
      const previous = await checkOrder(finished);
      if (!submit || finished) break;
      await activate(answers.first());
      await poll(async () => (await question.count()) > 0
        && (await question.innerText()).trim() !== previous.question, 'native next question');
      await settled();
      if (press) await poll(() => question.evaluate(e => document.activeElement === e), 'focused next question');
      else {
        await checkOrder(false);
        break;
      }
    }

    assert.ok(observations.length > 0);
    if (press && submit) assert.equal(await finish.count(), 1, 'Native press conference concluded');
    const scan = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(scan.violations.map(v => v.id), []);
    assert.deepEqual(client.errors, []);
    assert.deepEqual(client.requestFailures, []);
    console.log(JSON.stringify(observations, null, 2));
  } finally {
    await client.browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
