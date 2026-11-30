import type { MediaRef, PresentationThemeTokens, SlideSpec } from '../../types';
import { escapeHtml, renderMarkdownToHtml } from '../../markdown/parser';
import { isQueryRenderPayload, renderQueryPayloadToHtml } from '../queryRenderHtml';
import { getContrastTextColor } from '../../themes';
import { renderPosterSlideHtml } from '../../poster/posterRenderer';

function renderMediaHtml(media: MediaRef | null | undefined, extraClass = ''): string {
    if (!media) return '';
    if (media.kind === 'svg') {
        return `<div class='pres-media-svg ${extraClass}'>${media.src}</div>`;
    }
    const alt = escapeHtml(media.alt || '');
    return `<img class='pres-media-img ${extraClass}' src='${escapeHtml(media.src)}' alt='${alt}' />`;
}

function renderSlotHtml(slot: any, shadow = false): string {
    if (!slot) return '';
    if (typeof slot === 'string') {
        if (slot.trim().startsWith('<svg')) {
            return `<div class='pres-slot-media ${shadow ? 'pres-shadow' : ''}'>${slot}</div>`;
        }
        return `<div class='pres-slot-md'>${renderMarkdownToHtml(slot)}</div>`;
    }
    if (slot.kind === 'media' && slot.value) {
        return `<div class='pres-slot-media ${shadow ? 'pres-shadow' : ''}'>${renderMediaHtml(slot.value)}</div>`;
    }
    if (slot.__image === 1 || slot.kind === 'image-data-url' || slot.kind === 'svg' || slot.kind === 'url') {
        return `<div class='pres-slot-media ${shadow ? 'pres-shadow' : ''}'>${renderMediaHtml(slot)}</div>`;
    }
    if (isQueryRenderPayload(slot)) {
        return `<div class='pres-slot-query'>${renderQueryPayloadToHtml(slot)}</div>`;
    }
    return '';
}

function renderHeaderChrome(title: string, theme: PresentationThemeTokens): string {
    if (!title) return '';
    if (theme.headerStyle === 'top-bar') {
        const fg = getContrastTextColor(theme.accentColor);
        return `<header class='pres-header-topbar' style='--bar-fg:${fg};'><h1>${escapeHtml(title)}</h1></header>`;
    }
    if (theme.headerStyle === 'underline') {
        return `
            <header class='pres-header-underline'>
                <h1>${escapeHtml(title)}</h1>
                <div class='pres-header-rule'></div>
            </header>
        `;
    }
    if (theme.headerStyle === 'minimal') {
        return `
            <div class='pres-top-accent-bar'></div>
            <header class='pres-header-minimal'><h1>${escapeHtml(title)}</h1></header>
        `;
    }
    return `<header class='pres-header-minimal'><h1>${escapeHtml(title)}</h1></header>`;
}

function renderFooterChrome(slideNumber: number, theme: PresentationThemeTokens, hideChrome?: boolean): string {
    if (hideChrome || !theme.showSlideNumbers) return '';
    return `<footer class='pres-slide-number'>${slideNumber}</footer>`;
}

