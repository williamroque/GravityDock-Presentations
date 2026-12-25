import { BaseNode } from '@gravitydock/types';
import type { GravityDockAPI, InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import { resolveMediaRef } from '../media/imageEncoder';
import { nextSlideId, type SlideSpec } from '../types';

declare const gravityDock: GravityDockAPI;

export class GridSlideNode extends BaseNode {
    readonly typeId = 'pres-grid-slide';
    readonly displayName = 'Card Grid Slide';
    readonly description = 'Builds a 3-column or 2x2 card grid slide from arrays of titles, bodies, and optional images.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Title', acceptsType: 'core:string' },
        { name: 'Banner', acceptsType: 'core:string' },
        { name: 'Titles', acceptsType: 'core:string-array' },
        { name: 'Bodies', acceptsType: 'core:string-array' },
        { name: 'Images', acceptsType: ['core:image-array', 'core:svg-array', 'core:path-array'] }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Slide', outputType: 'presentations:slide' }
    ];

    readonly properties: PropertyDefinition[] = [
        {
            name: 'variant',
            label: 'Grid Layout',
            type: 'select',
            defaultValue: '3-col',
            options: [
                { label: '3-Column Pillars', value: '3-col' },
                { label: '2×2 Card Grid', value: '2x2' }
            ]
        },
        { name: 'title', label: 'Title', type: 'string', defaultValue: '' },
        { name: 'banner', label: 'Top Banner (Optional)', type: 'string', defaultValue: '' }
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const api = typeof gravityDock !== 'undefined' ? gravityDock : undefined;
        const titles: string[] = Array.isArray(inputs['Titles']) ? inputs['Titles'].map(String) : [];
        const bodies: string[] = Array.isArray(inputs['Bodies']) ? inputs['Bodies'].map(String) : [];
        const imagesRaw: any[] = Array.isArray(inputs['Images']) ? inputs['Images'] : [];

        const count = Math.max(titles.length, bodies.length, imagesRaw.length);
        const items = [];
        for (let i = 0; i < count; i++) {
            const img = imagesRaw[i] ? await resolveMediaRef(imagesRaw[i], undefined, api, titles[i] || '') : null;
            items.push({
                title: titles[i] || '',
                body: bodies[i] || '',
                image: img
            });
        }

        const slide: SlideSpec = {
            __slide: 1,
            id: nextSlideId('grid'),
            layout: 'grid',
            variant: String(properties.variant || '3-col'),
            slots: {
                title: String(inputs['Title'] ?? properties.title ?? ''),
                banner: String(inputs['Banner'] ?? properties.banner ?? ''),
                items
            }
        };

        return { Slide: slide };
    }
}
