// 페이지에서 문제 텍스트를 추출하는 함수
function getProblemText() {
  // 사이트마다 다를 수 있습니다. 여기서는 일반적인 클래스 명을 예시로 사용했습니다.
  const el = document.querySelector('.problem-body') ||
             document.querySelector('.question') ||
             document.querySelector('#problem') ||
             document.querySelector('.markdown-body') ||
             document.querySelector('article') ||
             document.querySelector('.view-problem');
  return el ? el.innerText.trim() : null;
}

// (content script no longer handles conversion requests; extraction is done via popup using chrome.scripting)

// (불필요한 리스너 제거)