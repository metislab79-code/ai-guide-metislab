// 로고와 앱 아이콘 만들기:  npm run icons
// assets/brand/metislab-logo.jpg (메티스랩 로고 원본)에서
//  - public/brand/logo-mark.png  : 원형 심벌(배경 투명)
//  - public/brand/logo-full.png  : 전체 로고(흰 배경, 여백 정리)
//  - public/icons/*.png          : 앱 아이콘(192, 512, maskable, apple-touch)
// 를 만듭니다. 로고를 바꾸려면 원본 파일을 교체한 뒤 다시 실행하세요.
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'assets', 'brand', 'metislab-logo.jpg');
const brandDir = join(root, 'public', 'brand');
const iconDir = join(root, 'public', 'icons');

// 원본(2000x772) 기준 심벌 영역. 다른 크기의 원본이면 비율로 환산합니다.
const meta = await sharp(src).metadata();
const k = meta.width / 2000;
const crop = { left: Math.round(30 * k), top: 0, width: Math.round(790 * k), height: meta.height };

// 1) 심벌: 바깥쪽 흰 배경만 투명하게(안쪽 흰 M 글자는 유지)
const { data, info } = await sharp(src).extract(crop).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const isWhite = (i) => Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) > 222;
const seen = new Uint8Array(w * h);
const stack = [];
const push = (x, y) => { const i = y * w + x; if (!seen[i] && isWhite(i)) { seen[i] = 1; stack.push(i); } };
for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
while (stack.length) {
  const i = stack.pop();
  data[i * 4 + 3] = 0;
  const x = i % w, y = (i - x) / w;
  if (x > 0) push(x - 1, y);
  if (x < w - 1) push(x + 1, y);
  if (y > 0) push(x, y - 1);
  if (y < h - 1) push(x, y + 1);
}
const side = Math.max(w, h);
const clear = { r: 0, g: 0, b: 0, alpha: 0 };
const markBig = await sharp(data, { raw: { width: w, height: h, channels: 4 } })
  .extend({ top: Math.floor((side - h) / 2), bottom: Math.ceil((side - h) / 2), left: Math.floor((side - w) / 2), right: Math.ceil((side - w) / 2), background: clear })
  .png().toBuffer();
await sharp(markBig).resize(256, 256).png().toFile(join(brandDir, 'logo-mark.png'));

// 2) 전체 로고: 여백을 정리하고 가로 900px로
await sharp(src).trim({ threshold: 20 }).extend({ top: 24, bottom: 24, left: 24, right: 24, background: '#FFFFFF' })
  .resize({ width: 900 }).png({ palette: true }).toFile(join(brandDir, 'logo-full.png'));

// 3) 앱 아이콘: 흰 바탕 위에 심벌
const icon = async (size, ratio, name, radius) => {
  const m = Math.round(size * ratio);
  const mark = await sharp(markBig).resize(m, m).toBuffer();
  let img = sharp({ create: { width: size, height: size, channels: 4, background: '#FFFFFF' } })
    .composite([{ input: mark, gravity: 'center' }]);
  if (radius) {
    const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}"/></svg>`);
    img = sharp(await img.png().toBuffer()).composite([{ input: mask, blend: 'dest-in' }]);
  }
  await img.png().toFile(join(iconDir, name));
};
await icon(192, 0.84, 'icon-192.png', 42);
await icon(512, 0.84, 'icon-512.png', 112);
await icon(512, 0.62, 'maskable-512.png');   // 가장자리가 잘려도 되도록 여백을 둔 아이콘
await icon(180, 0.8, 'apple-touch-icon.png');
console.log('로고와 아이콘을 만들었습니다.');
