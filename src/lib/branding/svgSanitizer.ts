const ALLOWED_SVG_TAGS = new Set([
  'svg',
  'g',
  'path',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'defs',
  'lineargradient',
  'radialgradient',
  'stop',
  'clippath',
  'title',
  'desc',
]);

const ALLOWED_ATTRS = new Set([
  'viewbox',
  'width',
  'height',
  'xmlns',
  'id',
  'd',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'points',
  'fill',
  'fill-opacity',
  'fill-rule',
  'clip-rule',
  'stroke',
  'stroke-width',
  'stroke-opacity',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-miterlimit',
  'stroke-dasharray',
  'stroke-dashoffset',
  'opacity',
  'transform',
  'offset',
  'stop-color',
  'stop-opacity',
  'gradientunits',
  'gradienttransform',
  'clip-path',
]);

function hasUnsafeCssOrUrl(value: string): boolean {
  const normalized = value.replace(/[\u0000-\u001F\s]+/g, '').toLowerCase();
  if (
    normalized.includes('javascript:') ||
    normalized.includes('vbscript:') ||
    normalized.includes('data:text/html') ||
    normalized.includes('expression(')
  ) {
    return true;
  }
  // Allow only internal fragment references url(#id), block external url(http...) or data:...
  const urlMatches = value.match(/url\s*\(([^)]+)\)/gi);
  if (urlMatches) {
    for (const m of urlMatches) {
      const inner = m.slice(m.indexOf('(') + 1, -1).trim().replace(/^['"]|['"]$/g, '');
      if (!inner.startsWith('#')) {
        return true;
      }
    }
  }
  return false;
}

function sanitizeNodeTree(element: Element): void {
  const children = Array.from(element.children);
  for (const child of children) {
    const tag = child.tagName.toLowerCase();
    if (!ALLOWED_SVG_TAGS.has(tag)) {
      child.remove();
      continue;
    }

    // Strip disallowed or unsafe attributes
    for (const attr of Array.from(child.attributes)) {
      const nameLower = attr.name.toLowerCase();
      if (nameLower.startsWith('on') || !ALLOWED_ATTRS.has(nameLower)) {
        child.removeAttribute(attr.name);
        continue;
      }
      if (hasUnsafeCssOrUrl(attr.value)) {
        child.removeAttribute(attr.name);
      }
    }

    sanitizeNodeTree(child);
  }
}

export interface SanitizedSvgResult {
  sanitizedSvg: string;
  dataUrl: string;
  aspectRatio: number;
}

export function sanitizeSvgContent(rawSvg: string): SanitizedSvgResult {
  if (!rawSvg || rawSvg.length > 2_500_000) {
    throw new Error('SVG file is empty or exceeds maximum supported size.');
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(rawSvg, 'image/svg+xml');
  const parserError = doc.querySelector('parsererror');
  if (parserError) {
    throw new Error('Invalid SVG markup.');
  }

  const root = doc.documentElement;
  if (!root || root.tagName.toLowerCase() !== 'svg') {
    throw new Error('Uploaded file does not contain a valid <svg> root element.');
  }

  // Sanitize root attributes
  for (const attr of Array.from(root.attributes)) {
    const nameLower = attr.name.toLowerCase();
    if (nameLower.startsWith('on') || !ALLOWED_ATTRS.has(nameLower)) {
      root.removeAttribute(attr.name);
    } else if (hasUnsafeCssOrUrl(attr.value)) {
      root.removeAttribute(attr.name);
    }
  }

  sanitizeNodeTree(root);

  // Determine aspect ratio from viewBox or width/height
  let vbW = 100;
  let vbH = 100;
  const viewBox = root.getAttribute('viewBox');
  if (viewBox) {
    const parts = viewBox
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      vbW = parts[2];
      vbH = parts[3];
    }
  } else {
    const wAttr = parseFloat(root.getAttribute('width') ?? '');
    const hAttr = parseFloat(root.getAttribute('height') ?? '');
    if (Number.isFinite(wAttr) && Number.isFinite(hAttr) && wAttr > 0 && hAttr > 0) {
      vbW = wAttr;
      vbH = hAttr;
      root.setAttribute('viewBox', `0 0 ${wAttr} ${hAttr}`);
    } else {
      root.setAttribute('viewBox', '0 0 100 100');
    }
  }

  root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  // Ensure explicit intrinsic render dimensions for crisp canvas drawImage
  const normW = 512;
  const normH = Math.max(64, Math.round((512 * vbH) / vbW));
  root.setAttribute('width', String(normW));
  root.setAttribute('height', String(normH));

  const serializer = new XMLSerializer();
  const sanitizedSvg = serializer.serializeToString(root);
  const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sanitizedSvg)}`;

  return {
    sanitizedSvg,
    dataUrl,
    aspectRatio: Math.max(0.15, Math.min(8, vbW / vbH)),
  };
}

export interface ProcessedImageUpload {
  dataUrl: string;
  mimeType: string;
  filename: string;
  aspectRatio: number;
  sanitizedSvg?: string;
}

export async function processUploadedLogoFile(
  file: File
): Promise<ProcessedImageUpload> {
  const MAX_BYTES = 5 * 1024 * 1024;
  if (file.size > MAX_BYTES) {
    throw new Error('Logo file exceeds 5 MB limit.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const isSvg = file.type === 'image/svg+xml' || ext === 'svg';

  if (isSvg) {
    const text = await file.text();
    const res = sanitizeSvgContent(text);
    return {
      dataUrl: res.dataUrl,
      mimeType: 'image/svg+xml',
      filename: file.name,
      aspectRatio: res.aspectRatio,
      sanitizedSvg: res.sanitizedSvg,
    };
  }

  const allowedRaster = ['image/png', 'image/jpeg', 'image/webp'];
  const allowedExts = ['png', 'jpg', 'jpeg', 'webp'];
  if (!allowedRaster.includes(file.type) && !allowedExts.includes(ext)) {
    throw new Error('Unsupported format. Please upload PNG, SVG, WebP, or JPG.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  // Load into an HTMLImageElement to measure aspect ratio and cap oversize textures at 1024px
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode uploaded image.'));
    el.src = rawDataUrl;
  });

  const w = Math.max(1, img.naturalWidth);
  const h = Math.max(1, img.naturalHeight);
  const aspectRatio = Math.max(0.15, Math.min(8, w / h));

  const maxDim = 1024;
  if (w > maxDim || h > maxDim) {
    const scale = maxDim / Math.max(w, h);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const outType =
        file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
      return {
        dataUrl: canvas.toDataURL(outType, 0.92),
        mimeType: outType,
        filename: file.name,
        aspectRatio,
      };
    }
  }

  return {
    dataUrl: rawDataUrl,
    mimeType: file.type || (ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : `image/${ext}`),
    filename: file.name,
    aspectRatio,
  };
}
