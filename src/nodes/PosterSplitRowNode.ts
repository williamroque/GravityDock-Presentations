import { BaseNode } from '@gravitydock/types';
import type { GravityDockAPI, InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import { resolveMediaRef } from '../media/imageEncoder';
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

declare const gravityDock: GravityDockAPI;

export class PosterSplitRowNode extends BaseNode {
    readonly typeId = 'pres-poster-split-row';
    readonly displayName = 'Poster Split Row';
    readonly description = 'Builds a two-cell poster row pairing an image or SVG with markdown content on either side.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Image', acceptsType: ['core:image', 'core:svg', 'core:path', 'core:string'] },
        { name: 'Content', acceptsType: 'core:string' }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Row', outputType: 'presentations:poster-row' }
    ];

    readonly properties: PropertyDefinition[] = [
        { name: 'content', label: 'Markdown Content', type: 'text', defaultValue: '' },
        {
            name: 'imageSide',
            label: 'Image Side',
            type: 'select',
            defaultValue: 'left',
            options: [
                { label: 'Left', value: 'left' },
                { label: 'Right', value: 'right' }
            ]
        },
        { name: 'imageWidth', label: 'Image Width (%)', type: 'number', defaultValue: 40, min: 5, step: 1 },
        {
            name: 'fit',
            label: 'Image Fit',
            type: 'select',
            defaultValue: 'contain',
            options: [
                { label: 'Contain', value: 'contain' },
                { label: 'Cover', value: 'cover' }
            ]
        },
        ...posterRowLayoutProperties(35),
        ...posterPresetRowStyleProperties(true)
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const api = typeof gravityDock !== 'undefined' ? gravityDock : undefined;
        const media = inputs['Image'] ? await resolveMediaRef(inputs['Image'], undefined, api, '') : null;
        const content = String(inputs['Content'] ?? properties.content ?? '');

        const imageWidth = clampPercent(properties.imageWidth, 40);
        const textWidth = Math.max(0, 100 - imageWidth);
        const textStyle = extractCellStyle(properties, true);
        const containerStyle = extractCellStyle(properties, false);

        const imageCell: PosterCellSpec = {
            __posterCell: 1,
            id: nextPosterId('pcell'),
            kind: 'image',
            width: imageWidth,
            horizontalAlign: 'center',
            verticalAlign: 'center',
            media,
            fit: properties.fit === 'cover' ? 'cover' : 'contain',
            style: containerStyle
        };
        const textCell = createMarkdownCell(content, textWidth, 'left', 'center', textStyle);

        const cells = properties.imageSide === 'right'
            ? [textCell, imageCell]
            : [imageCell, textCell];

        return { Row: createPosterRow(cells, properties, 35, extractPresetRowStyle(properties)) };
    }
}
