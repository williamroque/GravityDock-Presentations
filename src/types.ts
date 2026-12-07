export type SlideLayout =
    | 'title'
    | 'section'
    | 'content'
    | 'two-column'
    | 'media'
    | 'grid'
    | 'metrics'
    | 'quote'
    | 'toc'
    | 'poster';

export type SlideSurface = 'default' | 'accent' | 'inverted' | 'dark' | 'light';

export type AspectRatio = '16:9' | '4:3' | '16:10';

export type HeaderStyle = 'minimal' | 'top-bar' | 'underline' | 'none';

export interface MediaRef {
    kind: 'image-data-url' | 'svg' | 'url';
    src: string;
    alt?: string;
    width?: number;
    height?: number;
}

export interface QueryRenderPayload {
    type?: string;
    content?: {
        render?: Record<string, any>;
        data?: {
            columns?: Array<{ key?: string; label?: string; name?: string } | string>;
            rows?: any[];
        };
    };
    render?: Record<string, any>;
    data?: {
        columns?: Array<{ key?: string; label?: string; name?: string } | string>;
        rows?: any[];
    };
}

export type SlotContent =
    | { kind: 'empty' }
    | { kind: 'markdown'; value: string }
    | { kind: 'media'; value: MediaRef }
    | { kind: 'query-render'; value: QueryRenderPayload };

export interface SlideStyle {
    surface?: SlideSurface;
    align?: 'left' | 'center';
    hideChrome?: boolean;
}

export interface SlideSpec {
    __slide: 1;
    id: string;
    layout: SlideLayout;
    variant?: string;
    slots: Record<string, any>;
    style?: SlideStyle;
    notes?: string;
    tocTitle?: string;
}

export interface PresentationThemeTokens {
    background: string;
    surface: string;
    titleColor: string;
    bodyColor: string;
    mutedColor: string;
    accentColor: string;
    accentSecondary: string;
    borderColor: string;
    palette: string[];
    headingFont: string;
    bodyFont: string;
    codeFont: string;
    titleScale: number;
    bodyScale: number;
    aspectRatio: AspectRatio;
    headerStyle: HeaderStyle;
    headerColor: string;
    showSlideNumbers: boolean;
    padding: number;
    cornerRadius: number;
    posterGap: number;
    posterCellPadding: number;
    posterCellBg: string;
    posterBorderWidth: number;
    posterFontSize: number;
    posterFontWeight: string;
    posterFontStyle: string;
    posterRowBg: string;
    posterRowBorderWidth: number;
    posterRowPadding: number;
    posterArrowBg: string;
    posterArrowBorderWidth: number;
    posterArrowPadding: number;
    posterArrowLineWidth: number;
    posterArrowLineStyle: PosterArrowLineStyle;
}

export interface RenderedSlide {
    id: string;
    index: number;
    layout: SlideLayout;
    html: string;
    notes?: string;
    tocTitle?: string;
}

export interface PresentationDeckPayload {
    type: 'presentations:deck';
    __deck: 1;
    title: string;
    aspectRatio: AspectRatio;
    width: number;
    height: number;
    css: string;
    slides: RenderedSlide[];
}

export function isSlideSpec(val: unknown): val is SlideSpec {
    return Boolean(val && typeof val === 'object' && (val as any).__slide === 1);
}

export function flattenSlidesInput(input: unknown): SlideSpec[] {
    if (!input) return [];
    if (isSlideSpec(input)) return [input];
    if (Array.isArray(input)) {
        const out: SlideSpec[] = [];
        for (const item of input) {
            if (isSlideSpec(item)) {
                out.push(item);
            } else if (Array.isArray(item)) {
                out.push(...flattenSlidesInput(item));
            }
        }
        return out;
    }
    return [];
}

let slideCounter = 0;

export function nextSlideId(prefix: string): string {
    slideCounter += 1;
    const rand = Math.random().toString(36).slice(2, 9);
    return `${prefix}-${Date.now().toString(36)}-${rand}-${slideCounter}`;
}

export type PosterHorizontalAlign = 'left' | 'center' | 'right';
export type PosterVerticalAlign = 'top' | 'center' | 'bottom';
export type PosterRowVerticalAlign = 'stretch' | 'top' | 'center' | 'bottom';
export type PosterSpaceDistribution = 'end' | 'start' | 'center' | 'between' | 'evenly';
export type PosterArrowAnchor = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';
export type PosterArrowCurve = 'straight' | 'bezier' | 'elbow';
export type PosterArrowHeadStyle = 'none' | 'filled-arrow' | 'empty-arrow' | 'line-arrow' | 'disk' | 'circle' | 'diamond';
export type PosterArrowLineStyle = 'solid' | 'dashed' | 'dotted';

export interface PosterArrowSpec {
    start: PosterArrowAnchor;
    end: PosterArrowAnchor;
    curve: PosterArrowCurve;
    startStyle: PosterArrowHeadStyle;
    endStyle: PosterArrowHeadStyle;
    lineStyle?: PosterArrowLineStyle;
    lineColor?: string;
    lineWidth?: number;
}

export interface PosterCellStyle {
    backgroundColor?: string;
    color?: string;
    headingColor?: string;
    fontFamily?: string;
    headingFont?: string;
    fontSize?: number;
    fontWeight?: string;
    fontStyle?: string;
    borderColor?: string;
    borderWidth?: number;
    borderRadius?: number;
    padding?: number;
    offsetX?: number;
    offsetY?: number;
}

export interface PosterRowStyle {
    backgroundColor?: string;
    borderColor?: string;
    borderWidth?: number;
    borderRadius?: number;
    padding?: number;
    offsetX?: number;
    offsetY?: number;
}

export interface PosterSlideStyle {
    backgroundColor?: string;
    padding?: number;
    gap?: number;
}

export interface PosterCellSpec {
    __posterCell: 1;
    id: string;
    kind: 'markdown' | 'image' | 'query' | 'arrow';
    width: number;
    horizontalAlign: PosterHorizontalAlign;
    verticalAlign: PosterVerticalAlign;
    markdown?: string;
    media?: MediaRef | null;
    fit?: 'contain' | 'cover';
    query?: QueryRenderPayload | null;
    arrow?: PosterArrowSpec;
    style?: PosterCellStyle;
}

export interface PosterRowSpec {
    __posterRow: 1;
    id: string;
    height: number;
    horizontalAlign: PosterHorizontalAlign;
    verticalAlign: PosterRowVerticalAlign;
    spaceDistribution: PosterSpaceDistribution;
    cells: PosterCellSpec[];
    style?: PosterRowStyle;
}

export function isPosterCellSpec(val: unknown): val is PosterCellSpec {
    return Boolean(val && typeof val === 'object' && (val as any).__posterCell === 1);
}

export function isPosterRowSpec(val: unknown): val is PosterRowSpec {
    return Boolean(val && typeof val === 'object' && (val as any).__posterRow === 1);
}

let posterCounter = 0;

export function nextPosterId(prefix: string): string {
    posterCounter += 1;
    const rand = Math.random().toString(36).slice(2, 9);
    return `${prefix}-${Date.now().toString(36)}-${rand}-${posterCounter}`;
}
