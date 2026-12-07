import type { PresentationDeckPayload, PresentationThemeTokens, RenderedSlide, SlideSpec } from '../types';
import { getContrastTextColor, getDimensionsForAspectRatio } from '../themes';
import { renderSlideToHtml } from './layouts/slideLayouts';

export function buildPresentationCss(theme: PresentationThemeTokens, width: number, height: number): string {
    const accentFg = getContrastTextColor(theme.accentColor);
    const pad = theme.padding;
    const radius = theme.cornerRadius;

    return `
@page {
    size: ${width}px ${height}px;
    margin: 0;
}
.pres-slide {
    position: relative;
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
    background: var(--slide-bg, ${theme.background});
    color: var(--slide-fg, ${theme.bodyColor});
    font-family: ${theme.bodyFont};
    font-size: calc(34px * ${theme.bodyScale});
    line-height: 1.45;
    box-sizing: border-box;
    page-break-after: always;
    break-after: page;
}
.pres-slide * { box-sizing: border-box; }
.pres-top-accent-bar {
    position: absolute;
    top: ${Math.round(pad * 0.55)}px;
    left: ${pad}px;
    right: ${pad}px;
    height: 14px;
    background: ${theme.headerColor};
}
.pres-layout-col {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    padding: ${pad}px;
    gap: 32px;
}
.pres-header-minimal {
    padding-top: 24px;
}
.pres-header-minimal h1,
.pres-header-underline h1 {
    margin: 0;
    font-family: ${theme.headingFont};
    font-size: calc(74px * ${theme.titleScale});
    font-weight: 800;
    line-height: 1.12;
    letter-spacing: -0.02em;
    color: var(--slide-title, ${theme.titleColor});
}
.pres-header-rule {
    width: 480px;
    height: 10px;
    margin-top: 20px;
    background: ${theme.accentColor};
}
.pres-header-topbar {
    margin: -${pad}px -${pad}px 0 -${pad}px;
    padding: 44px ${pad}px;
    background: ${theme.accentColor};
    color: var(--bar-fg, ${accentFg});
}
.pres-header-topbar h1 {
    margin: 0;
    font-family: ${theme.headingFont};
    font-size: calc(68px * ${theme.titleScale});
    font-weight: 700;
    line-height: 1.15;
}
.pres-slide-number {
    position: absolute;
    bottom: 30px;
    left: 0;
    right: 0;
    text-align: center;
    font-size: 26px;
    font-weight: 500;
    color: var(--slide-fg, ${theme.mutedColor});
    opacity: 0.7;
}
/* Title Slide */
.pres-title-centered {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    height: 100%;
    padding: ${pad * 1.2}px;
    gap: 24px;
}
.pres-hero-title {
    margin: 0;
    font-family: ${theme.headingFont};
    font-size: calc(108px * ${theme.titleScale});
    font-weight: 800;
    line-height: 1.08;
    letter-spacing: -0.025em;
    color: var(--slide-title, ${theme.titleColor});
}
.pres-title-sub {
    margin: 0;
    font-size: calc(44px * ${theme.bodyScale});
    color: var(--slide-fg, ${theme.mutedColor});
    max-width: 1320px;
}
.pres-kicker {
    font-size: 28px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: ${theme.accentColor};
}
.pres-title-meta {
    margin-top: 12px;
    font-size: 28px;
    color: ${theme.mutedColor};
}
.pres-title-centered-media {
    margin-top: 16px;
    max-width: 960px;
    max-height: 360px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    border-radius: ${radius}px;
}
.pres-title-centered-media img,
.pres-title-centered-media svg {
    max-width: 100%;
    max-height: 360px;
    object-fit: contain;
}
.pres-title-split {
    display: grid;
    grid-template-columns: 1.05fr 0.95fr;
    gap: 64px;
    height: 100%;
    padding: ${pad}px;
    align-items: stretch;
}
.pres-title-split-media {
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    background: #00000010;
}
.pres-title-split-media img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.pres-title-split-text {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 36px 0;
}
.pres-split-bar {
    height: 16px;
    width: 100%;
    background: ${theme.headerColor};
}
.pres-split-bar-bottom { height: 6px; }
.pres-title-fullbleed {
    position: relative;
    width: 100%;
    height: 100%;
}
.pres-bg-media {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.pres-bg-scrim {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(15,23,42,0.18) 0%, rgba(15,23,42,0.62) 100%);
}
.pres-inset-frame {
    position: absolute;
    inset: 42px;
    border: 4px solid rgba(255,255,255,0.92);
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    text-align: center;
    padding: 64px;
    gap: 16px;
    color: #ffffff;
}
.pres-inset-frame .pres-hero-title { color: #ffffff; }
.pres-inset-frame .pres-title-sub { color: rgba(255,255,255,0.9); }

/* Section Slide */
.pres-section-wrap {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    width: 100%;
    height: 100%;
    padding: ${pad * 1.4}px;
}
.pres-section-content h1 {
    margin: 0;
    font-family: ${theme.headingFont};
    font-size: calc(104px * ${theme.titleScale});
    font-weight: 800;
    line-height: 1.1;
    color: var(--slide-title, ${theme.titleColor});
}
.pres-punchline h1 { color: ${theme.accentColor}; }
.pres-section-sub {
    margin: 24px auto 0;
    font-size: calc(40px * ${theme.bodyScale});
    opacity: 0.85;
    max-width: 1200px;
}
.pres-section-num {
    font-size: 32px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    opacity: 0.75;
    margin-bottom: 16px;
}
.pres-geo-overlay {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 85% 20%, rgba(255,255,255,0.14), transparent 55%),
                linear-gradient(168deg, rgba(255,255,255,0.08) 0%, transparent 45%);
    pointer-events: none;
}

/* Markdown Content */
.pres-content-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    gap: 18px;
    overflow: hidden;
}
.pres-p { margin: 0 0 12px 0; }
.pres-md-h2, .pres-md-h3, .pres-md-h4 {
    margin: 12px 0 6px 0;
    font-family: ${theme.headingFont};
    color: var(--slide-title, ${theme.titleColor});
}
.pres-list {
    margin: 0;
    padding-left: 44px;
    display: flex;
    flex-direction: column;
    gap: 16px;
}
.pres-list li::marker { color: ${theme.accentColor}; }
.pres-code-block {
    margin: 10px 0;
    padding: 24px 28px;
    border-radius: ${radius}px;
    background: #0f172a;
    color: #e2e8f0;
    font-family: ${theme.codeFont};
    font-size: 26px;
    line-height: 1.5;
    overflow: hidden;
    white-space: pre-wrap;
}
code {
    font-family: ${theme.codeFont};
    font-size: 0.88em;
    padding: 2px 8px;
    border-radius: 6px;
    background: var(--slide-surface, ${theme.surface});
}
.pres-code-block code { background: transparent; padding: 0; }
.pres-math-block {
    margin: 12px auto;
    padding: 20px 36px;
    border-radius: ${radius}px;
    background: var(--slide-surface, ${theme.surface});
    font-family: "KaTeX_Main", "Times New Roman", serif;
    font-size: 38px;
    text-align: center;
}
.pres-math-inline {
    font-family: "KaTeX_Main", "Times New Roman", serif;
    font-style: italic;
}
.pres-blockquote {
    margin: 8px 0;
    padding: 16px 28px;
    border-left: 8px solid ${theme.accentColor};
    background: var(--slide-surface, ${theme.surface});
    border-radius: 0 ${radius}px ${radius}px 0;
}
.pres-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 28px;
}
.pres-table th {
    text-align: left;
    padding: 14px 18px;
    border-bottom: 3px solid ${theme.accentColor};
    color: var(--slide-title, ${theme.titleColor});
    font-weight: 700;
}
.pres-table td {
    padding: 12px 18px;
    border-bottom: 1px solid var(--slide-border, ${theme.borderColor});
}
.pres-slide-citation {
    font-size: 24px;
    color: ${theme.mutedColor};
    border-top: 1px solid var(--slide-border, ${theme.borderColor});
    padding-top: 14px;
}

/* Two Column */
.pres-two-col {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 48px;
    min-height: 0;
}
.pres-cols-50-50 .pres-col-pane { flex: 1; }
.pres-cols-60-40 .pres-col-pane:first-child { flex: 1.5; }
.pres-cols-60-40 .pres-col-pane:last-child { flex: 1; }
.pres-cols-40-60 .pres-col-pane:first-child { flex: 1; }
.pres-cols-40-60 .pres-col-pane:last-child { flex: 1.5; }
.pres-col-pane {
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-width: 0;
    overflow: hidden;
}
.pres-col-divider-line {
    width: 2px;
    height: 75%;
    background: var(--slide-border, ${theme.borderColor});
    flex-shrink: 0;
}
.pres-col-divider-badge {
    font-size: 64px;
    font-weight: 800;
    color: ${theme.accentColor};
    flex-shrink: 0;
}
.pres-vs-badge { font-size: 52px; letter-spacing: 0.05em; }

/* Media */
.pres-slot-media, .pres-media-stage {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 0;
    overflow: hidden;
}
.pres-media-img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    border-radius: ${Math.round(radius * 0.5)}px;
}
.pres-media-svg svg {
    max-width: 100%;
    max-height: 100%;
}
.pres-shadow img, .pres-shadow svg {
    box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22);
}
.pres-media-caption {
    text-align: center;
    font-size: 30px;
    color: ${theme.mutedColor};
}
.pres-media-banner-wrap {
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
}
.pres-banner-strip {
    position: relative;
    z-index: 2;
    width: 100%;
    padding: 44px 80px;
    background: ${theme.accentColor};
    color: var(--banner-fg, #ffffff);
    text-align: center;
    font-family: ${theme.headingFont};
    font-size: calc(82px * ${theme.titleScale});
    font-weight: 800;
}
.pres-hero-stat-wrap {
    display: flex;
    flex-direction: column;
    height: 100%;
}
.pres-hero-stat-img {
    flex: 1.35;
    overflow: hidden;
}
.pres-hero-stat-img img { width: 100%; height: 100%; object-fit: cover; border-radius: 0; }
.pres-hero-stat-bar {
    flex: 0.65;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 48px;
    padding: 32px ${pad}px;
    background: ${theme.background};
}
.pres-hero-stat-num {
    font-family: ${theme.headingFont};
    font-size: 156px;
    font-weight: 900;
    color: ${theme.titleColor};
    line-height: 1;
}
.pres-hero-stat-label {
    font-size: 46px;
    font-weight: 700;
    color: ${theme.accentColor};
    max-width: 780px;
}

/* Grid */
.pres-grid-banner {
    align-self: center;
    padding: 18px 48px;
    background: ${theme.headerColor};
    color: ${getContrastTextColor(theme.headerColor)};
    font-weight: 700;
    font-size: 34px;
    border-radius: ${Math.round(radius * 0.4)}px;
}
.pres-grid-container {
    flex: 1;
    display: grid;
    gap: 36px;
    min-height: 0;
}
.pres-grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
.pres-grid-cols-3 { grid-template-columns: repeat(3, 1fr); }
.pres-grid-card {
    background: var(--slide-surface, ${theme.surface});
    border: 1px solid var(--slide-border, ${theme.borderColor});
    border-top: 8px solid var(--card-accent, ${theme.accentColor});
    border-radius: ${radius}px;
    padding: 32px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    overflow: hidden;
}
.pres-card-title {
    margin: 0;
    font-family: ${theme.headingFont};
    font-size: 38px;
    font-weight: 700;
    color: var(--slide-title, ${theme.titleColor});
}
.pres-card-media { height: 220px; display: flex; justify-content: center; }

/* Metrics */
.pres-kpi-grid {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 36px;
    align-items: center;
}
.pres-kpi-card {
    background: var(--slide-surface, ${theme.surface});
    border-radius: ${radius}px;
    border: 1px solid var(--slide-border, ${theme.borderColor});
    padding: 48px 36px;
    text-align: center;
}
.pres-kpi-val {
    font-family: ${theme.headingFont};
    font-size: 112px;
    font-weight: 900;
    color: var(--kpi-accent, ${theme.accentColor});
    line-height: 1.05;
}
.pres-kpi-label {
    margin-top: 16px;
    font-size: 32px;
    font-weight: 700;
    color: var(--slide-title, ${theme.titleColor});
}
.pres-kpi-delta { margin-top: 10px; font-size: 26px; color: ${theme.mutedColor}; }
.pres-stat-rows-list {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 36px;
    padding: 0 48px;
}
.pres-stat-row {
    display: flex;
    align-items: baseline;
    gap: 48px;
}
.pres-stat-row-val {
    font-family: ${theme.headingFont};
    font-size: 108px;
    font-weight: 900;
    min-width: 280px;
    text-align: right;
    line-height: 1;
}
.pres-stat-row-label {
    font-size: 42px;
    font-weight: 600;
    color: var(--slide-title, ${theme.titleColor});
}
.pres-verdict-stage {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 20px;
}
.pres-verdict-value {
    font-family: ${theme.headingFont};
    font-size: 128px;
    font-weight: 900;
    color: ${theme.accentSecondary};
}
.pres-verdict-label { font-size: 40px; color: ${theme.accentColor}; }
.pres-metrics-footnote { text-align: center; font-size: 28px; color: ${theme.mutedColor}; }

/* Quote */
.pres-quote-stage {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 0 96px;
    gap: 28px;
}
.pres-pull-quote {
    margin: 0;
    font-size: 52px;
    line-height: 1.45;
    font-weight: 500;
    color: var(--slide-title, ${theme.titleColor});
}
.pres-quote-attr {
    align-self: flex-end;
    font-size: 36px;
    color: ${theme.mutedColor};
}

/* TOC */
.pres-toc-grid {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-auto-rows: min-content;
    gap: 32px 72px;
    align-content: center;
    padding: 0 36px;
}
.pres-toc-item {
    display: flex;
    align-items: center;
    gap: 24px;
    font-size: 40px;
}
.pres-toc-page {
    min-width: 110px;
    text-align: right;
    color: ${theme.mutedColor};
    font-weight: 500;
}
.pres-toc-sep {
    width: 6px;
    height: 52px;
    background: ${theme.headerColor};
}
.pres-toc-title {
    font-weight: 700;
    color: var(--slide-title, ${theme.titleColor});
}
/* Poster Slide */
.pres-poster-stage {
    width: 100%;
    height: 100%;
    display: flex;
    overflow: hidden;
}
.pres-poster-canvas {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
}
.pres-poster-row-bg {
    position: absolute;
    left: 0;
    width: 100%;
    pointer-events: none;
}
.pres-poster-cell-slot {
    position: absolute;
    display: flex;
    padding: calc(var(--poster-gap, 16px) / 2);
    overflow: visible;
    z-index: 1;
}
.pres-poster-cell-slot-offset {
    z-index: 2;
}
.pres-poster-cell-slot-arrow {
    z-index: 3;
}
.pres-poster-cell {
    flex: 1 1 0%;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    overflow: visible;
    overflow-wrap: break-word;
    line-height: 1.3;
}
.pres-poster-cell-inner {
    width: 100%;
    max-width: 100%;
    min-width: 0;
    max-height: 100%;
    overflow: visible;
    overflow-wrap: break-word;
}
.pres-poster-md {
    width: 100%;
    max-width: 100%;
    min-width: 0;
    line-height: 1.28;
    overflow-wrap: break-word;
    white-space: normal;
}
.pres-poster-md h1,
.pres-poster-md h2,
.pres-poster-md h3,
.pres-poster-md h4 {
    margin: 0 0 0.35em 0;
    font-family: var(--poster-heading-font, ${theme.headingFont});
    color: var(--poster-heading-color, ${theme.titleColor});
    line-height: 1.15;
}
.pres-poster-md h1 { font-size: 1.85em; font-weight: 800; }
.pres-poster-md h2 { font-size: 1.45em; font-weight: 700; }
.pres-poster-md h3 { font-size: 1.18em; font-weight: 700; }
.pres-poster-md p { margin: 0 0 0.35em 0; }
.pres-poster-md p:last-child,
.pres-poster-md ul:last-child,
.pres-poster-md ol:last-child { margin-bottom: 0; }
.pres-poster-md ul,
.pres-poster-md ol {
    display: block;
    margin: 0 0 0.35em 0;
    padding-left: 1.15em;
    min-width: 0;
    max-width: 100%;
}
.pres-poster-md li {
    line-height: 1.26;
    overflow-wrap: break-word;
}
.pres-poster-md li + li {
    margin-top: 0.15em;
}
.pres-poster-md .pres-code-block {
    font-size: 0.85em;
    padding: 0.5em 0.7em;
    margin: 0.4em 0;
}
.pres-poster-md .pres-math-block {
    font-size: 1.15em;
    padding: 0.45em 0.8em;
    margin: 0.4em auto;
}
.pres-poster-md .pres-blockquote {
    padding: 0.4em 0.75em;
    border-left-width: 0.25em;
    margin: 0.4em 0;
}
.pres-poster-md .pres-table {
    font-size: 0.9em;
}
.pres-poster-md .pres-table th,
.pres-poster-md .pres-table td {
    padding: 0.35em 0.5em;
}
.pres-poster-media-box {
    display: flex;
    width: 100%;
    height: 100%;
    overflow: visible;
}
.pres-poster-media-img {
    display: block;
    width: 100%;
    height: 100%;
    max-width: 100%;
    max-height: 100%;
}
.pres-poster-media-svg {
    display: flex;
    width: 100%;
    height: 100%;
    overflow: visible;
}
.pres-poster-media-svg svg {
    width: 100%;
    height: 100%;
    max-width: 100%;
    max-height: 100%;
}
.pres-poster-fit-contain {
    object-fit: contain;
}
.pres-poster-fit-cover {
    object-fit: cover;
}
.pres-poster-query {
    width: 100%;
    overflow: visible;
}
.pres-poster-cell-arrow {
    overflow: visible;
}
.pres-poster-arrow-box {
    width: 100%;
    height: 100%;
    display: flex;
    overflow: visible;
}
.pres-poster-arrow-svg {
    width: 100%;
    height: 100%;
    display: block;
    overflow: visible;
}
`;
}

export function buildPresentationDeck(
    slides: SlideSpec[],
    theme: PresentationThemeTokens,
    deckTitle = 'Presentation'
): PresentationDeckPayload {
    const { width, height } = getDimensionsForAspectRatio(theme.aspectRatio);
    const css = buildPresentationCss(theme, width, height);

    // Collect section slides for auto-TOC
    const autoTocItems: Array<{ page: number; title: string }> = [];
    slides.forEach((slide, idx) => {
        if (slide.layout === 'section' || slide.tocTitle) {
            const label = slide.tocTitle || String(slide.slots?.title || '').trim();
            if (label) {
                autoTocItems.push({ page: idx + 1, title: label });
            }
        }
    });

    const renderedSlides: RenderedSlide[] = slides.map((slide, idx) => ({
        id: slide.id,
        index: idx,
        layout: slide.layout,
        html: renderSlideToHtml(slide, idx + 1, theme, autoTocItems),
        notes: slide.notes,
        tocTitle: slide.tocTitle
    }));

    return {
        type: 'presentations:deck',
        __deck: 1,
        title: deckTitle,
        aspectRatio: theme.aspectRatio,
        width,
        height,
        css,
        slides: renderedSlides
    };
}
