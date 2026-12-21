// Only change the end timestamp of an overlapping cue. Preserve original text,
// cue IDs, settings, metadata, BOM, newline style and timestamp punctuation.
(function(root){
  'use strict';
  function stamp(ms,original){
    const two=n=>String(n).padStart(2,'0');
    const h=Math.floor(ms/3600000);
    const prefix=h||original.split(':').length===3?two(h)+':':'';
    return prefix+two(Math.floor(ms/60000)%60)+':'+two(Math.floor(ms/1000)%60)+
      original.slice(-4,-3)+String(ms%1000).padStart(3,'0');
  }
  function preview(text){
    if(text.length>2000000)return {error:'size'};
    const data=root.subtitleQA.parse(text);
    if(!root.subtitleQA.exportable(data))return {error:'format'};
    const cues=data.cues;
    const matches=Array.from(text.matchAll(/^[ \t\uFEFF]*(\d[\d:.,]*)[ \t]*-->[ \t]*(\d[\d:.,]*)(?=[ \t\r\n]|$)/gm));
    if(matches.length!==cues.length)return {error:'format'};
    const changes=[];
    let last=0, result='';
    for(let i=0;i<cues.length;i++){
      const start=Math.round(cues[i].s*1000),end=Math.round(cues[i].e*1000);
      if(!Number.isSafeInteger(end)||start>=end)return {error:'format'};
      if(i+1===cues.length)break;
      const next=Math.round(cues[i+1].s*1000);
      if(next<=start)return {error:'order'};
      if(end<=next)continue;
      if(next-start<800||end-next>500||end>Math.round(cues[i+1].e*1000))
        return {error:'review'};
      const m=matches[i],at=m.index+m[0].length-m[2].length;
      const replacement=stamp(next,m[2]);
      changes.push({cue:i+1,from:m[2],to:replacement});
      result+=text.slice(last,at)+replacement;
      last=at+m[2].length;
    }
    return {changes,text:result+text.slice(last),count:cues.length};
  }
  root.subtitleQA.preview=preview;
})(globalThis);
