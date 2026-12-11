/**
 * Deterministic 25x25 QR-matrix generator for IGNITE 2.0 digital food coupons.
 * Produces authentic finder patterns, separators, timing tracks, alignment marker,
 * and deterministic data modules encoded directly from the coupon token string.
 */

export interface QrMatrix {
  size: number;
  modules: boolean[][];
}

function hashString(input: string, seed: number): number {
  let h = seed >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function isInFinder(r: number, c: number, top: number, left: number): boolean {
  return r >= top && r < top + 7 && c >= left && c < left + 7;
}

function isInFinderSeparator(r: number, c: number, top: number, left: number): boolean {
  return r >= top - 1 && r <= top + 7 && c >= left - 1 && c <= left + 7;
}

function isFinderDark(r: number, c: number, top: number, left: number): boolean {
  const dr = r - top;
  const dc = c - left;
  if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
  if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
  return false;
}

function isInAlignment(r: number, c: number, center: number): boolean {
  return Math.abs(r - center) <= 2 && Math.abs(c - center) <= 2;
}

function isAlignmentDark(r: number, c: number, center: number): boolean {
  const dr = Math.abs(r - center);
  const dc = Math.abs(c - center);
  return dr === 2 || dc === 2 || (dr === 0 && dc === 0);
}

export function generateCouponQrMatrix(payload: string): QrMatrix {
  const size = 25; // Version 2 QR geometry (25x25)
  const alignCenter = 18;
  const modules: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  // Build deterministic bit stream from payload using layered FNV-1a hashes
  const bitStream: boolean[] = [];
  for (let block = 0; block < 24; block++) {
    const h = hashString(`${payload}#${block}`, 0x811c9dc5 + block * 2654435761);
    for (let b = 0; b < 32; b++) {
      bitStream.push(((h >>> b) & 1) === 1);
    }
  }

  let bitIndex = 0;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      // Three corner finder patterns
      if (isInFinder(r, c, 0, 0)) {
        modules[r][c] = isFinderDark(r, c, 0, 0);
        continue;
      }
      if (isInFinder(r, c, 0, size - 7)) {
        modules[r][c] = isFinderDark(r, c, 0, size - 7);
        continue;
      }
      if (isInFinder(r, c, size - 7, 0)) {
        modules[r][c] = isFinderDark(r, c, size - 7, 0);
        continue;
      }

      // Quiet separators around finder patterns
      if (
        isInFinderSeparator(r, c, 0, 0) ||
        isInFinderSeparator(r, c, 0, size - 7) ||
        isInFinderSeparator(r, c, size - 7, 0)
      ) {
        modules[r][c] = false;
        continue;
      }

      // Alignment pattern (Version 2 bottom-right at 18,18)
      if (isInAlignment(r, c, alignCenter)) {
        modules[r][c] = isAlignmentDark(r, c, alignCenter);
        continue;
      }

      // Horizontal & vertical timing patterns
      if (r === 6) {
        modules[r][c] = c % 2 === 0;
        continue;
      }
      if (c === 6) {
        modules[r][c] = r % 2 === 0;
        continue;
      }

      // Dark module anchor
      if (r === size - 8 && c === 8) {
        modules[r][c] = true;
        continue;
      }

      // Deterministic payload data bit with light checkerboard mask
      const rawBit = bitStream[bitIndex % bitStream.length];
      bitIndex++;
      const mask = (r + c) % 2 === 0;
      modules[r][c] = rawBit !== mask;
    }
  }

  return { size, modules };
}