export function renderSlideToHtml(
    slide: SlideSpec,
    slideNumber: number,
    theme: PresentationThemeTokens,
    autoTocItems: Array<{ page: number; title: string }>
): string {
    const s = slide.slots || {};
    const surface = slide.style?.surface || 'default';
    const hideChrome = Boolean(slide.style?.hideChrome);

    let surfaceClass = 'pres-surface-default';
    let inlineVars = '';
    if (surface === 'accent') {
        surfaceClass = 'pres-surface-accent';
        const fg = getContrastTextColor(theme.accentColor);
        inlineVars = `--slide-bg:${theme.accentColor};--slide-fg:${fg};--slide-title:${fg};`;
    } else if (surface === 'inverted' || surface === 'dark') {
        surfaceClass = 'pres-surface-dark';
        inlineVars = '--slide-bg:#0f172a;--slide-fg:#e2e8f0;--slide-title:#ffffff;--slide-surface:#1e293b;--slide-border:#334155;';
    }

    let inner = '';

    switch (slide.layout) {
        case 'title': {
            const variant = slide.variant || 'centered';
            const title = escapeHtml(String(s.title || 'Untitled Presentation'));
            const subtitle = s.subtitle ? `<p class='pres-title-sub'>${escapeHtml(String(s.subtitle))}</p>` : '';
            const kicker = s.kicker ? `<div class='pres-kicker'>${escapeHtml(String(s.kicker))}</div>` : '';
            const meta = s.author ? `<div class='pres-title-meta'>${escapeHtml(String(s.author))}</div>` : '';
            const media = s.image as MediaRef | null;

            if (variant === 'split' && media) {
                inner = `
                    <div class='pres-title-split'>
                        <div class='pres-title-split-media'>${renderMediaHtml(media)}</div>
                        <div class='pres-title-split-text'>
                            <div class='pres-split-bar'></div>
                            ${kicker}
                            <h1 class='pres-hero-title'>${title}</h1>
                            ${subtitle}
                            ${meta}
                            <div class='pres-split-bar pres-split-bar-bottom'></div>
                        </div>
                    </div>
                `;
            } else if (variant === 'full-bleed' && media) {
                inner = `
                    <div class='pres-title-fullbleed'>
                        ${renderMediaHtml(media, 'pres-bg-media')}
                        <div class='pres-bg-scrim'></div>
                        <div class='pres-inset-frame'>
                            ${kicker}
                            <h1 class='pres-hero-title'>${title}</h1>
                            ${subtitle}
                            ${meta}
                        </div>
                    </div>
                `;
            } else {
                const mediaHtml = media ? `<div class='pres-title-centered-media'>${renderMediaHtml(media)}</div>` : '';
                inner = `
                    <div class='pres-title-centered'>
                        ${kicker}
                        <h1 class='pres-hero-title'>${title}</h1>
                        ${subtitle}
                        ${mediaHtml}
                        ${meta}
                    </div>
                `;
            }
            break;
        }

        case 'section': {
            const variant = slide.variant || 'minimal';
            const title = escapeHtml(String(s.title || 'Section'));
            const subtitle = s.subtitle ? `<p class='pres-section-sub'>${escapeHtml(String(s.subtitle))}</p>` : '';
            const num = s.sectionNumber ? `<div class='pres-section-num'>${escapeHtml(String(s.sectionNumber))}</div>` : '';

            if (variant === 'accent') {
                const fg = getContrastTextColor(theme.accentColor);
                inlineVars = `--slide-bg:${theme.accentColor};--slide-fg:${fg};--slide-title:${fg};`;
                inner = `
                    <div class='pres-section-wrap pres-section-accent'>
                        <div class='pres-geo-overlay'></div>
                        <div class='pres-section-content'>
                            ${num}
                            <h1>${title}</h1>
                            ${subtitle}
                        </div>
                    </div>
                `;
            } else if (variant === 'punchline') {
                inner = `
                    <div class='pres-section-wrap'>
                        <div class='pres-section-content pres-punchline'>
                            ${num}
                            <h1>${title}</h1>
                            ${subtitle}
                        </div>
                    </div>
                `;
            } else {
                inner = `
                    <div class='pres-top-accent-bar'></div>
                    <div class='pres-section-wrap'>
                        <div class='pres-section-content'>
                            ${num}
                            <h1>${title}</h1>
                            ${subtitle}
                        </div>
                    </div>
                `;
            }
            break;
        }

        case 'content': {
            const header = renderHeaderChrome(String(s.title || ''), theme);
            const body = renderMarkdownToHtml(String(s.body || ''));
            const footer = s.footer
                ? `<div class='pres-slide-citation'>${renderMarkdownToHtml(String(s.footer))}</div>`
                : '';
            inner = `
                <div class='pres-layout-col'>
                    ${header}
                    <div class='pres-content-body'>${body}</div>
                    ${footer}
                </div>
            `;
            break;
        }

        case 'two-column': {
            const header = renderHeaderChrome(String(s.title || ''), theme);
            const ratio = s.ratio || '50/50';
            const divider = s.divider || 'none';
            const shadow = Boolean(s.shadow);
            const leftHtml = renderSlotHtml(s.left, shadow);
            const rightHtml = renderSlotHtml(s.right, shadow);
            const colClass = ratio === '60/40' ? 'pres-cols-60-40' : ratio === '40/60' ? 'pres-cols-40-60' : 'pres-cols-50-50';
            const dividerHtml = divider === 'arrow'
                ? '<div class=\'pres-col-divider-badge\'>→</div>'
                : divider === 'vs'
                    ? '<div class=\'pres-col-divider-badge pres-vs-badge\'>VS</div>'
                    : divider === 'line'
                        ? '<div class=\'pres-col-divider-line\'></div>'
                        : '';
            const footer = s.footer
                ? `<div class='pres-slide-citation'>${renderMarkdownToHtml(String(s.footer))}</div>`
                : '';

            inner = `
                <div class='pres-layout-col'>
                    ${header}
                    <div class='pres-two-col ${colClass}'>
                        <div class='pres-col-pane'>${leftHtml}</div>
                        ${dividerHtml}
                        <div class='pres-col-pane'>${rightHtml}</div>
                    </div>
                    ${footer}
                </div>
            `;
            break;
        }

        case 'media': {
            const variant = slide.variant || 'framed';
            const title = String(s.title || '');
            const media = s.image as MediaRef | null;
            const caption = s.caption ? String(s.caption) : '';
            const subcaption = s.subcaption ? String(s.subcaption) : '';
            const shadowClass = s.shadow !== false ? 'pres-shadow' : '';

            if (variant === 'banner' && media) {
                const fg = getContrastTextColor(theme.accentColor);
                inner = `
                    <div class='pres-media-banner-wrap'>
                        ${renderMediaHtml(media, 'pres-bg-media')}
                        <div class='pres-banner-strip' style='--banner-fg:${fg};'>
                            <span>${escapeHtml(caption || title)}</span>
                        </div>
                    </div>
                `;
            } else if (variant === 'hero-stat' && media) {
                inner = `
                    <div class='pres-hero-stat-wrap'>
                        <div class='pres-hero-stat-img'>${renderMediaHtml(media)}</div>
                        <div class='pres-hero-stat-bar'>
                            <div class='pres-hero-stat-num'>${escapeHtml(caption)}</div>
                            <div class='pres-hero-stat-label'>${escapeHtml(subcaption || title)}</div>
                        </div>
                    </div>
                `;
            } else {
                const header = renderHeaderChrome(title, theme);
                const captionHtml = caption
                    ? `<div class='pres-media-caption'>${renderMarkdownToHtml(caption)}</div>`
                    : '';
                inner = `
                    <div class='pres-layout-col'>
                        ${header}
                        <div class='pres-media-stage ${shadowClass}'>
                            ${renderMediaHtml(media)}
                        </div>
                        ${captionHtml}
                    </div>
                `;
            }
            break;
        }

        case 'grid': {
            const header = renderHeaderChrome(String(s.title || ''), theme);
            const variant = slide.variant || 'cards';
            const banner = s.banner
                ? `<div class='pres-grid-banner'>${escapeHtml(String(s.banner))}</div>`
                : '';
            const items: Array<{ title?: string; body?: string; image?: MediaRef | null }> = Array.isArray(s.items) ? s.items : [];
            const cols = variant === '3-col' ? 3 : 2;
            const cardsHtml = items.map((item, idx) => {
                const accent = theme.palette[idx % theme.palette.length];
                const imgHtml = item.image ? `<div class='pres-card-media'>${renderMediaHtml(item.image)}</div>` : '';
                const tHtml = item.title ? `<h3 class='pres-card-title'>${escapeHtml(item.title)}</h3>` : '';
                const bHtml = item.body ? `<div class='pres-card-body'>${renderMarkdownToHtml(item.body)}</div>` : '';
                return `
                    <div class='pres-grid-card' style='--card-accent:${accent};'>
                        ${imgHtml}
                        ${tHtml}
                        ${bHtml}
                    </div>
                `;
            }).join('');

            inner = `
                <div class='pres-layout-col'>
                    ${header}
                    ${banner}
                    <div class='pres-grid-container pres-grid-cols-${cols}'>
                        ${cardsHtml}
                    </div>
                </div>
            `;
            break;
        }

        case 'metrics': {
            const header = renderHeaderChrome(String(s.title || ''), theme);
            const variant = slide.variant || 'kpi-cards';
            const items: Array<{ value: string; label: string; delta?: string }> = Array.isArray(s.items) ? s.items : [];
            const footnote = s.footnote ? `<div class='pres-metrics-footnote'>${renderMarkdownToHtml(String(s.footnote))}</div>` : '';

            if (variant === 'verdict' && items.length > 0) {
                const v = items[0];
                inner = `
                    <div class='pres-layout-col'>
                        ${header}
                        <div class='pres-verdict-stage'>
                            <div class='pres-verdict-value'>${escapeHtml(v.value)}</div>
                            ${v.label ? `<div class='pres-verdict-label'>${escapeHtml(v.label)}</div>` : ''}
                        </div>
                        ${footnote}
                    </div>
                `;
            } else if (variant === 'stat-rows') {
                const rowsHtml = items.map((item, idx) => {
                    const color = theme.palette[idx % theme.palette.length];
                    return `
                        <div class='pres-stat-row'>
                            <div class='pres-stat-row-val' style='color:${color};'>${escapeHtml(item.value)}</div>
                            <div class='pres-stat-row-label'>
                                <div>${escapeHtml(item.label)}</div>
                                ${item.delta ? `<div class='pres-stat-delta'>${escapeHtml(item.delta)}</div>` : ''}
                            </div>
                        </div>
                    `;
                }).join('');
                inner = `
                    <div class='pres-layout-col'>
                        ${header}
                        <div class='pres-stat-rows-list'>${rowsHtml}</div>
                        ${footnote}
                    </div>
                `;
            } else {
                const cardsHtml = items.map((item, idx) => {
                    const color = theme.palette[idx % theme.palette.length];
                    return `
                        <div class='pres-kpi-card' style='--kpi-accent:${color};'>
                            <div class='pres-kpi-val'>${escapeHtml(item.value)}</div>
                            <div class='pres-kpi-label'>${escapeHtml(item.label)}</div>
                            ${item.delta ? `<div class='pres-kpi-delta'>${escapeHtml(item.delta)}</div>` : ''}
                        </div>
                    `;
                }).join('');
                inner = `
                    <div class='pres-layout-col'>
                        ${header}
                        <div class='pres-kpi-grid'>${cardsHtml}</div>
                        ${footnote}
                    </div>
                `;
            }
            break;
        }

        case 'quote': {
            const header = s.title ? renderHeaderChrome(String(s.title), theme) : '';
            const quote = escapeHtml(String(s.quote || ''));
            const attribution = s.attribution ? `<div class='pres-quote-attr'>${escapeHtml(String(s.attribution))}</div>` : '';
            inner = `
                <div class='pres-layout-col'>
                    ${header}
                    <div class='pres-quote-stage'>
                        <blockquote class='pres-pull-quote'>${quote}</blockquote>
                        ${attribution}
                    </div>
                </div>
            `;
            break;
        }

        case 'toc': {
            const header = renderHeaderChrome(String(s.title || 'Table of Contents'), theme);
            const items: Array<{ page: number | string; title: string }> =
                s.mode === 'manual' && Array.isArray(s.items) && s.items.length > 0
                    ? s.items
                    : autoTocItems;

            const tocHtml = items.map(item => `
                <div class='pres-toc-item'>
                    <span class='pres-toc-page'>p. ${escapeHtml(String(item.page))}</span>
                    <span class='pres-toc-sep'></span>
                    <span class='pres-toc-title'>${escapeHtml(item.title)}</span>
                </div>
            `).join('');

            inner = `
                <div class='pres-layout-col'>
                    ${header}
                    <div class='pres-toc-grid'>${tocHtml}</div>
                </div>
            `;
            break;
        }

        case 'poster': {
            inner = renderPosterSlideHtml(s, theme);
            break;
        }
    }

    const footer = renderFooterChrome(slideNumber, theme, hideChrome);
    return `<section class='pres-slide ${surfaceClass}' style='${inlineVars}' data-slide-index='${slideNumber - 1}'>${inner}${footer}</section>`;
}
