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

export class PosterBannerRowNode extends BaseNode {
    readonly typeId = 'pres-poster-banner-row';
    readonly displayName = 'Poster Banner Row';
    readonly description = 'Builds a full-width centered markdown banner row for a poster slide.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Content', acceptsType: 'core:string' }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Row', outputType: 'presentations:poster-row' }
    ];

    readonly properties: PropertyDefinition[] = [
        { name: 'content', label: 'Banner Markdown', type: 'text', defaultValue: '' },
        ...posterRowLayoutProperties(15),
        ...posterPresetRowStyleProperties(true)
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const content = String(inputs['Content'] ?? properties.content ?? '');
        const cells = [createMarkdownCell(content, 100, 'center', 'center', extractCellStyle(properties, true))];
        return { Row: createPosterRow(cells, properties, 15, extractPresetRowStyle(properties)) };
    }
}
