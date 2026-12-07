import type {
    MediaRef,
    PosterArrowAnchor,
    PosterArrowHeadStyle,
    PosterArrowSpec,
    PosterCellSpec,
    PosterHorizontalAlign,
    PosterRowVerticalAlign,
    PosterSlideStyle,
    PosterSpaceDistribution,
    PosterVerticalAlign,
    PresentationThemeTokens
} from '../types';
import { escapeHtml, renderMarkdownToHtml } from '../markdown/parser';
import { isQueryRenderPayload, renderQueryPayloadToHtml } from '../renderer/queryRenderHtml';
import { getDimensionsForAspectRatio } from '../themes';
import { computePosterLayout, type PlacedCell, type PlacedRow } from './posterLayout';

function sanitizeCssValue(val: string | undefined): string {
    if (!val) return '';
    return val.replace(/[;{}<>]/g, '').trim();
}

function mapHAlignToFlex(align: PosterHorizontalAlign): string {
    if (align === 'center') return 'center';
    if (align === 'right') return 'flex-end';
    return 'flex-start';
}

function mapVAlignToFlex(align: PosterVerticalAlign | PosterRowVerticalAlign): string {
    if (align === 'center') return 'center';
    if (align === 'bottom') return 'flex-end';
    if (align === 'top') return 'flex-start';
    return 'stretch';
}

