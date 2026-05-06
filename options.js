document.getElementById('save').addEventListener('click', async () => {
  const key = document.getElementById('key').value.trim();
  if (!key) {
    document.getElementById('msg').textContent = '키를 입력해주세요.';
    return;
  }
  await chrome.storage.sync.set({ apiKey: key });
  document.getElementById('msg').textContent = '✅ 저장 완료';
});

// 저장된 키가 있으면 표시 (보안상 실제 값은 표시하지 않음)
chrome.storage.sync.get('apiKey', data => {
  if (data.apiKey) document.getElementById('msg').textContent = '저장된 키가 있습니다.';
});