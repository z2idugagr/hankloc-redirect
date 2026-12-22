(() => {
  const button = document.getElementById('repair-sample');
  if (!window.subtitleQA?.preview) return;
  button.disabled = false;
  button.onclick = () => {
    const source = document.getElementById('sample-srt');
    const result = window.subtitleQA.preview(source.textContent);
    const change = result.changes?.[0];
    if (!change) return;
    source.textContent = result.text;
    document.getElementById('repair-diff').textContent =
      (document.documentElement.lang.startsWith('zh') ? '第一段結束時間 ' : 'Cue 1 end ') +
      change.from + ' → ' + change.to;
    button.disabled = true;
  };
})();
