/**
 * Configuration file for Traderie Auto Relist
 */

const CONFIG = {
  // 按鈕檢測設置
  buttonDetection: {
    // 要掃描的 DOM 選擇器
    selectors: [
      'button',
      'a[role="button"]',
      '[role="button"]',
      '[class*="btn"]',
      '[class*="button"]'
    ],
    
    // 要匹配的文本模式（不區分大小寫）
    textPatterns: [
      'relist',
      're-list',
      're list'
    ],
    
    // 要匹配的類名模式
    classPatterns: [
      'relist',
      'relist-btn',
      'relist-button'
    ],
    
    // 要匹配的 aria-label 模式
    ariaPatterns: [
      'relist',
      're-list'
    ]
  },
  
  // 確認按鈕檢測設置
  confirmationDetection: {
    // 要匹配的確認按鈕文本
    confirmTexts: [
      'confirm',
      'yes',
      'ok',
      '確認',
      'relist',
      'proceed',
      'submit',
      '提交'
    ],
    
    // 延遲設置（毫秒）
    waitDelay: 1000,
    clickDelay: 600
  },
  
  // 預設間隔時間選項（毫秒）
  delayOptions: [
    { value: 1500, label: '1.5 秒（快速）' },
    { value: 2000, label: '2 秒（建議）', default: true },
    { value: 3000, label: '3 秒（安全）' },
    { value: 5000, label: '5 秒（最慢）' }
  ],
  
  // 默認間隔時間
  defaultDelay: 2000,
  
  // 滾動配置
  scroll: {
    behavior: 'smooth',
    block: 'center',
    delay: 300
  },
  
  // 日誌設置
  logging: {
    enabled: true,
    prefix: '[Traderie Relist]',
    verbose: false
  },
  
  // 網站配置
  site: {
    domain: 'traderie.com',
    listingsPattern: '/profile/*/listings*'
  }
};

// 導出配置（如果在模塊中使用）
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}
