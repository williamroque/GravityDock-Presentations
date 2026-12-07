import type { ThemeSection } from '@gravitydock/types';
import type { AspectRatio, HeaderStyle, PosterArrowLineStyle, PresentationThemeTokens } from './types';

const PKG_ID = 'com.gravitydock.presentations';

export const PresentationThemeSections: ThemeSection[] = [
    {
        name: 'Presentations: Colors',
        packageId: PKG_ID,
        variables: [
            { key: 'presBackground', label: 'Slide Background', type: 'color', defaultValue: '#ffffff', section: 'Presentations: Colors', packageId: PKG_ID },
            { key: 'presSurface', label: 'Card / Surface', type: 'color', defaultValue: '#f8fafc', section: 'Presentations: Colors', packageId: PKG_ID },
            { key: 'presTitleColor', label: 'Title Color', type: 'color', defaultValue: '#0f172a', section: 'Presentations: Colors', packageId: PKG_ID },
            { key: 'presBodyColor', label: 'Body Text Color', type: 'color', defaultValue: '#334155', section: 'Presentations: Colors', packageId: PKG_ID },
            { key: 'presMutedColor', label: 'Muted / Caption Color', type: 'color', defaultValue: '#64748b', section: 'Presentations: Colors', packageId: PKG_ID },
            { key: 'presAccentColor', label: 'Primary Accent', type: 'color', defaultValue: '#ff5a5f', section: 'Presentations: Colors', packageId: PKG_ID },
            { key: 'presAccentSecondary', label: 'Secondary Accent', type: 'color', defaultValue: '#10b981', section: 'Presentations: Colors', packageId: PKG_ID },
            { key: 'presBorderColor', label: 'Border / Divider Color', type: 'color', defaultValue: '#e2e8f0', section: 'Presentations: Colors', packageId: PKG_ID },
            { key: 'presPalette', label: 'Card Palette', type: 'palette' as any, defaultValue: '#ff5a5f,#3b82f6,#10b981,#f59e0b,#8b5cf6,#06b6d4', section: 'Presentations: Colors', packageId: PKG_ID }
        ]
    },
    {
        name: 'Presentations: Typography',
        packageId: PKG_ID,
        variables: [
            {
                key: 'presHeadingFont',
                label: 'Heading Font',
                type: 'font',
                defaultValue: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                section: 'Presentations: Typography',
                packageId: PKG_ID
            },
            {
                key: 'presBodyFont',
                label: 'Body Font',
                type: 'font',
                defaultValue: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                section: 'Presentations: Typography',
                packageId: PKG_ID
            },
            {
                key: 'presCodeFont',
                label: 'Code Font',
                type: 'font',
                defaultValue: '"JetBrains Mono", "SF Mono", Menlo, Monaco, Consolas, monospace',
                section: 'Presentations: Typography',
                packageId: PKG_ID
            },
            { key: 'presTitleScale', label: 'Title Scale', type: 'number', defaultValue: '1', section: 'Presentations: Typography', packageId: PKG_ID },
            { key: 'presBodyScale', label: 'Body Scale', type: 'number', defaultValue: '1', section: 'Presentations: Typography', packageId: PKG_ID }
        ]
    },
    {
        name: 'Presentations: Layout & Chrome',
        packageId: PKG_ID,
        variables: [
            {
                key: 'presAspectRatio',
                label: 'Aspect Ratio',
                type: 'select',
                defaultValue: '16:9',
                options: [
                    { label: '16:9 Widescreen', value: '16:9' },
                    { label: '4:3 Classic', value: '4:3' },
                    { label: '16:10', value: '16:10' }
                ],
                section: 'Presentations: Layout & Chrome',
                packageId: PKG_ID
            },
            {
                key: 'presHeaderStyle',
                label: 'Header Style',
                type: 'select',
                defaultValue: 'minimal',
                options: [
                    { label: 'Minimal Top Rule', value: 'minimal' },
                    { label: 'Colored Top Bar', value: 'top-bar' },
                    { label: 'Title Underline', value: 'underline' },
                    { label: 'None', value: 'none' }
                ],
                section: 'Presentations: Layout & Chrome',
                packageId: PKG_ID
            },
            { key: 'presHeaderColor', label: 'Header Bar / Rule Color', type: 'color', defaultValue: '#0f172a', section: 'Presentations: Layout & Chrome', packageId: PKG_ID },
            { key: 'presShowSlideNumbers', label: 'Show Slide Numbers', type: 'select', defaultValue: 'true', options: [{ label: 'Yes', value: 'true' }, { label: 'No', value: 'false' }], section: 'Presentations: Layout & Chrome', packageId: PKG_ID },
            { key: 'presPadding', label: 'Slide Padding (px)', type: 'number', defaultValue: '88', section: 'Presentations: Layout & Chrome', packageId: PKG_ID },
            { key: 'presCornerRadius', label: 'Corner Radius (px)', type: 'number', defaultValue: '16', section: 'Presentations: Layout & Chrome', packageId: PKG_ID }
        ]
    },
    {
        name: 'Presentations: Poster',
        packageId: PKG_ID,
        variables: [
            { key: 'presPosterGap', label: 'Poster Gap (px)', type: 'number', defaultValue: '16', section: 'Presentations: Poster', packageId: PKG_ID },
            { key: 'presPosterCellPadding', label: 'Poster Cell Padding (px)', type: 'number', defaultValue: '24', section: 'Presentations: Poster', packageId: PKG_ID },
            { key: 'presPosterCellBg', label: 'Poster Cell Background', type: 'color', defaultValue: '#f8fafc', section: 'Presentations: Poster', packageId: PKG_ID },
            { key: 'presPosterBorderWidth', label: 'Poster Cell Border Width (px)', type: 'number', defaultValue: '1', section: 'Presentations: Poster', packageId: PKG_ID },
            { key: 'presPosterFontSize', label: 'Poster Base Font Size (px)', type: 'number', defaultValue: '22', section: 'Presentations: Poster', packageId: PKG_ID },
            {
                key: 'presPosterFontWeight',
                label: 'Poster Font Weight',
                type: 'select',
                defaultValue: 'normal',
                options: [
                    { label: 'Normal', value: 'normal' },
                    { label: 'Medium', value: '500' },
                    { label: 'Semibold', value: '600' },
                    { label: 'Bold', value: '700' }
                ],
                section: 'Presentations: Poster',
                packageId: PKG_ID
            },
            {
                key: 'presPosterFontStyle',
                label: 'Poster Font Style',
                type: 'select',
                defaultValue: 'normal',
                options: [
                    { label: 'Normal', value: 'normal' },
                    { label: 'Italic', value: 'italic' }
                ],
                section: 'Presentations: Poster',
                packageId: PKG_ID
            },
            { key: 'presPosterRowBg', label: 'Poster Row Background', type: 'color', defaultValue: 'transparent', section: 'Presentations: Poster', packageId: PKG_ID },
            { key: 'presPosterRowBorderWidth', label: 'Poster Row Border Width (px)', type: 'number', defaultValue: '0', section: 'Presentations: Poster', packageId: PKG_ID },
            { key: 'presPosterRowPadding', label: 'Poster Row Padding (px)', type: 'number', defaultValue: '0', section: 'Presentations: Poster', packageId: PKG_ID },
            { key: 'presPosterArrowBg', label: 'Poster Arrow Background', type: 'color', defaultValue: 'transparent', section: 'Presentations: Poster', packageId: PKG_ID },
            { key: 'presPosterArrowBorderWidth', label: 'Poster Arrow Border Width (px)', type: 'number', defaultValue: '0', section: 'Presentations: Poster', packageId: PKG_ID },
            { key: 'presPosterArrowPadding', label: 'Poster Arrow Padding (px)', type: 'number', defaultValue: '0', section: 'Presentations: Poster', packageId: PKG_ID },
            { key: 'presPosterArrowLineWidth', label: 'Poster Arrow Line Width (px)', type: 'number', defaultValue: '3', section: 'Presentations: Poster', packageId: PKG_ID },
            {
                key: 'presPosterArrowLineStyle',
                label: 'Poster Arrow Line Style',
                type: 'select',
                defaultValue: 'solid',
                options: [
                    { label: 'Solid', value: 'solid' },
                    { label: 'Dashed', value: 'dashed' },
                    { label: 'Dotted', value: 'dotted' }
                ],
                section: 'Presentations: Poster',
                packageId: PKG_ID
            }
        ]
    }
];

