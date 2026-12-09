import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';

export interface PanelLabelSpec {
  id?: string;
  title: string;
  accentHex: string;
  bgPrimaryHex?: string;
  bgSecondaryHex?: string;
  textHex?: string;
  imageSrc?: string;
  aspect: number; // panel world width / height (iw / ih)
}

interface HeroCropConfig {
  mode: 'cover' | 'contain-wide';
  focalX: number; // 0..1
  focalY: number; // 0..1
  zoom: number;
}

// Bespoke per-character framing so every hero is heroically visible inside the dark full-bleed square
const HERO_CROP_BY_ID: Record<string, HeroCropConfig> = {
  'participant-details': { mode: 'cover', focalX: 0.5, focalY: 0.16, zoom: 1.24 },
  'event-timeline': { mode: 'cover', focalX: 0.5, focalY: 0.24, zoom: 1.1 },
  'assigned-volunteers': { mode: 'cover', focalX: 0.5, focalY: 0.2, zoom: 1.06 },
  'food-coupons': { mode: 'cover', focalX: 0.52, focalY: 0.26, zoom: 1.14 },
  'judges-panel': { mode: 'cover', focalX: 0.47, focalY: 0.6, zoom: 1.18 },
  'pitching-slots': { mode: 'cover', focalX: 0.5, focalY: 0.48, zoom: 1.06 },
  'help-desk': { mode: 'contain-wide', focalX: 0.5, focalY: 0.34, zoom: 1.0 },
};

const imageCache = new Map<string, HTMLImageElement>();

function loadCachedImage(src: string, onLoad: (img: HTMLImageElement) => void): HTMLImageElement | null {
  const existing = imageCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return existing;
  }

  const img = existing ?? new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    imageCache.set(src, img);
    onLoad(img);
  };
  if (!existing) {
    imageCache.set(src, img);
    img.src = src;
  }
  return null;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

/**
 * Draws a 100% SOLID OPAQUE Avengers section square card with full-clarity artwork,
 * zero lines across the image, and crisp Oswald title typography near the bottom edge.
 */
export function drawPanelLabelCanvas(
  canvas: HTMLCanvasElement,
  spec: PanelLabelSpec,
  heroImage?: HTMLImageElement | null
): void {
  const baseH = 840;
  const clampedAspect = Math.min(1.5, Math.max(0.7, spec.aspect || 1));
  const width = Math.round(baseH * clampedAspect);
  const height = baseH;

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 100% solid opaque obsidian base (#040505)
  ctx.fillStyle = '#040505';
  ctx.fillRect(0, 0, width, height);

  const img = heroImage ?? (spec.imageSrc ? imageCache.get(spec.imageSrc) : null);
  const crop = (spec.id && HERO_CROP_BY_ID[spec.id]) || {
    mode: 'cover' as const,
    focalX: 0.5,
    focalY: 0.3,
    zoom: 1.05,
  };

  if (img && img.complete && img.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.clip();

    if (crop.mode === 'contain-wide') {
      // Wide Avengers Help Desk squad: fit cleanly in upper/middle frame with solid deep obsidian below
      const drawW = width;
      const drawH = (img.naturalHeight / img.naturalWidth) * drawW;
      const drawY = Math.round(height * 0.42 - drawH * 0.5);
      ctx.drawImage(img, 0, Math.max(0, drawY), drawW, drawH);

      // Smooth feather only along the bottom edge of the wide image into the solid footer band
      const botEdge = Math.max(0, drawY) + drawH;
      if (botEdge < height) {
        const botFade = ctx.createLinearGradient(0, botEdge - 36, 0, botEdge + 6);
        botFade.addColorStop(0, 'rgba(4, 5, 5, 0)');
        botFade.addColorStop(1, 'rgba(4, 5, 5, 1)');
        ctx.fillStyle = botFade;
        ctx.fillRect(0, botEdge - 36, width, 44);
      }
    } else {
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = width / height;
      let drawW = width;
      let drawH = height;

      if (imgRatio > boxRatio) {
        drawH = height * crop.zoom;
        drawW = drawH * imgRatio;
      } else {
        drawW = width * crop.zoom;
        drawH = drawW / imgRatio;
      }

      const maxShiftX = Math.max(0, drawW - width);
      const maxShiftY = Math.max(0, drawH - height);
      const offsetX = -maxShiftX * crop.focalX;
      const offsetY = -maxShiftY * crop.focalY;

      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    }

    // Clean legibility vignette at bottom band (keeps upper hero crisp while reserving bottom edge clear of EXPLORE button)
    const footerStart = height * 0.60;
    const footerGrad = ctx.createLinearGradient(0, footerStart, 0, height);
    footerGrad.addColorStop(0, 'rgba(4, 5, 5, 0)');
    footerGrad.addColorStop(0.48, 'rgba(4, 5, 5, 0.78)');
    footerGrad.addColorStop(1, 'rgba(4, 5, 5, 0.96)');
    ctx.fillStyle = footerGrad;
    ctx.fillRect(0, footerStart, width, height - footerStart);

    ctx.restore();
  }

  // Condensed Oswald bold uppercase heading positioned strictly above the bottom EXPLORE button clearance zone
  const padX = Math.round(width * 0.08);
  const maxTextWidth = width - padX * 2;
  const upperTitle = spec.title.toUpperCase();
  let titleFontSize = Math.round(Math.min(width * 0.078, height * 0.074));
  ctx.font = `700 ${titleFontSize}px "Oswald", sans-serif`;
  let titleLines = wrapText(ctx, upperTitle, maxTextWidth, 2);

  while (
    titleFontSize > 28 &&
    titleLines.some((line) => ctx.measureText(line).width > maxTextWidth)
  ) {
    titleFontSize -= 4;
    ctx.font = `700 ${titleFontSize}px "Oswald", sans-serif`;
    titleLines = wrapText(ctx, upperTitle, maxTextWidth, 2);
  }

  const lineHeight = Math.round(titleFontSize * 1.12);
  const blockHeight = titleLines.length * lineHeight;
  const startY = Math.round(height * 0.72 - blockHeight / 2);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#F7F5EE';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.98)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 3;

  titleLines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * lineHeight);
  });

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
}

