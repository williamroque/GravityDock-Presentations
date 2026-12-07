import type { PropertyDefinition } from '@gravitydock/types';
import {
    nextPosterId,
    type PosterArrowAnchor,
    type PosterArrowCurve,
    type PosterArrowHeadStyle,
    type PosterArrowLineStyle,
    type PosterCellSpec,
    type PosterCellStyle,
    type PosterHorizontalAlign,
    type PosterRowSpec,
    type PosterRowStyle,
    type PosterRowVerticalAlign,
    type PosterSpaceDistribution,
    type PosterVerticalAlign
} from '../types';

const PKG_THEME = 'theme:com.gravitydock.presentations';

export function clampPercent(val: unknown, fallback: number): number {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(0, Math.min(100, n));
}

export function normalizeHorizontalAlign(val: unknown, fallback: PosterHorizontalAlign = 'left'): PosterHorizontalAlign {
    return val === 'center' || val === 'right' || val === 'left' ? val : fallback;
}

export function normalizeVerticalAlign(val: unknown, fallback: PosterVerticalAlign = 'top'): PosterVerticalAlign {
    return val === 'center' || val === 'bottom' || val === 'top' ? val : fallback;
}

export function normalizeRowVerticalAlign(val: unknown, fallback: PosterRowVerticalAlign = 'stretch'): PosterRowVerticalAlign {
    return val === 'top' || val === 'center' || val === 'bottom' || val === 'stretch' ? val : fallback;
}

export function normalizeSpaceDistribution(val: unknown, fallback: PosterSpaceDistribution = 'end'): PosterSpaceDistribution {
    return val === 'start' || val === 'center' || val === 'between' || val === 'evenly' || val === 'end' ? val : fallback;
}

export function resolveStyleString(val: unknown): string | undefined {
    if (typeof val !== 'string') return undefined;
    const trimmed = val.trim();
    if (!trimmed || trimmed.startsWith('theme:')) return undefined;
    return trimmed.startsWith('custom:') ? trimmed.slice(7).trim() || undefined : trimmed;
}

export function resolveStyleNumber(val: unknown, min = 0, max = 400): number | undefined {
    if (val === undefined || val === null || val === '') return undefined;
    const raw = typeof val === 'string' && val.startsWith('custom:') ? val.slice(7) : val;
    if (typeof raw === 'string' && raw.startsWith('theme:')) return undefined;
    const n = Number(raw);
    if (!Number.isFinite(n)) return undefined;
    return Math.max(min, Math.min(max, n));
}

export function posterCellLayoutProperties(defaultWidth = 50): PropertyDefinition[] {
    return [
        { name: 'width', label: 'Width (%)', type: 'number', defaultValue: defaultWidth, min: 0, step: 1 },
        {
            name: 'horizontalAlign',
            label: 'Horizontal Align',
            type: 'select',
            defaultValue: 'left',
            options: [
                { label: 'Left', value: 'left' },
                { label: 'Center', value: 'center' },
                { label: 'Right', value: 'right' }
            ]
        },
        {
            name: 'verticalAlign',
            label: 'Vertical Align',
            type: 'select',
            defaultValue: 'top',
            options: [
                { label: 'Top', value: 'top' },
                { label: 'Center', value: 'center' },
                { label: 'Bottom', value: 'bottom' }
            ]
        }
    ];
}

export function normalizeArrowAnchor(val: unknown, fallback: PosterArrowAnchor = 'W'): PosterArrowAnchor {
    return val === 'N' || val === 'NE' || val === 'E' || val === 'SE' || val === 'S' || val === 'SW' || val === 'W' || val === 'NW'
        ? val
        : fallback;
}

export function normalizeArrowCurve(val: unknown, fallback: PosterArrowCurve = 'straight'): PosterArrowCurve {
    return val === 'straight' || val === 'bezier' || val === 'elbow' ? val : fallback;
}

export function normalizeArrowHeadStyle(val: unknown, fallback: PosterArrowHeadStyle = 'none'): PosterArrowHeadStyle {
    return val === 'none' || val === 'filled-arrow' || val === 'empty-arrow' || val === 'line-arrow' || val === 'disk' || val === 'circle' || val === 'diamond'
        ? val
        : fallback;
}

export function normalizeArrowLineStyle(val: unknown, fallback: PosterArrowLineStyle = 'solid'): PosterArrowLineStyle {
    return val === 'solid' || val === 'dashed' || val === 'dotted' ? val : fallback;
}

