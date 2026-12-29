// Run outside a match in a Portuguese career with the Debug Plugin loaded.
// Check the actual Unity frame stamps instead of relying on elapsed time.
const assert = require('node:assert/strict');

(async () => {
  const c = await require('./original-client.cjs')();
  const {page, poll, settled} = c;
  try {
    const health = JSON.parse(await c.fetchText('/health'));
    assert.equal(health.developerTools, true);
    const code = `
var flags = System.Reflection.BindingFlags.Static | System.Reflection.BindingFlags.Public
    | System.Reflection.BindingFlags.NonPublic;
foreach (var assembly in System.AppDomain.CurrentDomain.GetAssemblies()) {
    if (assembly.ManifestModule.ModuleVersionId.ToString() != "${health.coreMvid}") continue;
    var server = "FM27Access.Plugin.Server.";
    var match = assembly.GetType(server + "MatchBallLocation");
    var watcher = assembly.GetType(server + "MatchWatcher");
    var frame = UnityEngine.Time.frameCount;
    var controller = match.GetField("_ctrlScanFrame", flags);
    var before = (int)controller.GetValue(null);
    if (before == frame) {
        System.Console.WriteLine("Retry");
        continue;
    }
    var audio = match.GetMethod("ComputeMatchAudio", flags).Invoke(null, null);
    var rest = audio.GetType().GetField("Rest").GetValue(audio);
    var motion = match.GetMethod("ReadPlaybackMotion", flags).Invoke(null, null);
    var possession = match.GetMethod("ReadPossessionSnapshot", flags).Invoke(null, null);
    var output = new object[2];
    var commentary = watcher.GetMethod("TryRead", flags).Invoke(null, output);
    var live = match.GetMethod("IsMatchLive", flags).Invoke(null, null);
    var found = match.GetMethod("CurrentMatch", flags).Invoke(null, null);
    if (found == null && !(bool)live && !(bool)commentary && output[0] == null && output[1] == null
        && audio.GetType().GetField("Item1").GetValue(audio).ToString() == "None"
        && audio.GetType().GetField("Item2").GetValue(audio).ToString() == "Off"
        && (int)rest.GetType().GetField("Item7").GetValue(rest) == -1
        && !(bool)motion.GetType().GetField("Item1").GetValue(motion)
        && (int)motion.GetType().GetField("Item2").GetValue(motion) == -1
        && (string)possession.GetType().GetField("Gap").GetValue(possession) == "not in a match"
        && (int)match.GetField("_matchScanFrame", flags).GetValue(null) == frame
        && (int)controller.GetValue(null) == before)
        System.Console.WriteLine("Verified");
}`;
    for (const key of [null, 'Alt+6', 'Alt+2', 'Alt+4', 'Alt+1']) {
      if (key) {
        const previous = await page.title();
        await page.keyboard.press(key);
        await poll(async () => await page.title() !== previous, 'native destination');
      }
      await settled();
      let result;
      for (let attempt = 0; attempt < 5; attempt++) {
        result = await page.evaluate(async source =>
          (await fetch('/eval', {method:'POST', body:source})).text(), code);
        if (!result.includes('Retry')) break;
      }
      assert.match(result, /Verified/, result);
      console.log(await page.title(), 'idle match reads verified');
    }
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
  } finally {
    await c.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
