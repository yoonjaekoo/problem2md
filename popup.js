document.addEventListener('DOMContentLoaded', async () => {
  const { apiKey } = await chrome.storage.sync.get('apiKey');
  if (apiKey) {
    document.getElementById('convert').textContent = '문제 변환 (키 저장됨)';
  }
});

document.getElementById('convert').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  // 페이지에서 문제 텍스트를 직접 추출하고 백그라운드에 전송
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const el = document.querySelector('.problem-body') ||
                 document.querySelector('.question') ||
                 document.querySelector('#problem') ||
                 document.querySelector('.markdown-body') ||
                 document.querySelector('article') ||
                 document.querySelector('.view-problem');
      return el ? el.innerText.trim() : null;
    }
  }, (results) => {
    const text = results && results[0]?.result;
    if (!text) {
      alert('문제 영역을 찾을 수 없어요. selector를 확인해주세요.');
      return;
    }
    chrome.runtime.sendMessage({ type: 'nimConvert', problem: text });
  });
});

// 백그라운드에서 결과를 받으면 textarea에 표시
chrome.runtime.onMessage.addListener((msg, _, sendResponse) => {
  if (msg.type === 'nimResult') {
    const textarea = document.getElementById('result');
    textarea.value = msg.markdown;
    // 자동 스크롤 최하단으로
    textarea.scrollTop = textarea.scrollHeight;
  }
});

// 복사 버튼
document.getElementById('copy').addEventListener('click', async () => {
  const text = document.getElementById('result').value;
  if (!text) {
    alert('복사할 내용이 없습니다.');
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    alert('복사되었습니다!');
  } catch (e) {
    console.error(e);
    alert('복사 실패: ' + e.message);
  }
});