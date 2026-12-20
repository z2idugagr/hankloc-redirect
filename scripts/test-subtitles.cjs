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
