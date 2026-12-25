import { BaseNode } from '@gravitydock/types';
import type { GravityDockAPI, InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import { resolveMediaRef } from '../media/imageEncoder';
import {
    clampPercent,
    extractCellStyle,
    normalizeHorizontalAlign,
    normalizeVerticalAlign,
    posterCellContainerStyleProperties,
    posterCellLayoutProperties,
    posterCellOffsetStyleProperties
} from '../poster/posterHelpers';
import { nextPosterId, type PosterCellSpec } from '../types';

declare const gravityDock: GravityDockAPI;

export class PosterImageCellNode extends BaseNode {
    readonly typeId = 'pres-poster-image-cell';
    readonly displayName = 'Poster Image Cell';
    readonly description = 'Builds a poster cell displaying an image, SVG, or render with configurable fit, alignment, and styling.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Image', acceptsType: ['core:image', 'core:svg', 'core:render', 'core:path', 'core:string'] }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Cell', outputType: 'presentations:poster-cell' }
    ];

    readonly properties: PropertyDefinition[] = [
        {
            name: 'imagePath',
            label: 'Image File (Optional)',
            type: 'filepath',
            defaultValue: '',
            filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'] }]
        },
        { name: 'alt', label: 'Alt Text', type: 'string', defaultValue: '' },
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
        ...posterCellLayoutProperties(50),
        ...posterCellContainerStyleProperties(),
        ...posterCellOffsetStyleProperties()
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const api = typeof gravityDock !== 'undefined' ? gravityDock : undefined;
        const alt = String(properties.alt ?? '');
        const media = await resolveMediaRef(inputs['Image'], properties.imagePath, api, alt);
        const fit = properties.fit === 'cover' ? 'cover' : 'contain';

        const cell: PosterCellSpec = {
            __posterCell: 1,
            id: nextPosterId('pcell'),
            kind: 'image',
            width: clampPercent(properties.width, 50),
            horizontalAlign: normalizeHorizontalAlign(properties.horizontalAlign, 'center'),
            verticalAlign: normalizeVerticalAlign(properties.verticalAlign, 'center'),
            media,
            fit,
            style: extractCellStyle(properties, false)
        };
        return { Cell: cell };
    }
}