export function createPanelLabelTexture(
  spec: PanelLabelSpec,
  maxAnisotropy: number
): { texture: CanvasTexture; canvas: HTMLCanvasElement } {
  const canvas = document.createElement('canvas');
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = Math.min(16, Math.max(1, maxAnisotropy));

  const cached = spec.imageSrc
    ? loadCachedImage(spec.imageSrc, (loadedImg) => {
        drawPanelLabelCanvas(canvas, spec, loadedImg);
        texture.needsUpdate = true;
      })
    : null;

  drawPanelLabelCanvas(canvas, spec, cached);
  texture.needsUpdate = true;
  return { texture, canvas };
}

export function refreshPanelLabelTexture(
  canvas: HTMLCanvasElement,
  texture: CanvasTexture,
  spec: PanelLabelSpec
): void {
  const cached = spec.imageSrc
    ? loadCachedImage(spec.imageSrc, (loadedImg) => {
        drawPanelLabelCanvas(canvas, spec, loadedImg);
        texture.needsUpdate = true;
      })
    : null;

  drawPanelLabelCanvas(canvas, spec, cached);
  texture.needsUpdate = true;
}

export interface OrganiserPanelSpec {
  id?: string;
  logoSrc: string;
  name: string;
  subtitle: string;
  cardBg?: string;
  accentHex?: string;
  aspect: number; // natural width / height ratio for each organiser panel
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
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

/**
 * Mounts each untouched original organiser logo / college header onto a cohesive,
 * non-awkward architectural rounded plaque matched to the logo's native backdrop.
 */
export function createOrganiserPanelTexture(
  spec: OrganiserPanelSpec,
  maxAnisotropy: number
): { texture: CanvasTexture; canvas: HTMLCanvasElement } {
  const isWideHeader = spec.id === 'pesce-header';
  const baseH = isWideHeader ? 320 : 420;
  const clampedAspect = Math.min(4.4, Math.max(1.25, spec.aspect || 1.8));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(baseH * clampedAspect);
  canvas.height = baseH;

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = Math.min(16, Math.max(1, maxAnisotropy));

  const draw = (logoImg?: HTMLImageElement | null) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const cardBg = spec.cardBg || '#FFFFFF';
    const isDarkPlaque = spec.id === 'ennovate';
    const noColorHighlight = spec.id === 'iic-pesce';

    ctx.clearRect(0, 0, w, h);

    // Outer subtle bezel pad so perimeter travelling light sits crisply along the rounded edge
    const pad = 8;
    const cardX = pad;
    const cardY = pad;
    const cardW = w - pad * 2;
    const cardH = h - pad * 2;
    const cornerR = Math.round(h * 0.09);

    ctx.save();
    traceRoundedRect(ctx, cardX, cardY, cardW, cardH, cornerR);
    ctx.clip();

    // Exact matched native card surface (zero boxed sticker contrast)
    ctx.fillStyle = cardBg;
    ctx.fillRect(cardX, cardY, cardW, cardH);

    // Subtle soft depth gradient inside architectural plaque (skipped tint on IIC-PESCE)
    if (!isDarkPlaque && !noColorHighlight) {
      const sheen = ctx.createLinearGradient(0, cardY, 0, cardY + cardH);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
      sheen.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
      sheen.addColorStop(1, 'rgba(6, 19, 13, 0.04)');
      ctx.fillStyle = sheen;
      ctx.fillRect(cardX, cardY, cardW, cardH);
    }

    // Draw the exact untouched original logo / college header centered inside clean margins
    if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
      const padH = isWideHeader ? 24 : 34;
      const padV = isWideHeader ? 18 : 30;
      const availW = cardW - padH * 2;
      const availH = cardH - padV * 2;
      const scale = Math.min(availW / logoImg.naturalWidth, availH / logoImg.naturalHeight);
      const dw = logoImg.naturalWidth * scale;
      const dh = logoImg.naturalHeight * scale;
      const dx = (w - dw) / 2;
      const dy = (h - dh) / 2;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(logoImg, dx, dy, dw, dh);
    }

    ctx.restore();

    // Clean refined inner border frame
    ctx.save();
    traceRoundedRect(ctx, cardX + 1, cardY + 1, cardW - 2, cardH - 2, cornerR);
    ctx.strokeStyle = isDarkPlaque
      ? 'rgba(216, 167, 74, 0.35)'
      : noColorHighlight
        ? 'rgba(220, 226, 222, 0.9)'
        : 'rgba(6, 19, 13, 0.14)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  };

  const cached = loadCachedImage(spec.logoSrc, (loadedImg) => {
    draw(loadedImg);
    texture.needsUpdate = true;
  });
  draw(cached);
  texture.needsUpdate = true;

  return { texture, canvas };
}
