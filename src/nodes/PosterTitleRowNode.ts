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

export class PosterTitleRowNode extends BaseNode {
    readonly typeId = 'pres-poster-title-row';
    readonly displayName = 'Poster Title Row';
    readonly description = 'Builds a poster header row with a title, optional subtitle, and optional side-aligned logo image.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Title', acceptsType: 'core:string' },
        { name: 'Subtitle', acceptsType: 'core:string' },
        { name: 'Image', acceptsType: ['core:image', 'core:svg', 'core:path', 'core:string'] }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Row', outputType: 'presentations:poster-row' }
    ];

    readonly properties: PropertyDefinition[] = [
        { name: 'title', label: 'Title', type: 'string', defaultValue: 'Poster Title' },
        { name: 'subtitle', label: 'Subtitle', type: 'string', defaultValue: '' },
        {
            name: 'logoSide',
            label: 'Logo Side',
            type: 'select',
            defaultValue: 'right',
            options: [
                { label: 'Right', value: 'right' },
                { label: 'Left', value: 'left' }
            ]
        },
        { name: 'logoWidth', label: 'Logo Width (%)', type: 'number', defaultValue: 18, min: 5, step: 1 },
        ...posterRowLayoutProperties(18),
        ...posterPresetRowStyleProperties(true)
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const api = typeof gravityDock !== 'undefined' ? gravityDock : undefined;
        const title = String(inputs['Title'] ?? properties.title ?? '').trim();
        const subtitle = String(inputs['Subtitle'] ?? properties.subtitle ?? '').trim();
        const media = inputs['Image'] ? await resolveMediaRef(inputs['Image'], undefined, api, title) : null;

        const mdParts: string[] = [];
        if (title) mdParts.push(`# ${title}`);
        if (subtitle) mdParts.push(subtitle);
        const md = mdParts.join('\n\n');

        const logoWidth = clampPercent(properties.logoWidth, 18);
        const textWidth = media ? Math.max(0, 100 - logoWidth) : 100;
        const align = media ? 'left' : 'center';
        const textStyle = extractCellStyle(properties, true);
        const containerStyle = extractCellStyle(properties, false);
        const textCell = createMarkdownCell(md, textWidth, align, 'center', textStyle);

        const cells: PosterCellSpec[] = [];
        if (media) {
            const logoCell: PosterCellSpec = {
                __posterCell: 1,
                id: nextPosterId('pcell'),
                kind: 'image',
                width: logoWidth,
                horizontalAlign: 'center',
                verticalAlign: 'center',
                media,
                fit: 'contain',
                style: containerStyle
            };
            if (properties.logoSide === 'left') {
                cells.push(logoCell, textCell);
            } else {
                cells.push(textCell, logoCell);
            }
        } else {
            cells.push(textCell);
        }

        return { Row: createPosterRow(cells, properties, 18, extractPresetRowStyle(properties)) };
    }
}
