export type SlideLayout =
    | 'title'
    | 'section'
    | 'content'
    | 'two-column'
    | 'media'
    | 'grid'
    | 'metrics'
    | 'quote'
    | 'toc';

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
    fullHtml: string;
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
    return `${prefix}-${slideCounter}`;
}
