const { minify } = require('terser');
const CleanCSS = require('clean-css');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const DIST = path.join(__dirname, 'dist');

// 清空並重建 dist/
if (fs.existsSync(DIST)) fs.rmSync(DIST, { recursive: true });
fs.mkdirSync(DIST);

// 壓縮 JS 檔
async function buildJS(file) {
  const src = fs.readFileSync(file, 'utf8');
  const result = await minify(src, { compress: true, mangle: true });
  const dest = path.join(DIST, path.basename(file));
  fs.writeFileSync(dest, result.code);
  const before = src.length;
  const after = result.code.length;
  console.log(`${path.basename(file)}: ${before} → ${after} bytes (-${Math.round((1 - after/before)*100)}%)`);
}

// 壓縮 CSS 檔
function buildCSS(file) {
  const src = fs.readFileSync(file, 'utf8');
  const result = new CleanCSS().minify(src);
  const dest = path.join(DIST, path.basename(file));
  fs.writeFileSync(dest, result.styles);
  const before = src.length;
  const after = result.styles.length;
  console.log(`${path.basename(file)}: ${before} → ${after} bytes (-${Math.round((1 - after/before)*100)}%)`);
}

// 直接複製的檔案
function copyFile(file) {
  fs.copyFileSync(file, path.join(DIST, path.basename(file)));
  console.log(`${path.basename(file)}: copied`);
}

(async () => {
  console.log('=== Building Traderie Auto Relist ===\n');

  await buildJS('content.js');
  await buildJS('popup.js');
  await buildJS('background.js');
  buildCSS('styles.css');
  copyFile('manifest.json');
  copyFile('popup.html');
  copyFile('icon.png');

  // 打包成 ZIP
  const zipPath = path.join(__dirname, 'traderie-relist.zip');
  if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);

  const files = fs.readdirSync(DIST).map(f => path.join(DIST, f));
  execSync(`powershell Compress-Archive -Path "${files.join('","')}" -DestinationPath "${zipPath}"`);

  console.log(`\n✓ 完成！輸出：dist/`);
  console.log(`✓ ZIP：traderie-relist.zip`);
})();
