import { BaseNode } from '@gravitydock/types';
import type { InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import {
    clampPercent,
    extractCellStyle,
    normalizeArrowAnchor,
    normalizeArrowCurve,
    normalizeArrowHeadStyle,
    normalizeArrowLineStyle,
    normalizeHorizontalAlign,
    normalizeVerticalAlign,
    posterArrowContainerStyleProperties,
    posterArrowStyleProperties,
    posterCellLayoutProperties,
    posterCellOffsetStyleProperties,
    resolveStyleNumber,
    resolveStyleString
} from '../poster/posterHelpers';
import { nextPosterId, type PosterCellSpec } from '../types';

const ANCHOR_OPTIONS = [
    { label: 'N (Top)', value: 'N' },
    { label: 'NE (Top-Right)', value: 'NE' },
    { label: 'E (Right)', value: 'E' },
    { label: 'SE (Bottom-Right)', value: 'SE' },
    { label: 'S (Bottom)', value: 'S' },
    { label: 'SW (Bottom-Left)', value: 'SW' },
    { label: 'W (Left)', value: 'W' },
    { label: 'NW (Top-Left)', value: 'NW' }
];

const HEAD_STYLE_OPTIONS = [
    { label: 'None', value: 'none' },
    { label: 'Filled Arrow', value: 'filled-arrow' },
    { label: 'Empty Arrow', value: 'empty-arrow' },
    { label: 'Line Arrow', value: 'line-arrow' },
    { label: 'Disk', value: 'disk' },
    { label: 'Empty Circle', value: 'circle' },
    { label: 'Diamond', value: 'diamond' }
];

export class PosterArrowCellNode extends BaseNode {
    readonly typeId = 'pres-poster-arrow-cell';
    readonly displayName = 'Poster Arrow Cell';
    readonly description = 'Builds a poster arrow cell with configurable start and end anchors, curve type, arrowheads, and styling.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [];

    readonly outputs: OutputDefinition[] = [
        { name: 'Cell', outputType: 'presentations:poster-cell' }
    ];

    readonly properties: PropertyDefinition[] = [
        {
            name: 'start',
            label: 'Start',
            type: 'select',
            defaultValue: 'W',
            options: ANCHOR_OPTIONS
        },
        {
            name: 'end',
            label: 'End',
            type: 'select',
            defaultValue: 'E',
            options: ANCHOR_OPTIONS
        },
        {
            name: 'curve',
            label: 'Curve Type',
            type: 'select',
            defaultValue: 'straight',
            options: [
                { label: 'Straight', value: 'straight' },
                { label: 'Bezier (Smooth)', value: 'bezier' },
                { label: 'Elbow (Orthogonal)', value: 'elbow' }
            ]
        },
        {
            name: 'startStyle',
            label: 'Start Style',
            type: 'select',
            defaultValue: 'none',
            options: HEAD_STYLE_OPTIONS
        },
        {
            name: 'endStyle',
            label: 'End Style',
            type: 'select',
            defaultValue: 'filled-arrow',
            options: HEAD_STYLE_OPTIONS
        },
        ...posterCellLayoutProperties(20),
        ...posterArrowStyleProperties(),
        ...posterArrowContainerStyleProperties(),
        ...posterCellOffsetStyleProperties()
    ];

    async evaluate(_inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const resolvedLineStyle = resolveStyleString(properties.lineStyle);
        const cell: PosterCellSpec = {
            __posterCell: 1,
            id: nextPosterId('pcell'),
            kind: 'arrow',
            width: clampPercent(properties.width, 20),
            horizontalAlign: normalizeHorizontalAlign(properties.horizontalAlign, 'center'),
            verticalAlign: normalizeVerticalAlign(properties.verticalAlign, 'center'),
            arrow: {
                start: normalizeArrowAnchor(properties.start, 'W'),
                end: normalizeArrowAnchor(properties.end, 'E'),
                curve: normalizeArrowCurve(properties.curve, 'straight'),
                startStyle: normalizeArrowHeadStyle(properties.startStyle, 'none'),
                endStyle: normalizeArrowHeadStyle(properties.endStyle, 'filled-arrow'),
                lineStyle: resolvedLineStyle ? normalizeArrowLineStyle(resolvedLineStyle, 'solid') : undefined,
                lineColor: resolveStyleString(properties.lineColor),
                lineWidth: resolveStyleNumber(properties.lineWidth, 1, 32)
            },
            style: extractCellStyle(properties, false)
        };
        return { Cell: cell };
    }
}