function applySvgFitAndAlign(
    svgMarkup: string,
    fit: 'contain' | 'cover',
    hAlign: PosterHorizontalAlign,
    vAlign: PosterVerticalAlign
): string {
    const x = hAlign === 'left' ? 'xMin' : hAlign === 'right' ? 'xMax' : 'xMid';
    const y = vAlign === 'top' ? 'YMin' : vAlign === 'bottom' ? 'YMax' : 'YMid';
    const mode = fit === 'cover' ? 'slice' : 'meet';
    const par = `${x}${y} ${mode}`;

    return svgMarkup.replace(/<svg\b([^>]*)>/i, (_match, attrs: string) => {
        if (/preserveAspectRatio\s*=/i.test(attrs)) {
            const updated = attrs.replace(/preserveAspectRatio\s*=\s*(['"])[^'"]*\1/i, `preserveAspectRatio='${par}'`);
            return `<svg${updated}>`;
        }
        return `<svg preserveAspectRatio='${par}'${attrs}>`;
    });
}

function renderPosterMedia(
    media: MediaRef | null | undefined,
    fit: 'contain' | 'cover',
    hAlign: PosterHorizontalAlign,
    vAlign: PosterVerticalAlign
): string {
    if (!media) return '';
    if (media.kind === 'svg') {
        const svgHtml = applySvgFitAndAlign(media.src, fit, hAlign, vAlign);
        return `<div class='pres-poster-media-svg'>${svgHtml}</div>`;
    }
    const alt = escapeHtml(media.alt || '');
    const imgStyle = `object-position:${hAlign} ${vAlign}`;
    return `<img class='pres-poster-media-img pres-poster-fit-${fit}' src='${escapeHtml(media.src)}' alt='${alt}' style='${imgStyle}' />`;
}

function buildContentTransform(cell: PosterCellSpec): string {
    const ox = cell.style?.offsetX ?? 0;
    const oy = cell.style?.offsetY ?? 0;
    if (ox === 0 && oy === 0) return '';
    return `transform:translate(${ox}px,${oy}px)`;
}

function getAnchorPoint(anchor: PosterArrowAnchor, w: number, h: number): { x: number; y: number } {
    switch (anchor) {
        case 'N': return { x: w / 2, y: 0 };
        case 'NE': return { x: w, y: 0 };
        case 'E': return { x: w, y: h / 2 };
        case 'SE': return { x: w, y: h };
        case 'S': return { x: w / 2, y: h };
        case 'SW': return { x: 0, y: h };
        case 'W': return { x: 0, y: h / 2 };
        case 'NW': return { x: 0, y: 0 };
    }
}

function getInwardNormal(anchor: PosterArrowAnchor): { x: number; y: number } {
    switch (anchor) {
        case 'N': return { x: 0, y: 1 };
        case 'S': return { x: 0, y: -1 };
        case 'W': return { x: 1, y: 0 };
        case 'E': return { x: -1, y: 0 };
        case 'NW': return { x: Math.SQRT1_2, y: Math.SQRT1_2 };
        case 'NE': return { x: -Math.SQRT1_2, y: Math.SQRT1_2 };
        case 'SW': return { x: Math.SQRT1_2, y: -Math.SQRT1_2 };
        case 'SE': return { x: -Math.SQRT1_2, y: -Math.SQRT1_2 };
    }
}

function normalizeVec(x: number, y: number): { x: number; y: number } {
    const len = Math.hypot(x, y);
    if (len < 1e-6) return { x: 1, y: 0 };
    return { x: x / len, y: y / len };
}

function renderArrowHead(
    style: PosterArrowHeadStyle,
    px: number,
    py: number,
    ux: number,
    uy: number,
    color: string,
    lineWidth: number
): { svg: string; pullback: number } {
    if (style === 'none') {
        return { svg: '', pullback: 0 };
    }
    const headSize = Math.max(10, lineWidth * 3.5);
    const halfW = headSize * 0.45;
    const nx = -uy;
    const ny = ux;
    const bx = px - ux * headSize;
    const by = py - uy * headSize;

    if (style === 'filled-arrow') {
        const pts = `${px.toFixed(2)},${py.toFixed(2)} ${(bx + nx * halfW).toFixed(2)},${(by + ny * halfW).toFixed(2)} ${(bx - nx * halfW).toFixed(2)},${(by - ny * halfW).toFixed(2)}`;
        return {
            svg: `<polygon points='${pts}' fill='${color}' />`,
            pullback: headSize * 0.75
        };
    }
    if (style === 'empty-arrow') {
        const pts = `${px.toFixed(2)},${py.toFixed(2)} ${(bx + nx * halfW).toFixed(2)},${(by + ny * halfW).toFixed(2)} ${(bx - nx * halfW).toFixed(2)},${(by - ny * halfW).toFixed(2)}`;
        return {
            svg: `<polygon points='${pts}' fill='none' stroke='${color}' stroke-width='${lineWidth}' stroke-linejoin='round' />`,
            pullback: headSize
        };
    }
    if (style === 'line-arrow') {
        const d = `M ${(bx + nx * halfW).toFixed(2)} ${(by + ny * halfW).toFixed(2)} L ${px.toFixed(2)} ${py.toFixed(2)} L ${(bx - nx * halfW).toFixed(2)} ${(by - ny * halfW).toFixed(2)}`;
        return {
            svg: `<path d='${d}' fill='none' stroke='${color}' stroke-width='${lineWidth}' stroke-linecap='round' stroke-linejoin='round' />`,
            pullback: lineWidth * 0.35
        };
    }
    if (style === 'disk') {
        const r = Math.max(4, lineWidth * 1.6);
        const cx = px - ux * r;
        const cy = py - uy * r;
        return {
            svg: `<circle cx='${cx.toFixed(2)}' cy='${cy.toFixed(2)}' r='${r.toFixed(2)}' fill='${color}' />`,
            pullback: r
        };
    }
    if (style === 'circle') {
        const r = Math.max(4, lineWidth * 1.6);
        const cx = px - ux * r;
        const cy = py - uy * r;
        return {
            svg: `<circle cx='${cx.toFixed(2)}' cy='${cy.toFixed(2)}' r='${r.toFixed(2)}' fill='none' stroke='${color}' stroke-width='${lineWidth}' />`,
            pullback: r * 2
        };
    }
    const mx = px - ux * headSize * 0.5;
    const my = py - uy * headSize * 0.5;
    const dw = halfW * 0.75;
    const pts = `${px.toFixed(2)},${py.toFixed(2)} ${(mx + nx * dw).toFixed(2)},${(my + ny * dw).toFixed(2)} ${bx.toFixed(2)},${by.toFixed(2)} ${(mx - nx * dw).toFixed(2)},${(my - ny * dw).toFixed(2)}`;
    return {
        svg: `<polygon points='${pts}' fill='${color}' />`,
        pullback: headSize * 0.5
    };
}

function getElbowAxis(anchor: PosterArrowAnchor, dx: number, dy: number): 'x' | 'y' {
    if (anchor === 'W' || anchor === 'E') return 'x';
    if (anchor === 'N' || anchor === 'S') return 'y';
    return Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
}

function renderPosterArrowSvg(
    arrow: PosterArrowSpec,
    cellW: number,
    cellH: number,
    theme: PresentationThemeTokens,
    transform: string
): string {
    const w = Math.max(4, cellW);
    const h = Math.max(4, cellH);
    const p0 = getAnchorPoint(arrow.start, w, h);
    const p1 = getAnchorPoint(arrow.end, w, h);
    const color = escapeHtml(sanitizeCssValue(arrow.lineColor) || theme.accentColor);
    const lineWidth = arrow.lineWidth !== undefined ? arrow.lineWidth : theme.posterArrowLineWidth;
    const boxStyle = transform ? ` style='${escapeHtml(transform)}'` : '';

    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const totalDist = Math.hypot(dx, dy);

    if (totalDist < 1) {
        return `<div class='pres-poster-arrow-box'${boxStyle}><svg class='pres-poster-arrow-svg' viewBox='0 0 ${w.toFixed(2)} ${h.toFixed(2)}' preserveAspectRatio='none'></svg></div>`;
    }

    let startTan: { x: number; y: number };
    let endTan: { x: number; y: number };
    let c1: { x: number; y: number } | undefined;
    let c2: { x: number; y: number } | undefined;
    let elbowPts: Array<{ x: number; y: number }> | undefined;

    if (arrow.curve === 'bezier') {
        const n0 = getInwardNormal(arrow.start);
        const n1 = getInwardNormal(arrow.end);
        const hx = Math.abs(dx) > 1 ? Math.abs(dx) * 0.45 : Math.min(w * 0.45, Math.abs(dy) * 0.35);
        const hy = Math.abs(dy) > 1 ? Math.abs(dy) * 0.45 : Math.min(h * 0.45, Math.abs(dx) * 0.35);
        c1 = { x: p0.x + n0.x * hx, y: p0.y + n0.y * hy };
        c2 = { x: p1.x + n1.x * hx, y: p1.y + n1.y * hy };
        startTan = normalizeVec(c1.x - p0.x, c1.y - p0.y);
        endTan = normalizeVec(p1.x - c2.x, p1.y - c2.y);
    } else if (arrow.curve === 'elbow') {
        const startAxis = getElbowAxis(arrow.start, dx, dy);
        const endAxis = getElbowAxis(arrow.end, dx, dy);
        const pts: Array<{ x: number; y: number }> = [p0];

        if (startAxis === 'x' && endAxis === 'x') {
            const mx = (p0.x + p1.x) / 2;
            pts.push({ x: mx, y: p0.y }, { x: mx, y: p1.y });
        } else if (startAxis === 'y' && endAxis === 'y') {
            const my = (p0.y + p1.y) / 2;
            pts.push({ x: p0.x, y: my }, { x: p1.x, y: my });
        } else if (startAxis === 'x' && endAxis === 'y') {
            pts.push({ x: p1.x, y: p0.y });
        } else {
            pts.push({ x: p0.x, y: p1.y });
        }
        pts.push(p1);

        const deduped: Array<{ x: number; y: number }> = [pts[0]];
        for (let i = 1; i < pts.length; i++) {
            const prev = deduped[deduped.length - 1];
            if (Math.hypot(pts[i].x - prev.x, pts[i].y - prev.y) > 0.5) {
                deduped.push(pts[i]);
            }
        }
        elbowPts = deduped.length >= 2 ? deduped : [p0, p1];
        startTan = normalizeVec(elbowPts[1].x - elbowPts[0].x, elbowPts[1].y - elbowPts[0].y);
        const last = elbowPts.length - 1;
        endTan = normalizeVec(elbowPts[last].x - elbowPts[last - 1].x, elbowPts[last].y - elbowPts[last - 1].y);
    } else {
        startTan = normalizeVec(dx, dy);
        endTan = startTan;
    }

    const startHead = renderArrowHead(arrow.startStyle, p0.x, p0.y, -startTan.x, -startTan.y, color, lineWidth);
    const endHead = renderArrowHead(arrow.endStyle, p1.x, p1.y, endTan.x, endTan.y, color, lineWidth);

    const maxPull = totalDist * 0.45;
    const startPull = Math.min(startHead.pullback, maxPull);
    const endPull = Math.min(endHead.pullback, maxPull);

    let pathD: string;
    if (arrow.curve === 'bezier' && c1 && c2) {
        const sx = p0.x + startTan.x * startPull;
        const sy = p0.y + startTan.y * startPull;
        const ex = p1.x - endTan.x * endPull;
        const ey = p1.y - endTan.y * endPull;
        pathD = `M ${sx.toFixed(2)} ${sy.toFixed(2)} C ${c1.x.toFixed(2)} ${c1.y.toFixed(2)}, ${c2.x.toFixed(2)} ${c2.y.toFixed(2)}, ${ex.toFixed(2)} ${ey.toFixed(2)}`;
    } else if (arrow.curve === 'elbow' && elbowPts) {
        const pts = elbowPts.map(pt => ({ ...pt }));
        const firstSegLen = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const sPull = Math.min(startHead.pullback, firstSegLen * 0.8);
        pts[0] = { x: pts[0].x + startTan.x * sPull, y: pts[0].y + startTan.y * sPull };

        const last = pts.length - 1;
        const lastSegLen = Math.hypot(pts[last].x - pts[last - 1].x, pts[last].y - pts[last - 1].y);
        const ePull = Math.min(endHead.pullback, lastSegLen * 0.8);
        pts[last] = { x: pts[last].x - endTan.x * ePull, y: pts[last].y - endTan.y * ePull };

        pathD = pts.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`).join(' ');
    } else {
        const sx = p0.x + startTan.x * startPull;
        const sy = p0.y + startTan.y * startPull;
        const ex = p1.x - endTan.x * endPull;
        const ey = p1.y - endTan.y * endPull;
        pathD = `M ${sx.toFixed(2)} ${sy.toFixed(2)} L ${ex.toFixed(2)} ${ey.toFixed(2)}`;
    }

    const lineStyle = arrow.lineStyle || theme.posterArrowLineStyle;
    const dashAttr = lineStyle === 'dashed'
        ? ` stroke-dasharray='${(lineWidth * 3).toFixed(1)} ${(lineWidth * 2).toFixed(1)}'`
        : lineStyle === 'dotted'
            ? ` stroke-dasharray='${lineWidth.toFixed(1)} ${(lineWidth * 1.8).toFixed(1)}'`
            : '';
    const capAttr = lineStyle === 'dotted' ? 'round' : 'butt';

    return `
        <div class='pres-poster-arrow-box'${boxStyle}>
            <svg class='pres-poster-arrow-svg' viewBox='0 0 ${w.toFixed(2)} ${h.toFixed(2)}' preserveAspectRatio='none'>
                <path d='${pathD}' fill='none' stroke='${color}' stroke-width='${lineWidth}' stroke-linecap='${capAttr}' stroke-linejoin='round'${dashAttr} />
                ${startHead.svg}
                ${endHead.svg}
            </svg>
        </div>
    `;
}

function renderCellContent(
    cell: PosterCellSpec,
    cellW: number,
    cellH: number,
    theme: PresentationThemeTokens
): string {
    const transform = buildContentTransform(cell);
    if (cell.kind === 'markdown') {
        const innerStyle = transform ? ` style='${escapeHtml(transform)}'` : '';
        return `<div class='pres-poster-cell-inner'${innerStyle}><div class='pres-poster-md'>${renderMarkdownToHtml(cell.markdown || '')}</div></div>`;
    }
    if (cell.kind === 'image') {
        const fit = cell.fit === 'cover' ? 'cover' : 'contain';
        const mediaHtml = renderPosterMedia(cell.media, fit, cell.horizontalAlign, cell.verticalAlign);
        const boxStyleParts = [
            `justify-content:${mapHAlignToFlex(cell.horizontalAlign)}`,
            `align-items:${mapVAlignToFlex(cell.verticalAlign)}`
        ];
        if (transform) boxStyleParts.push(transform);
        return `<div class='pres-poster-media-box' style='${escapeHtml(boxStyleParts.join(';'))}'>${mediaHtml}</div>`;
    }
    if (cell.kind === 'query') {
        if (cell.query && isQueryRenderPayload(cell.query)) {
            const innerStyle = transform ? ` style='${escapeHtml(transform)}'` : '';
            return `<div class='pres-poster-cell-inner'${innerStyle}><div class='pres-poster-query'>${renderQueryPayloadToHtml(cell.query)}</div></div>`;
        }
        return '';
    }
    if (cell.kind === 'arrow' && cell.arrow) {
        return renderPosterArrowSvg(cell.arrow, cellW, cellH, theme, transform);
    }
    return '';
}

function buildRowBgHtml(pr: PlacedRow, theme: PresentationThemeTokens): string {
    const s = pr.row.style || {};
    const bg = sanitizeCssValue(s.backgroundColor) || theme.posterRowBg;
    const borderWidth = s.borderWidth !== undefined ? s.borderWidth : theme.posterRowBorderWidth;
    const hasBg = Boolean(bg && bg !== 'transparent');
    const hasBorder = borderWidth > 0;
    if (!hasBg && !hasBorder) return '';

    const parts = [
        `top:${pr.y.toFixed(4)}%`,
        `height:${pr.height.toFixed(4)}%`
    ];
    if (hasBg) parts.push(`background:${bg}`);
    if (hasBorder) {
        parts.push(`border:${borderWidth}px solid ${sanitizeCssValue(s.borderColor) || theme.borderColor}`);
    }
    const borderRadius = s.borderRadius !== undefined ? s.borderRadius : theme.cornerRadius;
    const padding = s.padding !== undefined ? s.padding : theme.posterRowPadding;
    parts.push(`border-radius:${borderRadius}px`);
    if (padding > 0) parts.push(`padding:${padding}px`);

    return `<div class='pres-poster-row-bg' style='${escapeHtml(parts.join(';'))}'></div>`;
}

function buildCellHtml(
    pc: PlacedCell,
    theme: PresentationThemeTokens,
    canvasW: number,
    canvasH: number,
    gap: number
): string {
    const { cell } = pc;
    const s = cell.style || {};

    const slotStyle = [
        `left:${pc.x.toFixed(4)}%`,
        `top:${pc.y.toFixed(4)}%`,
        `width:${pc.width.toFixed(4)}%`,
        `height:${pc.height.toFixed(4)}%`,
        `align-items:${mapVAlignToFlex(pc.rowVerticalAlign)}`
    ].join(';');

    const isArrow = cell.kind === 'arrow';
    const bg = sanitizeCssValue(s.backgroundColor) || (isArrow ? theme.posterArrowBg : theme.posterCellBg);
    const borderColor = sanitizeCssValue(s.borderColor) || theme.borderColor;
    const borderWidth = s.borderWidth !== undefined ? s.borderWidth : (isArrow ? theme.posterArrowBorderWidth : theme.posterBorderWidth);
    const borderRadius = s.borderRadius !== undefined ? s.borderRadius : theme.cornerRadius;
    const padding = s.padding !== undefined ? s.padding : (isArrow ? theme.posterArrowPadding : theme.posterCellPadding);
    const fontFamily = sanitizeCssValue(s.fontFamily) || theme.bodyFont;
    const headingFont = sanitizeCssValue(s.headingFont) || theme.headingFont;
    const fontSize = s.fontSize !== undefined ? s.fontSize : theme.posterFontSize;
    const fontWeight = sanitizeCssValue(s.fontWeight) || theme.posterFontWeight;
    const fontStyle = sanitizeCssValue(s.fontStyle) || theme.posterFontStyle;
    const color = sanitizeCssValue(s.color) || theme.bodyColor;
    const headingColor = sanitizeCssValue(s.headingColor) || theme.titleColor;

    const cellCssParts = [
        `background:${bg}`,
        `border:${borderWidth}px solid ${borderColor}`,
        `border-radius:${borderRadius}px`,
        `padding:${padding}px`,
        `font-family:${fontFamily}`,
        `font-size:${fontSize}px`,
        `font-weight:${fontWeight}`,
        `font-style:${fontStyle}`,
        `color:${color}`,
        `--poster-heading-font:${headingFont}`,
        `--poster-heading-color:${headingColor}`,
        `justify-content:${mapVAlignToFlex(cell.verticalAlign)}`,
        `align-items:${mapHAlignToFlex(cell.horizontalAlign)}`,
        `text-align:${cell.horizontalAlign}`
    ];

    if (pc.rowVerticalAlign === 'stretch' || cell.kind === 'arrow' || cell.kind === 'image') {
        cellCssParts.push('height:100%');
    } else {
        cellCssParts.push('height:auto;max-height:100%');
    }

    const cellW = Math.max(4, (pc.width / 100) * canvasW - gap - 2 * padding);
    const cellH = Math.max(4, (pc.height / 100) * canvasH - gap - 2 * padding);
    const content = renderCellContent(cell, cellW, cellH, theme);
    const hasOffset = (s.offsetX ?? 0) !== 0 || (s.offsetY ?? 0) !== 0;
    const slotClasses = ['pres-poster-cell-slot'];
    if (isArrow) slotClasses.push('pres-poster-cell-slot-arrow');
    else if (hasOffset) slotClasses.push('pres-poster-cell-slot-offset');
    const cellClass = isArrow ? 'pres-poster-cell pres-poster-cell-arrow' : 'pres-poster-cell';
    return `
        <div class='${slotClasses.join(' ')}' style='${escapeHtml(slotStyle)}'>
            <div class='${cellClass}' style='${escapeHtml(cellCssParts.join(';'))}'>
                ${content}
            </div>
        </div>
    `;
}

export function renderPosterSlideHtml(slots: Record<string, any>, theme: PresentationThemeTokens): string {
    const rows = Array.isArray(slots.rows) ? slots.rows : [];
    const spaceDistribution: PosterSpaceDistribution = slots.spaceDistribution || 'end';
    const posterStyle: PosterSlideStyle = slots.posterStyle || {};

    const layout = computePosterLayout(rows, spaceDistribution);

    const pad = posterStyle.padding !== undefined ? posterStyle.padding : theme.padding;
    const gap = posterStyle.gap !== undefined ? posterStyle.gap : theme.posterGap;
    const bg = sanitizeCssValue(posterStyle.backgroundColor);

    const stageStyleParts = [
        `padding:${pad}px`,
        `--poster-gap:${gap}px`
    ];
    if (bg) {
        stageStyleParts.push(`background:${bg}`);
    }

    const { width: slideW, height: slideH } = getDimensionsForAspectRatio(theme.aspectRatio);
    const canvasW = Math.max(100, slideW - 2 * pad);
    const canvasH = Math.max(100, slideH - 2 * pad);

    const rowBgHtml = layout.rows.map(pr => buildRowBgHtml(pr, theme)).join('');
    const cellsHtml = layout.cells.map(pc => buildCellHtml(pc, theme, canvasW, canvasH, gap)).join('');

    return `
        <div class='pres-poster-stage' style='${escapeHtml(stageStyleParts.join(';'))}'>
            <div class='pres-poster-canvas'>
                ${rowBgHtml}
                ${cellsHtml}
            </div>
        </div>
    `;
}
