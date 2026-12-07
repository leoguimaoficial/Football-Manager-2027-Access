const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.resolve(__dirname, '../../FM27Access.Plugin/Server/app.js'), 'utf8');
const start = source.indexOf('FM.contextmenu = {');
const end = source.indexOf('\n};', start);
assert.ok(start >= 0 && end > start);

function browser() {
    const sent = [];
    const token = (owner, level) => owner + '\x1fmenu:' + level + ':';
    const document = { activeElement: null, querySelector: () => menu };
    function button(attributes) {
        return {
            hasAttribute: name => Object.hasOwn(attributes, name),
            getAttribute: name => attributes[name] ?? null,
            setAttribute: (name, value) => { attributes[name] = value; },
            focus() { document.activeElement = this; },
            blur() { assert.fail('Menu focus must not be dropped to the document'); }
        };
    }
    const close = button({ 'data-fm-menu-close': '' });
    const back = button({ 'data-fm-menu-back': '' });
    const folders = ['0', '4'].map(index => button({ 'data-fm-folder': index }));
    const menu = {
        querySelectorAll: () => [back, close, ...folders],
        querySelector: selector => selector === '[data-fm-menu-back]' ? back
            : folders.find(folder => selector === '[data-fm-folder="' + folder.getAttribute('data-fm-folder') + '"]')
    };
    const context = {
        document,
        FMTOKEN: token('person', '4.0'),
        hasMenu: t => t.includes('menu:'),
        stripMenu: t => t.split('\x1fmenu:')[0],
        FM: { core: { screenIdentity: t => t } }
    };
    vm.runInNewContext(source.slice(start, end + 3), context);
    const client = context.FM.contextmenu;
    back.click = () => { const move = client.requestOption(back); if (move) sent.push(move); };
    return { client, document, back, folders, sent, land(owner, level) {
        context.FMTOKEN = token(owner, level);
        client.focusFirst();
    } };
}

test('a Left burst sends Back once from each confirmed level and restores its exact folder', () => {
    const { client, document, back, folders, sent, land } = browser();
    for (let i = 0; i < 7; i++) back.click();
    assert.equal(sent.length, 1);
    land('person', '4.0');
    assert.equal(sent.length, 1, 'an older body cannot consume the pending return');
    land('person', '4');
    assert.equal(document.activeElement, folders[0]);
    assert.equal(sent.length, 2);
    assert.equal(sent[1].from, '4');
    land('person', '');
    assert.equal(document.activeElement, folders[1]);
    assert.equal(sent.length, 2);
    assert.equal(client.move, null);
    client.focusItem(folders[1]);
    assert.equal(document.activeElement, folders[1]);
});

test('a failed or replaced menu does not replay a queued Back', () => {
    const { client, back, sent, land } = browser();
    back.click();
    back.click();
    client.cancelMove(sent[0]);
    land('person', '4.0');
    assert.equal(sent.length, 1);
    back.click();
    back.click();
    land('different person', '4');
    assert.equal(sent.length, 2);
    assert.equal(client.move, null);
});
