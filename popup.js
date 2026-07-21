const startBtn = document.getElementById('startBtn');
const delaySelect = document.getElementById('delaySelect');
const statusDiv = document.getElementById('status');

startBtn.addEventListener('click', async () => {
  startBtn.disabled = true;
  delaySelect.disabled = true;
  showStatus('執行中...', 'info-text');

  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tabs[0]) {
    reset();
    showStatus('無法取得當前標籤頁', 'error');
    return;
  }

  // 連線到 background（popup 關閉後 background 仍繼續執行）
  const port = chrome.runtime.connect({ name: 'popup' });

  port.onMessage.addListener(msg => {
    if (msg.action === 'progress') {
      showStatus(`執行中... ${msg.done} / ${msg.total}`, 'info-text');
    } else if (msg.action === 'done') {
      reset();
      showStatus(msg.message, msg.success ? 'success' : 'warning');
    }
  });

  port.postMessage({
    action: 'startRelist',
    tabId: tabs[0].id,
    delay: parseInt(delaySelect.value)
  });
});

function showStatus(message, className) {
  statusDiv.textContent = message;
  statusDiv.className = className;
}

function reset() {
  startBtn.disabled = false;
  delaySelect.disabled = false;
}

window.addEventListener('load', () => {
  showStatus('點擊按鈕開始自動 Relist', 'info-text');
});
