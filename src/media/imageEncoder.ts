import type { GravityDockAPI, TRImage } from '@gravitydock/types';
import type { MediaRef } from '../types';

const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) {
            c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
        }
        table[n] = c >>> 0;
    }
    return table;
})();

function crc32(bytes: Uint8Array): number {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
        c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
}

function adler32(bytes: Uint8Array): number {
    let a = 1;
    let b = 0;
    for (let i = 0; i < bytes.length; i++) {
        a = (a + bytes[i]) % 65521;
        b = (b + a) % 65521;
    }
    return ((b << 16) | a) >>> 0;
}

function uint32BE(val: number): Uint8Array {
    return new Uint8Array([
        (val >>> 24) & 0xff,
        (val >>> 16) & 0xff,
        (val >>> 8) & 0xff,
        val & 0xff
    ]);
}

function makePngChunk(type: string, data: Uint8Array): Uint8Array {
    const chunk = new Uint8Array(12 + data.length);
    chunk.set(uint32BE(data.length), 0);
    for (let i = 0; i < 4; i++) {
        chunk[4 + i] = type.charCodeAt(i);
    }
    chunk.set(data, 8);
    const crcVal = crc32(chunk.subarray(4, 8 + data.length));
    chunk.set(uint32BE(crcVal), 8 + data.length);
    return chunk;
}

function deflateStored(raw: Uint8Array): Uint8Array {
    const maxBlock = 65535;
    const blockCount = Math.max(1, Math.ceil(raw.length / maxBlock));
    const out = new Uint8Array(2 + raw.length + blockCount * 5 + 4);
    let pos = 0;
    out[pos++] = 0x78;
    out[pos++] = 0x01;

    for (let i = 0; i < blockCount; i++) {
        const start = i * maxBlock;
        const end = Math.min(raw.length, start + maxBlock);
        const len = end - start;
        const isLast = i === blockCount - 1 ? 1 : 0;
        out[pos++] = isLast;
        out[pos++] = len & 0xff;
        out[pos++] = (len >>> 8) & 0xff;
        const nlen = (~len) & 0xffff;
        out[pos++] = nlen & 0xff;
        out[pos++] = (nlen >>> 8) & 0xff;
        out.set(raw.subarray(start, end), pos);
        pos += len;
    }

    out.set(uint32BE(adler32(raw)), pos);
    return out;
}

function bytesToBase64(bytes: Uint8Array): string {
    if (typeof btoa === 'function') {
        const chunkSize = 0x8000;
        const parts: string[] = [];
        for (let i = 0; i < bytes.length; i += chunkSize) {
            const sub = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
            parts.push(String.fromCharCode.apply(null, sub as unknown as number[]));
        }
        return btoa(parts.join(''));
    }
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    const parts: string[] = [];
    for (let i = 0; i < bytes.length; i += 3) {
        const b0 = bytes[i];
        const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
        const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
        parts.push(
            chars[b0 >>> 2] +
            chars[((b0 & 3) << 4) | (b1 >>> 4)] +
            (i + 1 < bytes.length ? chars[((b1 & 15) << 2) | (b2 >>> 6)] : '=') +
            (i + 2 < bytes.length ? chars[b2 & 63] : '=')
        );
    }
    return parts.join('');
}

function resolveTypedView(data: unknown, dtype: string, count: number): ArrayLike<number> {
    if (!data) return new Uint8Array(0);
    if (data instanceof ArrayBuffer) {
        if (dtype === 'uint16' && data.byteLength >= count * 2) return new Uint16Array(data, 0, count);
        if (dtype === 'int16' && data.byteLength >= count * 2) return new Int16Array(data, 0, count);
        if (dtype === 'int32' && data.byteLength >= count * 4) return new Int32Array(data, 0, count);
        if (dtype === 'float32' && data.byteLength >= count * 4) return new Float32Array(data, 0, count);
        if (dtype === 'float64' && data.byteLength >= count * 8) return new Float64Array(data, 0, count);
        return new Uint8Array(data);
    }
    if (ArrayBuffer.isView(data)) {
        const viewName = data.constructor?.name;
        if (viewName === 'Uint8Array' || data instanceof Uint8Array) {
            const bytes = data as Uint8Array;
            if (dtype === 'uint16' && bytes.byteLength >= count * 2) {
                return new Uint16Array(bytes.buffer, bytes.byteOffset, count);
            }
            if (dtype === 'int16' && bytes.byteLength >= count * 2) {
                return new Int16Array(bytes.buffer, bytes.byteOffset, count);
            }
            if (dtype === 'int32' && bytes.byteLength >= count * 4) {
                return new Int32Array(bytes.buffer, bytes.byteOffset, count);
            }
            if (dtype === 'float32' && bytes.byteLength >= count * 4) {
                return new Float32Array(bytes.buffer, bytes.byteOffset, count);
            }
            if (dtype === 'float64' && bytes.byteLength >= count * 8) {
                return new Float64Array(bytes.buffer, bytes.byteOffset, count);
            }
        }
        return data as unknown as ArrayLike<number>;
    }
    if (typeof data === 'object') {
        return data as ArrayLike<number>;
    }
    return new Uint8Array(0);
}

