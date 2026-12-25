import { BaseNode } from '@gravitydock/types';
import type { InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import {
    clampPercent,
    createMarkdownCell,
    createPosterRow,
    extractCellStyle,
    extractPresetRowStyle,
    posterPresetRowStyleProperties,
    posterRowLayoutProperties
} from '../poster/posterHelpers';
import { nextPosterId, type PosterCellSpec } from '../types';

export class PosterQueryInsightsRowNode extends BaseNode {
    readonly typeId = 'pres-poster-query-insights-row';
    readonly displayName = 'Poster Query + Insights Row';
    readonly description = 'Builds a two-cell poster row pairing a query render with markdown insights on either side.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Query', acceptsType: 'core:query-render' },
        { name: 'Content', acceptsType: 'core:string' }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Row', outputType: 'presentations:poster-row' }
    ];

    readonly properties: PropertyDefinition[] = [
        { name: 'content', label: 'Insights Markdown', type: 'text', defaultValue: '' },
        {
            name: 'querySide',
            label: 'Query Side',
            type: 'select',
            defaultValue: 'left',
            options: [
                { label: 'Left', value: 'left' },
                { label: 'Right', value: 'right' }
            ]
        },
        { name: 'queryWidth', label: 'Query Width (%)', type: 'number', defaultValue: 60, min: 10, step: 1 },
        ...posterRowLayoutProperties(40),
        ...posterPresetRowStyleProperties(true)
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const query = inputs['Query'] && typeof inputs['Query'] === 'object' ? inputs['Query'] : null;
        const content = String(inputs['Content'] ?? properties.content ?? '');

        const queryWidth = clampPercent(properties.queryWidth, 60);
        const textWidth = Math.max(0, 100 - queryWidth);
        const cellStyle = extractCellStyle(properties, true);

        const queryCell: PosterCellSpec = {
            __posterCell: 1,
            id: nextPosterId('pcell'),
            kind: 'query',
            width: queryWidth,
            horizontalAlign: 'left',
            verticalAlign: 'top',
            query,
            style: cellStyle
        };
        const textCell = createMarkdownCell(content, textWidth, 'left', 'top', cellStyle);

        const cells = properties.querySide === 'right'
            ? [textCell, queryCell]
            : [queryCell, textCell];

        return { Row: createPosterRow(cells, properties, 40, extractPresetRowStyle(properties)) };
    }
}