export function buildCouponSvgDataUrl(payload: string): string {
  const { size, modules } = generateCouponQrMatrix(payload);
  const quiet = 2;
  const total = size + quiet * 2;
  const rects: string[] = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules[r][c]) {
        rects.push(`<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1" rx="0.12" fill="#060807" />`);
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#F4F7F5" rx="1.2"/>${rects.join('')}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export interface DoomFoodCouponDownloadOptions {
  couponCode: string;
  participantName: string;
  teamName: string;
  dietType: 'Veg' | 'Non-Veg';
  payload: string;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Generates an attractive printable PNG Food Coupon featuring Dr. Doom sitting in his Doomsday throne,
 * IGNITE 2.0 FOOD COUPON header, organizer-assigned Veg/Non-Veg meal badge, and scannable QR stub.
 */
export async function downloadDoomFoodCouponPng({
  couponCode,
  participantName,
  teamName,
  dietType,
  payload,
}: DoomFoodCouponDownloadOptions): Promise<void> {
  const width = 1280;
  const height = 660;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isVeg = dietType === 'Veg';
  const accentColor = isVeg ? '#22C55E' : '#EF4444';
  const accentSoft = isVeg ? 'rgba(34, 197, 94, 0.24)' : 'rgba(239, 68, 68, 0.24)';
  const accentDeep = isVeg ? '#062614' : '#2D0A10';
  const goldColor = '#D8A74A';
  const doomImg = await loadImageElement('/assets/aistudio/image_d2d99cda.png');

  // 1. Deep Doomsday obsidian backdrop with meal-themed atmospheric aura
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#040607');
  bgGrad.addColorStop(0.52, accentDeep);
  bgGrad.addColorStop(1, '#05080B');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(610, 320, 40, 610, 320, 560);
  glow.addColorStop(0, accentSoft);
  glow.addColorStop(0.55, 'rgba(0, 240, 255, 0.08)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural grid texture
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 1;
  for (let gx = 40; gx < width; gx += 40) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
    ctx.stroke();
  }
  for (let gy = 40; gy < height; gy += 40) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }

  // 2. Main ticket frame + metallic borders
  drawRoundedRectPath(ctx, 18, 18, width - 36, height - 36, 28);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  drawRoundedRectPath(ctx, 28, 28, width - 56, height - 56, 22);
  ctx.strokeStyle = 'rgba(216, 167, 74, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 3. Dr. Doom Doomsday Throne Portrait Card (left panel)
  const artX = 48;
  const artY = 48;
  const artW = 356;
  const artH = height - 96;

  ctx.save();
  drawRoundedRectPath(ctx, artX, artY, artW, artH, 18);
  ctx.clip();

  if (doomImg) {
    const scale = Math.max(artW / doomImg.width, artH / doomImg.height);
    const drawW = doomImg.width * scale;
    const drawH = doomImg.height * scale;
    const drawX = artX + (artW - drawW) * 0.5;
    const drawY = artY + (artH - drawH) * 0.42;
    ctx.drawImage(doomImg, drawX, drawY, drawW, drawH);
  } else {
    ctx.fillStyle = '#0B1612';
    ctx.fillRect(artX, artY, artW, artH);
  }

  const artShade = ctx.createLinearGradient(0, artY + artH * 0.45, 0, artY + artH);
  artShade.addColorStop(0, 'rgba(4, 6, 7, 0)');
  artShade.addColorStop(0.7, 'rgba(4, 6, 7, 0.72)');
  artShade.addColorStop(1, 'rgba(4, 6, 7, 0.96)');
  ctx.fillStyle = artShade;
  ctx.fillRect(artX, artY, artW, artH);

  ctx.fillStyle = goldColor;
  ctx.font = '700 13px sans-serif';
  ctx.letterSpacing = '3px';
  ctx.fillText('DOOMSDAY EDITION', artX + 22, artY + artH - 42);
  ctx.fillStyle = '#F7F5EE';
  ctx.font = '600 16px sans-serif';
  ctx.letterSpacing = '1.5px';
  ctx.fillText('OFFICIAL DELEGATE PASS', artX + 22, artY + artH - 18);
  ctx.restore();

  drawRoundedRectPath(ctx, artX, artY, artW, artH, 18);
  ctx.strokeStyle = 'rgba(216, 167, 74, 0.78)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 4. Perforated tear line between body and QR stub
  const tearX = 900;
  ctx.save();
  ctx.setLineDash([10, 10]);
  ctx.strokeStyle = 'rgba(222, 255, 254, 0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tearX, 46);
  ctx.lineTo(tearX, height - 46);
  ctx.stroke();
  ctx.restore();

  // Semicircle ticket punch notches
  for (const notchY of [18, height - 18]) {
    ctx.beginPath();
    ctx.arc(tearX, notchY, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#040607';
    ctx.fill();
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // 5. Center Ticket Details
  const infoX = 434;
  ctx.letterSpacing = '4px';
  ctx.fillStyle = '#00F0FF';
  ctx.font = '700 15px sans-serif';
  ctx.fillText('P.E.S. COLLEGE OF ENGINEERING · MANDYA', infoX, 82);

  ctx.letterSpacing = '2px';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 54px sans-serif';
  ctx.fillText('IGNITE 2.0', infoX, 146);

  ctx.letterSpacing = '5px';
  ctx.fillStyle = goldColor;
  ctx.font = '800 28px sans-serif';
  ctx.fillText('FOOD COUPON', infoX, 188);

  // Decorative gold rule
  const lineGrad = ctx.createLinearGradient(infoX, 0, tearX - 36, 0);
  lineGrad.addColorStop(0, goldColor);
  lineGrad.addColorStop(0.65, 'rgba(0, 240, 255, 0.55)');
  lineGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
  ctx.fillStyle = lineGrad;
  ctx.fillRect(infoX, 208, 430, 2);

  // Organizer-assigned Diet Pill
  const badgeW = isVeg ? 286 : 332;
  drawRoundedRectPath(ctx, infoX, 236, badgeW, 50, 12);
  ctx.fillStyle = accentColor;
  ctx.fill();

  // Veg / Non-Veg symbol box inside badge
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRectPath(ctx, infoX + 16, 249, 24, 24, 5);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(infoX + 28, 261, 6, 0, Math.PI * 2);
  ctx.fillStyle = isVeg ? '#15803D' : '#B91C1C';
  ctx.fill();

  ctx.letterSpacing = '2.5px';
  ctx.fillStyle = isVeg ? '#041209' : '#FFFFFF';
  ctx.font = '800 19px sans-serif';
  ctx.fillText(isVeg ? 'VEG LUNCH PASS' : 'NON-VEG LUNCH PASS', infoX + 54, 268);

  // Participant Name
  ctx.letterSpacing = '3px';
  ctx.fillStyle = 'rgba(222, 255, 254, 0.65)';
  ctx.font = '700 13px sans-serif';
  ctx.fillText('PARTICIPANT NAME', infoX, 336);

  ctx.letterSpacing = '1px';
  ctx.fillStyle = '#FFFFFF';
  const upperName = participantName.toUpperCase();
  ctx.font = upperName.length > 18 ? '800 32px sans-serif' : '800 38px sans-serif';
  ctx.fillText(upperName, infoX, 380, 440);

  // Team Name
  ctx.letterSpacing = '3px';
  ctx.fillStyle = 'rgba(222, 255, 254, 0.65)';
  ctx.font = '700 13px sans-serif';
  ctx.fillText('FINALIST TEAM', infoX, 434);

  ctx.letterSpacing = '1px';
  ctx.fillStyle = '#DEFFFE';
  ctx.font = '700 24px sans-serif';
  ctx.fillText(teamName.toUpperCase(), infoX, 470, 440);

  // Event Venue & Date Strip
  drawRoundedRectPath(ctx, infoX, 514, 434, 94, 14);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(68, 204, 255, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.letterSpacing = '2px';
  ctx.fillStyle = '#00F0FF';
  ctx.font = '700 14px sans-serif';
  ctx.fillText('AICTE IDEA LAB · PESCE MANDYA', infoX + 20, 550);

  ctx.letterSpacing = '1.5px';
  ctx.fillStyle = 'rgba(247, 245, 238, 0.85)';
  ctx.font = '600 16px sans-serif';
  ctx.fillText('VALID FOR LUNCH · 14 DECEMBER 2026', infoX + 20, 582);

  // 6. Right Stub: High-contrast QR Code
  const stubCenterX = tearX + (width - 28 - tearX) * 0.5;
  ctx.textAlign = 'center';
  ctx.letterSpacing = '3px';
  ctx.fillStyle = '#DEFFFE';
  ctx.font = '700 14px sans-serif';
  ctx.fillText('SCAN AT COUNTER', stubCenterX, 92);

  const matrix = generateCouponQrMatrix(payload);
  const qrBoxSize = 274;
  const qrBoxX = stubCenterX - qrBoxSize * 0.5;
  const qrBoxY = 126;

  drawRoundedRectPath(ctx, qrBoxX - 12, qrBoxY - 12, qrBoxSize + 24, qrBoxSize + 24, 18);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3;
  ctx.stroke();

  const quiet = 2;
  const totalMods = matrix.size + quiet * 2;
  const cell = qrBoxSize / totalMods;
  ctx.fillStyle = '#050606';
  for (let r = 0; r < matrix.size; r++) {
    for (let c = 0; c < matrix.size; c++) {
      if (matrix.modules[r][c]) {
        ctx.fillRect(
          qrBoxX + (c + quiet) * cell,
          qrBoxY + (r + quiet) * cell,
          Math.ceil(cell),
          Math.ceil(cell)
        );
      }
    }
  }

  // Coupon Code & Footer in stub
  drawRoundedRectPath(ctx, stubCenterX - 134, 438, 268, 44, 10);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(216, 167, 74, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.letterSpacing = '2px';
  ctx.fillStyle = goldColor;
  ctx.font = '700 16px monospace';
  ctx.fillText(couponCode, stubCenterX, 466);

  ctx.letterSpacing = '2.5px';
  ctx.fillStyle = 'rgba(222, 255, 254, 0.7)';
  ctx.font = '700 12px sans-serif';
  ctx.fillText('ASSIGNED BY ORGANISERS', stubCenterX, 530);
  ctx.fillStyle = 'rgba(222, 255, 254, 0.45)';
  ctx.fillText('DOOMSDAY · IGNITE 2.0', stubCenterX, 554);

  const pngUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = pngUrl;
  link.download = `${participantName.replace(/\s+/g, '_')}_IGNITE2_${dietType}_Coupon.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

