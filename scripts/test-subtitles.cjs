const assert = require('node:assert/strict');
require('../subtitle-qa.js');
const {parse, exportable} = globalThis.subtitleQA;
for (const txt of ['1\r\n00:00:01,000 --> 00:00:02,500\r\n2026',
  '\uFEFFWEBVTT\n\ncue-a\n00:01.000 --> 00:02.500 align:start\n2026']) {
  const data = parse(txt);
  assert(exportable(data));
  assert.equal(data.cues[0].text, '2026');
  assert.equal(data.cues[0].e, 2.5);
}
for (const bad of ['', '1\n00:02.000 --> 00:01.000\nA','00:01.000 --> 00:03.000\nA\n\ninvalid','00:75.000 --> 01:18.000\nX','00:01.000 --> 00:02.000\n']) {
  assert.equal(exportable(parse(bad)),false);
}
console.log('Subtitle parser and export guards passed');
require('../subtitle-repair.js');
const {preview}=globalThis.subtitleQA;
const source='\uFEFFWEBVTT\r\n\r\na\r\n00:00.000 --> 00:01.200 align:start\r\n測試🌿\r\n\r\nb\r\n00:01.000 --> 00:02.000\r\n2026';
assert.equal(preview(source).text,source.replace('01.200','01.000'));
assert.equal(preview(preview(source).text).changes.length,0);
assert.equal(preview(source.replace('01.000','00.000')).error,'order');
assert.equal(preview(source.replace('01.000','00.700')).error,'review');
assert.equal(preview(source+'\n\nbad').error,'format');
assert.equal(preview('a'.repeat(2000001)).error,'size');
const srt='1\n00:00:00,000 --> 00:00:01,100\nA\n\n2\n00:00:01,000 --> 00:00:03,000\nB';
assert.equal(preview(srt).text,srt.replace('01,100','01,000'));
assert.equal(preview(srt.replace('01,100','01,800')).error,'review');
console.log('Subtitle overlap repair and refusal cases passed');