function normalizePixelToByte(val: number, dtype: string, range?: [number, number]): number {
    if (range && range[1] > range[0]) {
        const t = (val - range[0]) / (range[1] - range[0]);
        return Math.max(0, Math.min(255, Math.round(t * 255)));
    }
    if (dtype === 'float32' || dtype === 'float64') {
        const clamped = Math.max(0, Math.min(1, val));
        return Math.round(clamped * 255);
    }
    if (dtype === 'uint16') {
        return Math.max(0, Math.min(255, Math.round(val / 257)));
    }
    return Math.max(0, Math.min(255, Math.round(val)));
}

export function trImageToPngDataUrl(img: TRImage): string {
    const srcW = Math.max(1, Math.floor(img.width));
    const srcH = Math.max(1, Math.floor(img.height));
    const channels = img.channels || 4;
    const dtype = img.dtype || 'uint8';
    const range = Array.isArray(img.range) && img.range.length === 2 ? img.range : undefined;

    const typedView = resolveTypedView(img.data, dtype, srcW * srcH * channels);

    // Downsample oversized images to fit within 1600x1080 for fast rendering & compact serialization
    const maxW = 1600;
    const maxH = 1080;
    const scale = Math.min(1, maxW / srcW, maxH / srcH);
    const width = Math.max(1, Math.round(srcW * scale));
    const height = Math.max(1, Math.round(srcH * scale));

    const rgba = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++) {
        const sy = Math.min(srcH - 1, Math.floor((y * srcH) / height));
        for (let x = 0; x < width; x++) {
            const sx = Math.min(srcW - 1, Math.floor((x * srcW) / width));
            const srcIdx = (sy * srcW + sx) * channels;
            const dstIdx = (y * width + x) * 4;

            if (channels === 1) {
                const v = normalizePixelToByte(typedView[srcIdx] ?? 0, dtype, range);
                rgba[dstIdx] = v;
                rgba[dstIdx + 1] = v;
                rgba[dstIdx + 2] = v;
                rgba[dstIdx + 3] = 255;
            } else if (channels === 2) {
                const v = normalizePixelToByte(typedView[srcIdx] ?? 0, dtype, range);
                const a = normalizePixelToByte(typedView[srcIdx + 1] ?? 255, dtype, range);
                rgba[dstIdx] = v;
                rgba[dstIdx + 1] = v;
                rgba[dstIdx + 2] = v;
                rgba[dstIdx + 3] = a;
            } else if (channels === 3) {
                rgba[dstIdx] = normalizePixelToByte(typedView[srcIdx] ?? 0, dtype, range);
                rgba[dstIdx + 1] = normalizePixelToByte(typedView[srcIdx + 1] ?? 0, dtype, range);
                rgba[dstIdx + 2] = normalizePixelToByte(typedView[srcIdx + 2] ?? 0, dtype, range);
                rgba[dstIdx + 3] = 255;
            } else {
                rgba[dstIdx] = normalizePixelToByte(typedView[srcIdx] ?? 0, dtype, range);
                rgba[dstIdx + 1] = normalizePixelToByte(typedView[srcIdx + 1] ?? 0, dtype, range);
                rgba[dstIdx + 2] = normalizePixelToByte(typedView[srcIdx + 2] ?? 0, dtype, range);
                rgba[dstIdx + 3] = normalizePixelToByte(typedView[srcIdx + 3] ?? 255, dtype, range);
            }
        }
    }

    // Use native browser canvas compression when available (50x smaller than stored PNG)
    if (typeof document !== 'undefined' && typeof ImageData !== 'undefined') {
        try {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.putImageData(new ImageData(rgba, width, height), 0, 0);
                return canvas.toDataURL(channels === 3 || channels === 1 ? 'image/jpeg' : 'image/png', 0.9);
            }
        } catch {
            // Fall through to pure-JS PNG encoder
        }
    }

    const rowStride = 1 + width * 4;
    const raw = new Uint8Array(rowStride * height);
    for (let y = 0; y < height; y++) {
        const rowOffset = y * rowStride;
        raw[rowOffset] = 0;
        raw.set(rgba.subarray(y * width * 4, (y + 1) * width * 4), rowOffset + 1);
    }

    const ihdr = new Uint8Array(13);
    ihdr.set(uint32BE(width), 0);
    ihdr.set(uint32BE(height), 4);
    ihdr[8] = 8;
    ihdr[9] = 6;
    ihdr[10] = 0;
    ihdr[11] = 0;
    ihdr[12] = 0;

    const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
    const ihdrChunk = makePngChunk('IHDR', ihdr);
    const idatChunk = makePngChunk('IDAT', deflateStored(raw));
    const iendChunk = makePngChunk('IEND', new Uint8Array(0));

    const png = new Uint8Array(sig.length + ihdrChunk.length + idatChunk.length + iendChunk.length);
    let offset = 0;
    png.set(sig, offset); offset += sig.length;
    png.set(ihdrChunk, offset); offset += ihdrChunk.length;
    png.set(idatChunk, offset); offset += idatChunk.length;
    png.set(iendChunk, offset);

    return `data:image/png;base64,${bytesToBase64(png)}`;
}