function stripCustomPrefix(val: unknown, fallback: string): string {
    if (typeof val !== 'string' || !val.trim()) return fallback;
    if (val.startsWith('theme:') || val === '#00000000') return fallback;
    return val.startsWith('custom:') ? val.slice(7).trim() || fallback : val.trim();
}

function parseNumber(val: unknown, fallback: number): number {
    const raw = typeof val === 'string' && val.startsWith('custom:') ? val.slice(7) : val;
    const n = Number(raw);
    return Number.isFinite(n) ? n : fallback;
}

export function resolvePresentationTheme(props: Record<string, any> = {}): PresentationThemeTokens {
    const paletteRaw = stripCustomPrefix(
        props.presPalette,
        '#ff5a5f,#3b82f6,#10b981,#f59e0b,#8b5cf6,#06b6d4'
    );
    const palette = paletteRaw.split(',').map(s => s.trim()).filter(Boolean);

    const aspectRaw = stripCustomPrefix(props.presAspectRatio, '16:9');
    const aspectRatio: AspectRatio = (aspectRaw === '4:3' || aspectRaw === '16:10') ? aspectRaw : '16:9';

    const headerRaw = stripCustomPrefix(props.presHeaderStyle, 'minimal');
    const headerStyle: HeaderStyle = (headerRaw === 'top-bar' || headerRaw === 'underline' || headerRaw === 'none')
        ? headerRaw
        : 'minimal';

    const showNumsRaw = stripCustomPrefix(props.presShowSlideNumbers, 'true');
    const showSlideNumbers = showNumsRaw !== 'false' && showNumsRaw !== '0';

    const arrowLineStyleRaw = stripCustomPrefix(props.presPosterArrowLineStyle, 'solid');
    const posterArrowLineStyle: PosterArrowLineStyle = (arrowLineStyleRaw === 'dashed' || arrowLineStyleRaw === 'dotted')
        ? arrowLineStyleRaw
        : 'solid';

    return {
        background: stripCustomPrefix(props.presBackground, '#ffffff'),
        surface: stripCustomPrefix(props.presSurface, '#f8fafc'),
        titleColor: stripCustomPrefix(props.presTitleColor, '#0f172a'),
        bodyColor: stripCustomPrefix(props.presBodyColor, '#334155'),
        mutedColor: stripCustomPrefix(props.presMutedColor, '#64748b'),
        accentColor: stripCustomPrefix(props.presAccentColor, '#ff5a5f'),
        accentSecondary: stripCustomPrefix(props.presAccentSecondary, '#10b981'),
        borderColor: stripCustomPrefix(props.presBorderColor, '#e2e8f0'),
        palette: palette.length > 0 ? palette : ['#ff5a5f', '#3b82f6', '#10b981'],
        headingFont: stripCustomPrefix(props.presHeadingFont, '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'),
        bodyFont: stripCustomPrefix(props.presBodyFont, '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'),
        codeFont: stripCustomPrefix(props.presCodeFont, '"JetBrains Mono", "SF Mono", Menlo, Monaco, Consolas, monospace'),
        titleScale: Math.max(0.5, Math.min(2, parseNumber(props.presTitleScale, 1))),
        bodyScale: Math.max(0.5, Math.min(2, parseNumber(props.presBodyScale, 1))),
        aspectRatio,
        headerStyle,
        headerColor: stripCustomPrefix(props.presHeaderColor, '#0f172a'),
        showSlideNumbers,
        padding: Math.max(24, Math.min(180, parseNumber(props.presPadding, 88))),
        cornerRadius: Math.max(0, Math.min(48, parseNumber(props.presCornerRadius, 16))),
        posterGap: Math.max(0, Math.min(120, parseNumber(props.presPosterGap, 16))),
        posterCellPadding: Math.max(0, Math.min(160, parseNumber(props.presPosterCellPadding, 24))),
        posterCellBg: stripCustomPrefix(props.presPosterCellBg, '#f8fafc'),
        posterBorderWidth: Math.max(0, Math.min(24, parseNumber(props.presPosterBorderWidth, 1))),
        posterFontSize: Math.max(10, Math.min(96, parseNumber(props.presPosterFontSize, 22))),
        posterFontWeight: stripCustomPrefix(props.presPosterFontWeight, 'normal'),
        posterFontStyle: stripCustomPrefix(props.presPosterFontStyle, 'normal'),
        posterRowBg: stripCustomPrefix(props.presPosterRowBg, 'transparent'),
        posterRowBorderWidth: Math.max(0, Math.min(24, parseNumber(props.presPosterRowBorderWidth, 0))),
        posterRowPadding: Math.max(0, Math.min(160, parseNumber(props.presPosterRowPadding, 0))),
        posterArrowBg: stripCustomPrefix(props.presPosterArrowBg, 'transparent'),
        posterArrowBorderWidth: Math.max(0, Math.min(24, parseNumber(props.presPosterArrowBorderWidth, 0))),
        posterArrowPadding: Math.max(0, Math.min(160, parseNumber(props.presPosterArrowPadding, 0))),
        posterArrowLineWidth: Math.max(1, Math.min(32, parseNumber(props.presPosterArrowLineWidth, 3))),
        posterArrowLineStyle
    };
}

export function getContrastTextColor(hexOrCss: string): string {
    const hex = hexOrCss.trim().replace(/^#/, '');
    if (!/^[0-9a-fA-F]{6}$/.test(hex) && !/^[0-9a-fA-F]{3}$/.test(hex)) {
        return '#ffffff';
    }
    const full = hex.length === 3
        ? hex.split('').map(c => c + c).join('')
        : hex;
    const r = parseInt(full.slice(0, 2), 16) / 255;
    const g = parseInt(full.slice(2, 4), 16) / 255;
    const b = parseInt(full.slice(4, 6), 16) / 255;

    const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    const lum = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
    return lum > 0.45 ? '#0f172a' : '#ffffff';
}

export function getDimensionsForAspectRatio(aspectRatio: AspectRatio): { width: number; height: number } {
    switch (aspectRatio) {
        case '4:3':
            return { width: 1440, height: 1080 };
        case '16:10':
            return { width: 1728, height: 1080 };
        case '16:9':
        default:
            return { width: 1920, height: 1080 };
    }
}
