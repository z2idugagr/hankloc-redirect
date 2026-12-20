// Local SRT / WebVTT parsing. Only lines BEFORE the time range can be cue IDs.
(function (root) {
  'use strict';
  const stamp = /^(?:(\d{2,}):)?([0-5]\d):([0-5]\d)[.,](\d{3})$/;
  function seconds(str) {
    const m = stamp.exec(str);
    return m ? Number(m[1] || 0)*3600 + Number(m[2])*60 + Number(m[3]) + Number(m[4])/1000 : NaN;
  }
  function parse(text) {
    const blocks = String(text || '').replace(/^\uFEFF/, '').replace(/\r\n?/g,'\n').trim().split(/\n[ \t]*\n+/);
    const cues = [];
    let malformed = 0;
    for (const block of blocks) {
      if (!block.trim() || /^(?:WEBVTT|NOTE|STYLE|REGION)(?:\s|$)/.test(block) && !block.includes('-->')) continue;
      const raw = block.split('\n');
      const pos = raw[0].includes('-->') ? 0 : 1;
      const range = /^\s*(\S+)\s*-->\s*(\S+)(?:[ \t].*)?$/.exec(raw[pos] || '');
      if (!range) { malformed++; continue; }
      const s = seconds(range[1]), e = seconds(range[2]);
      if (!Number.isFinite(s) || !Number.isFinite(e)) { malformed++; continue; }
      const lines = raw.slice(pos+1).map(line=>line.trim()).filter(Boolean);
      if (lines.some(line=>line.includes('-->'))) { malformed++; continue; }
      const num = pos && /^\d+$/.test(raw[0].trim()) ? Number(raw[0].trim()) : null;
      cues.push({num,s,e,lines,text:lines.join(' ')});
    }
    return {cues,malformed};
  }
  function exportable(result) {
    return result.malformed === 0 && result.cues.length > 0 &&
      result.cues.every(cue => cue.e > cue.s && cue.lines.length > 0);
  }
  root.subtitleQA = {parse,exportable};
})(globalThis);
