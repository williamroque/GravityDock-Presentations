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
    posterCellOffsetStyleProperties,
    posterCellTypographyProperties
} from '../poster/posterHelpers';
import { nextPosterId, type PosterCellSpec } from '../types';

export class PosterMarkdownCellNode extends BaseNode {
    readonly typeId = 'pres-poster-markdown-cell';
    readonly displayName = 'Poster Markdown Cell';
    readonly description = 'Builds a poster cell rendering markdown content with configurable width, alignment, typography, and styling.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Content', acceptsType: 'core:string' }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Cell', outputType: 'presentations:poster-cell' }
    ];

    readonly properties: PropertyDefinition[] = [
        { name: 'content', label: 'Markdown Content', type: 'text', defaultValue: '' },
        ...posterCellLayoutProperties(50),
        ...posterCellTypographyProperties(),
        ...posterCellContainerStyleProperties(),
        ...posterCellOffsetStyleProperties()
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const markdown = String(inputs['Content'] ?? properties.content ?? '');
        const cell: PosterCellSpec = {
            __posterCell: 1,
            id: nextPosterId('pcell'),
            kind: 'markdown',
            width: clampPercent(properties.width, 50),
            horizontalAlign: normalizeHorizontalAlign(properties.horizontalAlign, 'left'),
            verticalAlign: normalizeVerticalAlign(properties.verticalAlign, 'top'),
            markdown,
            style: extractCellStyle(properties, true)
        };
        return { Cell: cell };
    }
}
