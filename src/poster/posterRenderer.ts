import type {
    MediaRef,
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

function renderCellContent(cell: PosterCellSpec): string {
    if (cell.kind === 'markdown') {
        return `<div class='pres-poster-cell-inner'><div class='pres-poster-md'>${renderMarkdownToHtml(cell.markdown || '')}</div></div>`;
    }
    if (cell.kind === 'image') {
        const fit = cell.fit === 'cover' ? 'cover' : 'contain';
        const mediaHtml = renderPosterMedia(cell.media, fit, cell.horizontalAlign, cell.verticalAlign);
        const boxStyle = `justify-content:${mapHAlignToFlex(cell.horizontalAlign)};align-items:${mapVAlignToFlex(cell.verticalAlign)}`;
        return `<div class='pres-poster-media-box' style='${boxStyle}'>${mediaHtml}</div>`;
    }
    if (cell.kind === 'query') {
        if (cell.query && isQueryRenderPayload(cell.query)) {
            return `<div class='pres-poster-cell-inner'><div class='pres-poster-query'>${renderQueryPayloadToHtml(cell.query)}</div></div>`;
        }
        return '';
    }
    return '';
}

function buildRowBgHtml(pr: PlacedRow): string {
    const s = pr.row.style;
    if (!s) return '';
    const hasBg = Boolean(s.backgroundColor && s.backgroundColor !== 'transparent');
    const hasBorder = Boolean(s.borderWidth && s.borderWidth > 0);
    if (!hasBg && !hasBorder) return '';

    const parts = [
        `top:${pr.y.toFixed(4)}%`,
        `height:${pr.height.toFixed(4)}%`
    ];
    if (hasBg) parts.push(`background:${sanitizeCssValue(s.backgroundColor)}`);
    if (hasBorder) {
        parts.push(`border:${s.borderWidth}px solid ${sanitizeCssValue(s.borderColor) || 'var(--pres-border)'}`);
    }
    if (s.borderRadius !== undefined) parts.push(`border-radius:${s.borderRadius}px`);
    if (s.padding !== undefined && s.padding > 0) parts.push(`padding:${s.padding}px`);

    return `<div class='pres-poster-row-bg' style='${escapeHtml(parts.join(';'))}'></div>`;
}

function buildCellHtml(pc: PlacedCell, theme: PresentationThemeTokens): string {
    const { cell } = pc;
    const s = cell.style || {};

    const slotStyle = [
        `left:${pc.x.toFixed(4)}%`,
        `top:${pc.y.toFixed(4)}%`,
        `width:${pc.width.toFixed(4)}%`,
        `height:${pc.height.toFixed(4)}%`,
        `align-items:${mapVAlignToFlex(pc.rowVerticalAlign)}`
    ].join(';');

    const bg = sanitizeCssValue(s.backgroundColor) || theme.posterCellBg;
    const borderColor = sanitizeCssValue(s.borderColor) || theme.borderColor;
    const borderWidth = s.borderWidth !== undefined ? s.borderWidth : theme.posterBorderWidth;
    const borderRadius = s.borderRadius !== undefined ? s.borderRadius : theme.cornerRadius;
    const padding = s.padding !== undefined ? s.padding : theme.posterCellPadding;
    const fontFamily = sanitizeCssValue(s.fontFamily) || theme.bodyFont;
    const headingFont = sanitizeCssValue(s.headingFont) || theme.headingFont;
    const fontSize = s.fontSize !== undefined ? s.fontSize : theme.posterFontSize;
    const fontWeight = sanitizeCssValue(s.fontWeight) || 'normal';
    const fontStyle = sanitizeCssValue(s.fontStyle) || 'normal';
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

    if (pc.rowVerticalAlign === 'stretch') {
        cellCssParts.push('height:100%');
    } else {
        cellCssParts.push('height:auto;max-height:100%');
    }

    const content = renderCellContent(cell);
    return `
        <div class='pres-poster-cell-slot' style='${escapeHtml(slotStyle)}'>
            <div class='pres-poster-cell' style='${escapeHtml(cellCssParts.join(';'))}'>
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

    const rowBgHtml = layout.rows.map(buildRowBgHtml).join('');
    const cellsHtml = layout.cells.map(pc => buildCellHtml(pc, theme)).join('');

    return `
        <div class='pres-poster-stage' style='${escapeHtml(stageStyleParts.join(';'))}'>
            <div class='pres-poster-canvas'>
                ${rowBgHtml}
                ${cellsHtml}
            </div>
        </div>
    `;
}
