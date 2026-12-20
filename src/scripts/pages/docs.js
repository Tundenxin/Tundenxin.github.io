function setupCopyBtn(btnId, link, feedbackText = '✓ Đã chép link!') {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  const originalHtml = btn.innerHTML;
  const originalColor = btn.style.color;
  let feedbackTimer = null;
  btn.addEventListener('click', () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(() => {
        clearTimeout(feedbackTimer);
        btn.innerHTML = feedbackText;
        btn.style.color = '#38bdf8';
        feedbackTimer = setTimeout(() => {
          btn.innerHTML = originalHtml;
          btn.style.color = originalColor;
        }, 2000);
      }).catch(() => {
        prompt('Sao chép:', link);
      });
    } else {
      prompt('Sao chép:', link);
    }
  });
}
function initDocsCopy() {
  setupCopyBtn('copyShikaBtn', 'https://pixeldrain.dev/u/aDj6s4k9');
  setupCopyBtn('copyUnicoreBtn', 'https://pixeldrain.dev/u/3HKd2ReW');
  setupCopyBtn('copyDmshbyBtn', 'https://pixeldrain.dev/u/c2xFp5C4');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDocsCopy);
} else {
  initDocsCopy();
}
