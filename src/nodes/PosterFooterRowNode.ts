import { BaseNode } from '@gravitydock/types';
import type { InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import {
    createMarkdownCell,
    createPosterRow,
    extractCellStyle,
    extractPresetRowStyle,
    posterPresetRowStyleProperties,
    posterRowLayoutProperties
} from '../poster/posterHelpers';

export class PosterFooterRowNode extends BaseNode {
    readonly typeId = 'pres-poster-footer-row';
    readonly displayName = 'Poster Footer Row';
    readonly description = 'Builds a three-column poster footer row with left, center, and right markdown text.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Left', acceptsType: 'core:string' },
        { name: 'Center', acceptsType: 'core:string' },
        { name: 'Right', acceptsType: 'core:string' }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Row', outputType: 'presentations:poster-row' }
    ];

    readonly properties: PropertyDefinition[] = [
        { name: 'left', label: 'Left Text', type: 'string', defaultValue: '' },
        { name: 'center', label: 'Center Text', type: 'string', defaultValue: '' },
        { name: 'right', label: 'Right Text', type: 'string', defaultValue: '' },
        ...posterRowLayoutProperties(10),
        ...posterPresetRowStyleProperties(true)
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const w = 100 / 3;
        const cellStyle = extractCellStyle(properties, true);
        const cells = [
            createMarkdownCell(String(inputs['Left'] ?? properties.left ?? ''), w, 'left', 'center', cellStyle),
            createMarkdownCell(String(inputs['Center'] ?? properties.center ?? ''), w, 'center', 'center', cellStyle),
            createMarkdownCell(String(inputs['Right'] ?? properties.right ?? ''), w, 'right', 'center', cellStyle)
        ];
        return { Row: createPosterRow(cells, properties, 10, extractPresetRowStyle(properties)) };
    }
}
