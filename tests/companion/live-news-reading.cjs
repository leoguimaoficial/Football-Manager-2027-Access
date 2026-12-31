// Run from À Volta do Mundo in the Portuguese Conversation Order QA career.
const assert = require('node:assert/strict');
const { default: AxeBuilder } = require('@axe-core/playwright');
const originalClient = require('./original-client.cjs');

const stories = [
  {
    headline: 'Camara prestes a transferir-se para o Al Ahli?',
    opening: 'As notícias que ligam',
    controls: ['Camara', 'Al Ahli', 'Notícias de transferências'],
  },
  {
    headline: 'SD1: Rivalidade espicaçada no Santiago Bernabéu',
    opening: 'Foi mais uma ronda de jogos',
    controls: ['Real Madrid', 'Barcelona', 'Notícias da Primeira Divisão Espanhola'],
    reaction: 'O Alejandro Iturbe do Elche',
  },
];

function button(page, name) {
  return page.getByRole('button', { name, exact: true });
}

async function readParagraph(page, opening) {
  const paragraphs = page.getByRole('paragraph').filter({ hasText: opening });
  await paragraphs.first().waitFor();
  const matches = await paragraphs.evaluateAll((elements, start) => elements
    .filter(element => element.textContent.startsWith(start))
    .map(element => ({
      text: element.textContent.replace(/\s+/g, ' ').trim(),
      plain: element.tagName === 'P' && element.childNodes.length === 1
        && element.firstChild.nodeType === Node.TEXT_NODE,
    })), opening);
  assert.equal(matches.length, 1, `Expected one paragraph starting with ${opening}`);
  assert.ok(matches[0].plain, `Expected continuous text starting with ${opening}`);
  return matches[0].text;
}

// The Arsenal September 12 fixture has a Libertadores article with a real match
// report. A direct close and a return through the report exercise different
// native history paths. The optional recovery action must only appear for the
// latter when the actual game lands on Portal at the world-news slot.
async function verifyMatchReturn({ page, activate, fetchText, poll, settled }) {
  const article = page.getByRole('button', { name: /^FLA perde direito .*Alt I for more info$/ });
  const recovery = page.locator('#fm-news-return');
  const origin = await article.getAttribute('id');
  const index = () => page.evaluate(() => FM.core.historyIndex);
  const source = await index();
  const audit = async () => {
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    assert.deepEqual(result.violations, []);
  };
  const checkOrigin = async () => {
    await poll(() => page.evaluate(id => document.activeElement.id === id, origin), 'exact news origin');
    assert.equal(await index(), source);
    assert.equal(await recovery.count(), 0);
    await audit();
  };
  await activate(article);
  await activate(button(page, 'Close'));
  await checkOrigin();
  await activate(article);
  const report = button(page, 'Relatório do Jogo');
  const reportId = await report.getAttribute('id');
  await activate(report);
  assert.match(await fetchText('/gui'), /^\[0\] Panel name="PastMatchTeamReport"/);
  await audit();
  await activate(button(page, 'Back'));
  await poll(() => page.evaluate(id => document.activeElement.id === id, reportId), 'exact article return');
  assert.equal(await index(), source + 1);
  await activate(button(page, 'Close'));
  await settled();
  if (await page.title() === 'Portal') {
    const destination = page.locator('#fmnav-tree [data-uid="3720559107"]');
    assert.equal(await index(), source);
    assert.equal(await recovery.count(), 1);
    assert.equal(await recovery.getAttribute('data-uid'), await destination.getAttribute('data-uid'));
    assert.equal(await recovery.innerText(), 'Return to À Volta do Mundo');
    await audit();
    const response = page.waitForResponse(r => new URL(r.url()).pathname === '/navigator/go');
    await recovery.press('Enter');
    assert.match(await (await response).text(), /^Opening /);
  }
  await checkOrigin();
  await activate(article);
  await activate(button(page, 'Close'));
  await checkOrigin();
  console.log('World news, match report and direct close returned to the original article.');
}

async function main() {
  const client = await originalClient();
  const { browser, page, activate, fetchText, errors, requestFailures } = client;
  try {
    const close = button(page, 'Close');
    const nativeView = await fetchText('/gui');
    if (/^\[0\] Panel name="ExternalNewsDynamicCard"/.test(nativeView)) await activate(close);
    await page.getByRole('heading', { name: 'À Volta do Mundo', exact: true }).waitFor();

    if (process.argv.includes('--match-return')) {
      await verifyMatchReturn(client);
      assert.deepEqual(errors, []);
      assert.deepEqual(requestFailures, []);
      return;
    }

    for (const [index, story] of stories.entries()) {
      const tile = button(page, `${story.headline}, Alt I for more info`);
      const tileDescription = await activate(tile);
      assert.match(await fetchText('/gui'), /^\[0\] Panel name="ExternalNewsDynamicCard"/);
      await page.getByRole('heading', { name: story.headline, exact: true }).waitFor();
      const body = await readParagraph(page, story.opening);
      assert.ok(body.length > 200, 'Expected the full article');
      assert.ok(tileDescription.replace(/\s+/g, ' ').includes(`, ${body},`),
        'The paragraph must match the full story text from the native tile description');
      for (const name of story.controls) await button(page, name).first().waitFor();
      if (story.reaction) {
        await page.getByRole('heading', { name: 'Reacções principais', exact: true }).waitFor();
        assert.match(await readParagraph(page, story.reaction), /sofrer qualquer golo\./);
      }

      const audit = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      assert.deepEqual(audit.violations, []);
      console.log(`${story.headline}: ${body.length} characters in one paragraph, axe clean`);
      if (index < stories.length - 1) await activate(close);
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(requestFailures, []);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
