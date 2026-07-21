console.log('[Traderie Relist] Background service worker started');

chrome.runtime.onInstalled.addListener(() => {
  console.log('[Traderie Relist] Extension installed');
});

const jobs = new Map(); // tabId -> { total, delay, done, port }

// Popup 連線進來
chrome.runtime.onConnect.addListener(port => {
  if (port.name !== 'popup') return;

  port.onMessage.addListener(async msg => {
    if (msg.action === 'startRelist') {
      await startRelistJob(msg.tabId, msg.delay, port);
    }
  });
});

async function startRelistJob(tabId, delay, port) {
  // 注入 content script
  try {
    await chrome.scripting.executeScript({ target: { tabId }, files: ['content.js'] });
  } catch (e) {}

  await sleep(300);

  // 取得按鈕數量
  const res = await sendToTab(tabId, { action: 'countRelist' });
  const total = res?.count ?? 0;

  if (total === 0) {
    safeSend(port, { action: 'done', success: false, message: '找不到 Relist 按鈕' });
    return;
  }

  jobs.set(tabId, { total, delay, done: 0, port });
  safeSend(port, { action: 'progress', done: 0, total });
  runNext(tabId);
}

async function runNext(tabId) {
  const job = jobs.get(tabId);
  if (!job) return;

  const res = await sendToTab(tabId, { action: 'clickButton' });

  if (!res?.ok) {
    jobs.delete(tabId);
    safeSend(job.port, { action: 'done', success: false, message: '執行中斷' });
    return;
  }

  job.done++;
  safeSend(job.port, { action: 'progress', done: job.done, total: job.total });

  if (job.done >= job.total) {
    const message = `完成！共 Relist 了 ${job.total} 個商品`;
    jobs.delete(tabId);
    safeSend(job.port, { action: 'done', success: true, message });
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icon.png',
      title: 'Traderie Auto Relist',
      message
    });
  } else {
    // 在 background 等待間隔（不受分頁節流影響）
    setTimeout(() => runNext(tabId), job.delay);
  }
}

function sendToTab(tabId, message) {
  return new Promise(resolve => {
    chrome.tabs.sendMessage(tabId, message, res => {
      resolve(chrome.runtime.lastError ? null : res);
    });
  });
}

function safeSend(port, message) {
  try { port.postMessage(message); } catch (e) {}
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}
