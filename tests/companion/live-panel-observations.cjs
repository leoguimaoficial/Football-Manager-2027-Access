// Debug-only comparison on a Portuguese career. All inspected objects belong
// to the same live Unity dispatch. No mutation, simulation or save submission.
const assert = require('node:assert/strict');
const { default: AxeBuilder } = require('@axe-core/playwright');

(async () => {
  const c = await require('./original-client.cjs')();
  const {page, poll, settled} = c;
  try {
    const health = JSON.parse(await c.fetchText('/health'));
    assert.equal(health.developerTools, true);
    const code = `
var flags = System.Reflection.BindingFlags.Static | System.Reflection.BindingFlags.Instance
    | System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Public;
foreach (var assembly in System.AppDomain.CurrentDomain.GetAssemblies()) {
    if (assembly.ManifestModule.ModuleVersionId.ToString() != "${health.coreMvid}") continue;
    var catalog = assembly.GetType("FM27Access.Plugin.FM27PanelCatalog");
    var selectionType = catalog.GetNestedType("Selection", flags);
    var manager = SI.Bindable.PanelManager.Instance;
    var selection = System.Activator.CreateInstance(selectionType, flags, null, new object[]{manager}, null);
    var layers = (System.Collections.IEnumerable)selectionType.GetField("Layers",flags).GetValue(selection);
    int checkedPanels=0;
    foreach (var layer in layers) {
        var open = (System.Collections.IEnumerable)layer.GetType().GetProperty("Open").GetValue(layer,null);
        foreach (SI.Bindable.Panel panel in open) {
            var id = panel.PanelID;
            if (id == null) continue;
            var expected = (bool)catalog.GetMethod("IsOpenAndInteractive",flags).Invoke(null,new object[]{manager,id});
            var actual = (bool)selectionType.GetMethod("IsInteractive",flags).Invoke(selection,new object[]{id});
            if (actual != expected) throw new System.Exception("Interactive owner mismatch");
            expected = (bool)catalog.GetMethod("IsTitleBar",flags).Invoke(null,new object[]{panel});
            actual = (bool)selectionType.GetMethod("IsTitleBar",flags).Invoke(selection,new object[]{panel});
            if (actual != expected) throw new System.Exception("Title bar mismatch");
            expected = (bool)catalog.GetMethod("IsFullMenu",flags).Invoke(null,new object[]{manager,panel});
            actual = (bool)selectionType.GetMethod("IsFullMenu",flags).Invoke(selection,new object[]{panel});
            if (actual != expected) throw new System.Exception("Menu layer mismatch");
            checkedPanels++;
        }
    }
    var panels = assembly.GetType("FM27Access.Plugin.Server.InteractivePanels");
    var current = panels.GetMethod("Current",flags);
    var set = current.Invoke(null,null);
    var walker = assembly.GetType("FM27Access.Plugin.Server.ScreenWalker");
    var read = walker.GetMethod("ShapeSignature",flags,null,new[]{current.ReturnType,typeof(bool)},null);
    var pair = walker.GetMethod("CaptureStreamedShapes",flags).Invoke(null,new object[]{set,false});
    var full = read.Invoke(null,new object[]{set,false});
    var walk = read.Invoke(null,new object[]{set,true});
    if (!full.Equals(pair.GetType().GetField("Item1").GetValue(pair))
        || !walk.Equals(pair.GetType().GetField("Item2").GetValue(pair)))
        throw new System.Exception("Shape mismatch");
    System.Console.WriteLine("Verified|" + checkedPanels);
}`;
    async function compare() {
      await settled();
      const result = await page.evaluate(async source =>
        (await fetch('/eval', {method:'POST', body:source})).text(), code);
      assert.match(result, /Verified\|[1-9]\d*/);
      const title = await page.title();
      const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
      assert.deepEqual(audit.violations.map(v => v.id), []);
      console.log(title, result.match(/Verified\|\d+/)[0]);
    }
    await compare();
    for (const key of ['Alt+6', 'Alt+4', 'Alt+1']) {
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
