// Compare the optimized readers with independent reads on the same Unity
// dispatch. Start at Portal in the disposable Portuguese Arsenal career.
const assert = require('node:assert/strict');
const { default: AxeBuilder } = require('@axe-core/playwright');

(async () => {
  const c = await require('./original-client.cjs')();
  const {page, poll, settled} = c;
  try {
    const health = JSON.parse(await c.fetchText('/health'));
    assert.equal(health.developerTools, true);
    const code = `
var f = System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.NonPublic
    | System.Reflection.BindingFlags.Static | System.Reflection.BindingFlags.Instance;
foreach (var assembly in System.AppDomain.CurrentDomain.GetAssemblies()) {
    if (assembly.ManifestModule.ModuleVersionId.ToString() != "${health.coreMvid}") continue;
    var server = "FM27Access.Plugin.Server.";
    var live = assembly.GetType(server + "LiveValues");
    var sources = (System.Collections.IDictionary)live.GetField("_sources", f).GetValue(null);
    var baseType = assembly.GetType("FM27Access.Plugin.Adapters.PluginAdapterBase");
    var backing = baseType.GetProperty("BackingElement", f);
    var oldFind = baseType.GetMethod("FindByName", f);
    var find = baseType.GetMethod("FindNamedDescendant", f);
    var records = assembly.GetType(server + "BindingRecords");
    var names = assembly.GetType(server + "PlayerNameRequests");
    var scope = names.GetMethod("NativeScope", f);
    var panels = assembly.GetType(server + "InteractivePanels").GetMethod("Current", f).Invoke(null, null);
    var arguments = new object[]{"native-entities:"};
    var expected = scope.Invoke(null, arguments);
    var read = (System.IDisposable)System.Activator.CreateInstance(
        names.GetNestedType("PanelRead", f), f, null, new object[]{panels}, null);
    int buttons = 0, menus = 0, images = 0;
    try {
        if (!expected.Equals(scope.Invoke(null, arguments))) throw new System.Exception("Owner mismatch");
        foreach (var el in sources.Values) {
            var type = el.GetType();
            if (type.Name == "ButtonAdapter") {
                var args = new object[]{true, null, null};
                if (!(bool)type.GetMethod("TryReadButtonText", f).Invoke(el, args)
                    || !object.Equals(args[1], type.GetMethod("GetPrimaryLabel", f).Invoke(el, null))
                    || !object.Equals(args[2], type.GetMethod("GetDescription", f).Invoke(el, null)))
                    throw new System.Exception("Text mismatch");
                buttons++;
            }
            if (type.Name == "DropdownAdapter") {
                var element = backing.GetValue(el, null);
                foreach (var name in new[]{"SelectionField", "label", "secondary"}) {
                    var args = new object[]{element, name};
                    var old = (UnityEngine.UIElements.VisualElement)oldFind.Invoke(null, args);
                    var current = (UnityEngine.UIElements.VisualElement)find.Invoke(null, args);
                    if (old?.Pointer != current?.Pointer) throw new System.Exception("Selection mismatch");
                    if (name == "SelectionField") {
                        if (current == null) break;
                        element = current;
                    }
                }
                menus++;
            }
            if (type.Name != "ImageAdapter") continue;
            var image = (UnityEngine.UIElements.VisualElement)backing.GetValue(el, null);
            var owner = image.hierarchy.parent;
            while (owner != null && owner.GetIl2CppType().Name != "BindingRoot") owner = owner.hierarchy.parent;
            if (owner == null) continue;
            var node = records.GetMethod("NodeOf", f).Invoke(null, new object[]{owner});
            if (node == null) continue;
            var eventNode = records.GetMethod("FindNode", f).Invoke(null, new object[]{node, "Event", 3});
            if (eventNode == null) continue;
            var value = records.GetMethod("ValueOf", f).Invoke(null, new object[]{eventNode});
            var record = records.GetMethod("RecordOf", f).Invoke(null, new object[]{value});
            if (record == null) continue;
            var fields = (System.Collections.IDictionary)records.GetMethod("Fields", f).Invoke(null, new object[]{record});
            foreach (var key in new[]{"SessionType1", "SessionName", "TeamOpponent", "MatchVenue", "Player", "Competition"}) {
                var old = (SI.Core.TypedValue)fields[key];
                var current = (SI.Core.TypedValue)records.GetMethod("ReadField", f).Invoke(null, new object[]{record, key});
                if (old?.Pointer != current?.Pointer) throw new System.Exception("Field mismatch: " + key);
            }
            images++;
        }
    } finally { read.Dispose(); }
    if (names.GetField("_readPanels", f).GetValue(null) != null) throw new System.Exception("Leaked panel set");
    System.Console.WriteLine("Verified|" + buttons + "|" + menus + "|" + images);
}`;
    async function compare() {
      await settled();
      const result = await page.evaluate(async source =>
        (await fetch('/eval', {method:'POST', body:source})).text(), code);
      assert.doesNotMatch(result, /\[exception\]|\[compile\].*error/);
      const verified = result.match(/Verified\|([1-9]\d*)\|([1-9]\d*)\|(\d+)/);
      assert.ok(verified, result);
      const title = await page.title();
      if (title === 'Portal') assert.ok(Number(verified[3]) > 0);
      const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
      assert.deepEqual(audit.violations.map(v => v.id), []);
      console.log(title, verified[0]);
    }
    assert.equal(await page.title(), 'Portal');
    await compare();
    const menu = await c.dropdown('FM Menu');
    const options = await menu.locator('option').allTextContents();
    assert.ok(options.length > 1);
    await c.cancelDropdown();
    assert.ok(await menu.evaluate(el => el === document.activeElement));
    const reopened = await c.dropdown('FM Menu');
    assert.deepEqual(await reopened.locator('option').allTextContents(), options);
    await c.cancelDropdown();
    assert.ok(await reopened.evaluate(el => el === document.activeElement));
    for (const key of ['Alt+6', 'Alt+2', 'Alt+4', 'Alt+1']) {
      const previous = await page.title();
      await page.keyboard.press(key);
      await poll(async () => await page.title() !== previous, 'native destination');
      await compare();
    }
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
  } finally {
    await c.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