function guessMimeFromPath(filePath: string): string {
    const ext = filePath.split('.').pop()?.toLowerCase() || '';
    switch (ext) {
        case 'jpg':
        case 'jpeg':
            return 'image/jpeg';
        case 'webp':
            return 'image/webp';
        case 'gif':
            return 'image/gif';
        case 'svg':
            return 'image/svg+xml';
        case 'png':
        default:
            return 'image/png';
    }
}

export async function resolveMediaRef(
    input: unknown,
    fallbackPath: unknown,
    api?: GravityDockAPI,
    alt?: string
): Promise<MediaRef | null> {
    if (input && typeof input === 'object') {
        const obj = input as any;
        if (obj.__image === 1 || (typeof obj.width === 'number' && typeof obj.height === 'number' && obj.data)) {
            return {
                kind: 'image-data-url',
                src: trImageToPngDataUrl(obj as TRImage),
                alt,
                width: obj.width,
                height: obj.height
            };
        }
        if (obj.type === 'core:svg' && typeof obj.content === 'string') {
            return { kind: 'svg', src: obj.content, alt };
        }
        if (obj.Render && typeof obj.Render === 'object' && obj.Render !== obj) {
            return resolveMediaRef(obj.Render, undefined, api, alt);
        }
        if (typeof obj.path === 'string' && obj.path.trim()) {
            return resolveMediaRef(obj.path, undefined, api, alt);
        }
    }

    const rawStr = typeof input === 'string' && input.trim()
        ? input.trim()
        : (typeof fallbackPath === 'string' && fallbackPath.trim() ? fallbackPath.trim() : '');

    if (!rawStr) return null;

    if (/^(?:<\?xml[\s\S]*?\?>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg\b/i.test(rawStr)) {
        const cleanedSvg = rawStr.replace(/^\s*<\?xml[\s\S]*?\?>\s*/i, '');
        return { kind: 'svg', src: cleanedSvg, alt };
    }

    if (rawStr.startsWith('data:') || rawStr.startsWith('http://') || rawStr.startsWith('https://')) {
        return { kind: 'url', src: rawStr, alt };
    }

    const cleanPath = rawStr.startsWith('file://') ? rawStr.slice(7) : rawStr;

    if (api?.fs?.readFile) {
        try {
            if (cleanPath.toLowerCase().endsWith('.svg')) {
                const svgText = await api.fs.readFile(cleanPath, 'utf8');
                if (typeof svgText === 'string' && svgText.includes('<svg')) {
                    return { kind: 'svg', src: svgText, alt };
                }
            }
            const fileBytes = await api.fs.readFile(cleanPath, null);
            if (fileBytes) {
                const u8 = fileBytes instanceof Uint8Array ? fileBytes : new Uint8Array(fileBytes);
                const mime = guessMimeFromPath(cleanPath);
                return {
                    kind: 'image-data-url',
                    src: `data:${mime};base64,${bytesToBase64(u8)}`,
                    alt
                };
            }
        } catch {
            // Fall back to file:// URL if fs.readFile fails
        }
    }

    return {
        kind: 'url',
        src: rawStr.startsWith('file://') ? rawStr : `file://${cleanPath}`,
        alt
    };
}
