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

export class PosterThreeColumnRowNode extends BaseNode {
    readonly typeId = 'pres-poster-three-col-row';
    readonly displayName = 'Poster 3-Column Row';
    readonly description = 'Builds a poster row with three equal-width markdown columns.';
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
        { name: 'left', label: 'Left Markdown', type: 'text', defaultValue: '' },
        { name: 'center', label: 'Center Markdown', type: 'text', defaultValue: '' },
        { name: 'right', label: 'Right Markdown', type: 'text', defaultValue: '' },
        ...posterRowLayoutProperties(30),
        ...posterPresetRowStyleProperties(true)
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const w = 100 / 3;
        const cellStyle = extractCellStyle(properties, true);
        const cells = [
            createMarkdownCell(String(inputs['Left'] ?? properties.left ?? ''), w, 'left', 'top', cellStyle),
            createMarkdownCell(String(inputs['Center'] ?? properties.center ?? ''), w, 'left', 'top', cellStyle),
            createMarkdownCell(String(inputs['Right'] ?? properties.right ?? ''), w, 'left', 'top', cellStyle)
        ];
        return { Row: createPosterRow(cells, properties, 30, extractPresetRowStyle(properties)) };
    }
}
