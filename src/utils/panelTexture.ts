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
  'view-participants': { mode: 'contain-wide', focalX: 0.5, focalY: 0.34, zoom: 1.0 },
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

/**
 * Renders each background-removed transparent organiser logo onto the 3D tunnel canvas,
 * while framing the wide PESCE college header inside an opaque dark obsidian-emerald
 * plaque strictly inside the tunnel so light typography stays crisp over glowing tunnel rings.
 */
export function createOrganiserPanelTexture(
  spec: OrganiserPanelSpec,
  maxAnisotropy: number
): { texture: CanvasTexture; canvas: HTMLCanvasElement } {
  const isWideHeader = spec.id === 'pesce-header';
  const baseH = isWideHeader ? 560 : 420;
  const clampedAspect = Math.min(4.6, Math.max(1.25, spec.aspect || 1.8));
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

    ctx.clearRect(0, 0, w, h);

    if (isWideHeader) {
      // Appropriate dark obsidian-emerald architectural backdrop strictly for the tunnel college header
      const inset = 14;
      const radius = 26;
      const bw = w - inset * 2;
      const bh = h - inset * 2;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(inset, inset, bw, bh, radius);
      ctx.clip();

      const baseGrad = ctx.createLinearGradient(0, inset, 0, h - inset);
      baseGrad.addColorStop(0, 'rgba(5, 11, 8, 0.98)');
      baseGrad.addColorStop(0.5, 'rgba(7, 17, 12, 0.99)');
      baseGrad.addColorStop(1, 'rgba(4, 9, 6, 0.98)');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(inset, inset, bw, bh);

      const radialGlow = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        h * 0.1,
        w * 0.5,
        h * 0.5,
        w * 0.48
      );
      radialGlow.addColorStop(0, 'rgba(14, 42, 27, 0.52)');
      radialGlow.addColorStop(1, 'rgba(4, 8, 6, 0)');
      ctx.fillStyle = radialGlow;
      ctx.fillRect(inset, inset, bw, bh);

      ctx.restore();

      // Subtle inner hairline rim for clean legibility against tunnel ribs
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(inset + 2, inset + 2, bw - 4, bh - 4, radius - 2);
      ctx.strokeStyle = 'rgba(216, 167, 74, 0.34)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
      const padH = isWideHeader ? 44 : 36;
      const padV = isWideHeader ? 34 : 32;
      const availW = w - padH * 2;
      const availH = h - padV * 2;
      const scale = Math.min(availW / logoImg.naturalWidth, availH / logoImg.naturalHeight);
      const dw = logoImg.naturalWidth * scale;
      const dh = logoImg.naturalHeight * scale;
      const dx = (w - dw) / 2;
      const dy = (h - dh) / 2;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(logoImg, dx, dy, dw, dh);
    }
  };

  const cached = loadCachedImage(spec.logoSrc, (loadedImg) => {
    draw(loadedImg);
    texture.needsUpdate = true;
  });
  draw(cached);
  texture.needsUpdate = true;

  return { texture, canvas };
}