export function posterArrowContainerStyleProperties(): PropertyDefinition[] {
    return [
        { name: 'backgroundColor', label: 'Background Color', type: 'style', styleType: 'color', category: 'style', defaultValue: `${PKG_THEME}.presPosterArrowBg` },
        { name: 'borderColor', label: 'Border Color', type: 'style', styleType: 'color', category: 'style', defaultValue: `${PKG_THEME}.presBorderColor` },
        { name: 'borderWidth', label: 'Border Width (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: `${PKG_THEME}.presPosterArrowBorderWidth` },
        { name: 'borderRadius', label: 'Corner Radius (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: `${PKG_THEME}.presCornerRadius` },
        { name: 'padding', label: 'Padding (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: `${PKG_THEME}.presPosterArrowPadding` }
    ];
}

export function posterArrowStyleProperties(): PropertyDefinition[] {
    return [
        { name: 'lineColor', label: 'Line Color', type: 'style', styleType: 'color', category: 'style', defaultValue: `${PKG_THEME}.presAccentColor` },
        { name: 'lineWidth', label: 'Line Width (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: `${PKG_THEME}.presPosterArrowLineWidth` },
        {
            name: 'lineStyle',
            label: 'Line Style',
            type: 'style',
            styleType: 'select',
            category: 'style',
            defaultValue: `${PKG_THEME}.presPosterArrowLineStyle`,
            options: [
                { label: 'Solid', value: 'solid' },
                { label: 'Dashed', value: 'dashed' },
                { label: 'Dotted', value: 'dotted' }
            ]
        }
    ];
}

export function posterCellContainerStyleProperties(): PropertyDefinition[] {
    return [
        { name: 'backgroundColor', label: 'Background Color', type: 'style', styleType: 'color', category: 'style', defaultValue: `${PKG_THEME}.presPosterCellBg` },
        { name: 'borderColor', label: 'Border Color', type: 'style', styleType: 'color', category: 'style', defaultValue: `${PKG_THEME}.presBorderColor` },
        { name: 'borderWidth', label: 'Border Width (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: `${PKG_THEME}.presPosterBorderWidth` },
        { name: 'borderRadius', label: 'Corner Radius (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: `${PKG_THEME}.presCornerRadius` },
        { name: 'padding', label: 'Padding (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: `${PKG_THEME}.presPosterCellPadding` }
    ];
}

export function posterCellOffsetStyleProperties(): PropertyDefinition[] {
    return [
        { name: 'offsetX', label: 'Content X Offset (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: 0, step: 1 },
        { name: 'offsetY', label: 'Content Y Offset (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: 0, step: 1 }
    ];
}

export function posterCellTypographyProperties(): PropertyDefinition[] {
    return [
        { name: 'fontFamily', label: 'Font Family', type: 'style', styleType: 'font', category: 'style', defaultValue: `${PKG_THEME}.presBodyFont` },
        { name: 'headingFont', label: 'Heading Font', type: 'style', styleType: 'font', category: 'style', defaultValue: `${PKG_THEME}.presHeadingFont` },
        { name: 'fontSize', label: 'Font Size (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: `${PKG_THEME}.presPosterFontSize` },
        {
            name: 'fontWeight',
            label: 'Font Weight',
            type: 'style',
            styleType: 'select',
            category: 'style',
            defaultValue: `${PKG_THEME}.presPosterFontWeight`,
            options: [
                { label: 'Normal', value: 'normal' },
                { label: 'Medium', value: '500' },
                { label: 'Semibold', value: '600' },
                { label: 'Bold', value: '700' }
            ]
        },
        {
            name: 'fontStyle',
            label: 'Font Style',
            type: 'style',
            styleType: 'select',
            category: 'style',
            defaultValue: `${PKG_THEME}.presPosterFontStyle`,
            options: [
                { label: 'Normal', value: 'normal' },
                { label: 'Italic', value: 'italic' }
            ]
        },
        { name: 'color', label: 'Text Color', type: 'style', styleType: 'color', category: 'style', defaultValue: `${PKG_THEME}.presBodyColor` },
        { name: 'headingColor', label: 'Heading Color', type: 'style', styleType: 'color', category: 'style', defaultValue: `${PKG_THEME}.presTitleColor` }
    ];
}

export function posterRowContainerStyleProperties(): PropertyDefinition[] {
    return [
        { name: 'backgroundColor', label: 'Row Background', type: 'style', styleType: 'color', category: 'style', defaultValue: `${PKG_THEME}.presPosterRowBg` },
        { name: 'borderColor', label: 'Row Border Color', type: 'style', styleType: 'color', category: 'style', defaultValue: `${PKG_THEME}.presBorderColor` },
        { name: 'borderWidth', label: 'Row Border Width (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: `${PKG_THEME}.presPosterRowBorderWidth` },
        { name: 'borderRadius', label: 'Row Corner Radius (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: `${PKG_THEME}.presCornerRadius` },
        { name: 'padding', label: 'Row Padding (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: `${PKG_THEME}.presPosterRowPadding` }
    ];
}

export function posterRowLayoutProperties(defaultHeight = 30): PropertyDefinition[] {
    return [
        { name: 'height', label: 'Height (%)', type: 'number', defaultValue: defaultHeight, min: 0, step: 1 },
        {
            name: 'horizontalAlign',
            label: 'Horizontal Align',
            type: 'select',
            defaultValue: 'left',
            options: [
                { label: 'Left', value: 'left' },
                { label: 'Center', value: 'center' },
                { label: 'Right', value: 'right' }
            ]
        },
        {
            name: 'verticalAlign',
            label: 'Vertical Align',
            type: 'select',
            defaultValue: 'stretch',
            options: [
                { label: 'Stretch', value: 'stretch' },
                { label: 'Top', value: 'top' },
                { label: 'Center', value: 'center' },
                { label: 'Bottom', value: 'bottom' }
            ]
        },
        {
            name: 'spaceDistribution',
            label: 'Remaining Space',
            type: 'select',
            defaultValue: 'end',
            options: [
                { label: 'At End (Pack Start)', value: 'end' },
                { label: 'At Beginning (Pack End)', value: 'start' },
                { label: 'Pack Center', value: 'center' },
                { label: 'In Between', value: 'between' },
                { label: 'Spread Equally', value: 'evenly' }
            ]
        }
    ];
}

export function extractCellStyle(properties: Record<string, any>, includeTypography: boolean): PosterCellStyle {
    const style: PosterCellStyle = {
        backgroundColor: resolveStyleString(properties.backgroundColor),
        borderColor: resolveStyleString(properties.borderColor),
        borderWidth: resolveStyleNumber(properties.borderWidth, 0, 24),
        borderRadius: resolveStyleNumber(properties.borderRadius, 0, 64),
        padding: resolveStyleNumber(properties.padding, 0, 160),
        offsetX: resolveStyleNumber(properties.offsetX, -2000, 2000),
        offsetY: resolveStyleNumber(properties.offsetY, -2000, 2000)
    };
    if (includeTypography) {
        style.fontFamily = resolveStyleString(properties.fontFamily);
        style.headingFont = resolveStyleString(properties.headingFont);
        style.fontSize = resolveStyleNumber(properties.fontSize, 8, 120);
        style.fontWeight = resolveStyleString(properties.fontWeight);
        style.fontStyle = resolveStyleString(properties.fontStyle);
        style.color = resolveStyleString(properties.color);
        style.headingColor = resolveStyleString(properties.headingColor);
    }
    return style;
}

export function extractRowStyle(properties: Record<string, any>): PosterRowStyle {
    return {
        backgroundColor: resolveStyleString(properties.backgroundColor),
        borderColor: resolveStyleString(properties.borderColor),
        borderWidth: resolveStyleNumber(properties.borderWidth, 0, 24),
        borderRadius: resolveStyleNumber(properties.borderRadius, 0, 64),
        padding: resolveStyleNumber(properties.padding, 0, 160),
        offsetX: resolveStyleNumber(properties.offsetX, -2000, 2000),
        offsetY: resolveStyleNumber(properties.offsetY, -2000, 2000)
    };
}

export function posterPresetRowStyleProperties(includeTypography = true): PropertyDefinition[] {
    return [
        ...(includeTypography ? posterCellTypographyProperties() : []),
        ...posterCellContainerStyleProperties(),
        { name: 'rowBackgroundColor', label: 'Row Background', type: 'style', styleType: 'color', category: 'style', defaultValue: `${PKG_THEME}.presPosterRowBg` },
        { name: 'rowBorderColor', label: 'Row Border Color', type: 'style', styleType: 'color', category: 'style', defaultValue: `${PKG_THEME}.presBorderColor` },
        { name: 'rowBorderWidth', label: 'Row Border Width (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: `${PKG_THEME}.presPosterRowBorderWidth` },
        { name: 'rowBorderRadius', label: 'Row Corner Radius (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: `${PKG_THEME}.presCornerRadius` },
        { name: 'rowPadding', label: 'Row Padding (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: `${PKG_THEME}.presPosterRowPadding` }
    ];
}

export function extractPresetRowStyle(properties: Record<string, any>): PosterRowStyle {
    return {
        backgroundColor: resolveStyleString(properties.rowBackgroundColor),
        borderColor: resolveStyleString(properties.rowBorderColor),
        borderWidth: resolveStyleNumber(properties.rowBorderWidth, 0, 24),
        borderRadius: resolveStyleNumber(properties.rowBorderRadius, 0, 64),
        padding: resolveStyleNumber(properties.rowPadding, 0, 160)
    };
}

export function createMarkdownCell(
    markdown: string,
    width: number,
    horizontalAlign: PosterHorizontalAlign = 'left',
    verticalAlign: PosterVerticalAlign = 'top',
    style?: PosterCellStyle
): PosterCellSpec {
    return {
        __posterCell: 1,
        id: nextPosterId('pcell'),
        kind: 'markdown',
        width: clampPercent(width, 50),
        horizontalAlign,
        verticalAlign,
        markdown,
        style
    };
}

export function createPosterRow(
    cells: PosterCellSpec[],
    properties: Record<string, any> = {},
    defaultHeight = 30,
    rowStyle?: PosterRowStyle
): PosterRowSpec {
    return {
        __posterRow: 1,
        id: nextPosterId('prow'),
        height: clampPercent(properties.height, defaultHeight),
        horizontalAlign: normalizeHorizontalAlign(properties.horizontalAlign, 'left'),
        verticalAlign: normalizeRowVerticalAlign(properties.verticalAlign, 'stretch'),
        spaceDistribution: normalizeSpaceDistribution(properties.spaceDistribution, 'end'),
        cells,
        style: rowStyle ?? extractRowStyle(properties)
    };
}
