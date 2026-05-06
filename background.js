const NIM_ENDPOINT = 'https://integrate.api.nvidia.com/v1/chat/completions';
const MODEL = 'openai/gpt-oss-120b';

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type !== 'nimConvert') return;

  (async () => {
    const { apiKey } = await chrome.storage.sync.get('apiKey');
    if (!apiKey) {
      chrome.runtime.sendMessage({
        type: 'nimResult',
        markdown: '⚠️ API 키가 설정되지 않았어요. 옵션 페이지에서 입력하세요.'
      });
      return;
    }

    const payload = {
      model: MODEL,
      messages: [
        { role: 'system', content: 'You are a converter that turns programming problem statements into clean Markdown.' },
        { role: 'user',   content: `문제를 마크다운으로 변환해줘:\n\n${msg.problem}` }
      ],
      temperature: 0.0,
      max_tokens: 1024,
      stream: true // 실시간 토큰 스트리밍 활성화
    };

    try {
      const res = await fetch(NIM_ENDPOINT, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      // 스트리밍 응답 처리
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        // NVIDIA/OpenAI 스트리밍 포맷은 "data: {...}\n" 형태
        const lines = chunk.split('\n');
        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.replace(/^data:\s*/, '');
          if (jsonStr.trim() === '[DONE]') continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta?.content || parsed.choices?.[0]?.message?.content;
            if (delta) {
              accumulated += delta;
              chrome.runtime.sendMessage({
                type: 'nimResult',
                markdown: accumulated.trim()
              });
            }
          } catch (_) { /* ignore parse errors */ }
        }
      }
    } catch (e) {
      console.error(e);
      chrome.runtime.sendMessage({
        type: 'nimResult',
        markdown: `⚠️ 오류: ${e.message}`
      });
    }
  })();

  return true; // keep channel open for async
});