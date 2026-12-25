import { BaseNode } from '@gravitydock/types';
import type { InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import {
    clampPercent,
    extractCellStyle,
    normalizeHorizontalAlign,
    normalizeVerticalAlign,
    posterCellContainerStyleProperties,
    posterCellLayoutProperties,
    posterCellTypographyProperties
} from '../poster/posterHelpers';
import { nextPosterId, type PosterCellSpec } from '../types';

export class PosterQueryCellNode extends BaseNode {
    readonly typeId = 'pres-poster-query-cell';
    readonly displayName = 'Poster Query Cell';
    readonly description = 'Builds a poster cell rendering a query-render visualization with configurable width, alignment, and styling.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Query', acceptsType: 'core:query-render' }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Cell', outputType: 'presentations:poster-cell' }
    ];

    readonly properties: PropertyDefinition[] = [
        ...posterCellLayoutProperties(50),
        ...posterCellTypographyProperties(),
        ...posterCellContainerStyleProperties()
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const query = inputs['Query'] && typeof inputs['Query'] === 'object' ? inputs['Query'] : null;
        const cell: PosterCellSpec = {
            __posterCell: 1,
            id: nextPosterId('pcell'),
            kind: 'query',
            width: clampPercent(properties.width, 50),
            horizontalAlign: normalizeHorizontalAlign(properties.horizontalAlign, 'left'),
            verticalAlign: normalizeVerticalAlign(properties.verticalAlign, 'top'),
            query,
            style: extractCellStyle(properties, true)
        };
        return { Cell: cell };
    }
}
