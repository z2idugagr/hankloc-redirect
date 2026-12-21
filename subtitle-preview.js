(function(){
  'use strict';
  const zh=document.documentElement.lang.startsWith('zh');
  const t=(en,tw)=>zh?tw:en;
  const input=document.getElementById('srt');
  const box=document.createElement('details');
  box.id='repair';
  box.style.cssText='margin:14px 0;padding:14px;border:1px solid #66869b;border-radius:12px;line-height:1.6';
  box.innerHTML='<summary style="cursor:pointer;font-weight:bold">'+t('Fix short overlaps · preview first','小幅重疊修復 · 先預覽')+'</summary><p>'+
    t('Trim up to 500 ms from the previous cue, keeping at least 800 ms. No gap is added. Check reading speed and intentional dialogue overlaps before using the copy.','前一段最多縮短 500 毫秒，至少保留 800 毫秒，不另加間隔。請確認閱讀速度及是否為刻意重疊的對話。')+
    '</p><button type="button" class="btn ghost">'+t('Preview changes','預覽變更')+'</button> <button type="button" class="btn" disabled>'+t('Save repaired copy','另存修復副本')+'</button><div role="status" style="white-space:pre-wrap;overflow-wrap:anywhere"></div>';
  document.getElementById('srtout').after(box);
  const [preview,save]=box.querySelectorAll('button'),status=box.querySelector('[role=status]');
  let source,plan;
  function clear(){save.disabled=true;source=plan=null;status.textContent='';}
  input.addEventListener('input',clear);
  const errors={
    size:t('Use a smaller file (2 million characters max).','請使用較小的檔案（最多 200 萬字元）。'),
    format:t('Check timestamps and empty or malformed blocks. No changes saved.','請檢查時間碼、空白或格式錯誤，未儲存任何變更。'),
    order:t('Simultaneous or unordered cues need manual review.','同時開始或順序錯誤，請人工檢查。'),
    review:t('Large, nested or very short overlaps need manual review. No changes saved.','重疊過長、巢狀或剩餘時間過短，請人工檢查。未儲存任何變更。')
  };
  preview.onclick=()=>{
    clear();
    source=input.value;
    plan=subtitleQA.preview(source);
    if(plan.error){status.textContent=errors[plan.error];return;}
    const edits=plan.changes;
    if(!edits.length){status.textContent=t('No overlaps found.','未發現重疊。');return;}
    status.textContent=edits.length+t(' end times to trim. First 10 shown.',' 個結束時間待縮短，顯示前 10 筆。')+
      '\n'+edits.slice(0,10).map(e=>'#'+e.cue+'  '+e.from+' → '+e.to).join('\n');
    save.disabled=false;
    if(typeof gtag==='function')gtag('event','subtitle_repair_preview',{changes:edits.length});
  };
  save.onclick=()=>{
    if(!plan||source!==input.value){clear();status.textContent=t('Preview again.','請重新預覽。');return;}
    const vtt=/^\s*WEBVTT\b/.test(source);
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([plan.text],{type:vtt?'text/vtt;charset=utf-8':'text/plain;charset=utf-8'}));
    a.download='subtitle-repaired.'+(vtt?'vtt':'srt');
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    if(typeof gtag==='function')gtag('event','subtitle_repair_export_click',{format:vtt?'vtt':'srt'});
  };
})();
