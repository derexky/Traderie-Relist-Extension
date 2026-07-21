// ===== Traderie Auto Relist - Content Script =====

if (window.__traderieRelistLoaded) {
  console.log('[Traderie Relist] Already loaded, skipping re-init');
} else {
  window.__traderieRelistLoaded = true;
  console.log('[Traderie Relist] Content script loaded:', window.location.href);

const clickedButtons = new WeakSet();

function findRelistButtons() {
  return [...document.querySelectorAll('button, [role="button"]')].filter(el => {
    if (clickedButtons.has(el)) return false;
    const text = el.textContent.trim().toLowerCase();
    const rect = el.getBoundingClientRect();
    return text === 'relist' && rect.width > 0 && rect.height > 0;
  });
}

function snapshotVisibleButtons() {
  return new Set(
    [...document.querySelectorAll('button, [role="button"]')].filter(el => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    })
  );
}

// 用 MutationObserver 等待確認彈窗（不受背景分頁節流影響）
function waitAndClickConfirm(originalButton, beforeSnapshot, maxWaitMs = 5000) {
  const confirmTexts = ['confirm', 'yes', 'ok', '確認', 'relist', 'proceed', 'submit', '提交', '確定', 'agree'];

  return new Promise(resolve => {
    const tryClick = () => {
      const dialogEl = document.querySelector(
        '[role="dialog"], [role="alertdialog"], [class*="modal"], [class*="dialog"], [class*="popup"], [class*="overlay"]'
      );

      const candidates = dialogEl
        ? [...dialogEl.querySelectorAll('button, [role="button"]')].filter(btn => {
            if (btn === originalButton) return false;
            const r = btn.getBoundingClientRect();
            return r.width > 0 && r.height > 0;
          })
        : [...document.querySelectorAll('button, [role="button"]')].filter(btn => {
            if (btn === originalButton || beforeSnapshot.has(btn)) return false;
            const r = btn.getBoundingClientRect();
            return r.width > 0 && r.height > 0;
          });

      for (const btn of candidates) {
        const t = btn.textContent.trim().toLowerCase();
        if (confirmTexts.some(ct => t === ct || t.includes(ct))) {
          console.log(`[Traderie Relist] 點擊確認: "${btn.textContent.trim()}"`);
          observer.disconnect();
          clearTimeout(timer);
          btn.click();
          setTimeout(() => resolve(true), 100);
          return true;
        }
      }
      return false;
    };

    if (tryClick()) return;

    // MutationObserver：DOM 一有變化立即檢查，不依賴 setTimeout 輪詢
    const observer = new MutationObserver(tryClick);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });

    const timer = setTimeout(() => {
      observer.disconnect();
      console.log('[Traderie Relist] 無需確認或未偵測到確認按鈕');
      resolve(false);
    }, maxWaitMs);
  });
}

async function clickOneRelistButton() {
  const buttons = findRelistButtons();
  if (buttons.length === 0) return false;

  const button = buttons[0];
  clickedButtons.add(button);

  button.scrollIntoView({ behavior: 'instant', block: 'center' });

  const before = snapshotVisibleButtons();
  button.click();
  console.log(`[Traderie Relist] 已點擊 Relist 按鈕`);

  await waitAndClickConfirm(button, before, 5000);
  return true;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'countRelist') {
    sendResponse({ count: findRelistButtons().length });
  }

  if (message.action === 'clickButton') {
    clickOneRelistButton().then(ok => sendResponse({ ok }));
    return true;
  }
});

} // end of injection guard
