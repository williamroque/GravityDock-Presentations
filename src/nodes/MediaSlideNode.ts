import { BaseNode } from '@gravitydock/types';
import type { GravityDockAPI, InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import { resolveMediaRef } from '../media/imageEncoder';
import { nextSlideId, type SlideSpec } from '../types';

declare const gravityDock: GravityDockAPI;

export class MediaSlideNode extends BaseNode {
    readonly typeId = 'pres-media-slide';
    readonly displayName = 'Media Slide';
    readonly description = 'Builds a media slide with an image or SVG, title, caption, subcaption, and layout variant.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Title', acceptsType: 'core:string' },
        { name: 'Image', acceptsType: ['core:image', 'core:path', 'core:string', 'core:svg'] },
        { name: 'Caption', acceptsType: 'core:string' },
        { name: 'Subcaption', acceptsType: 'core:string' }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Slide', outputType: 'presentations:slide' }
    ];

    readonly properties: PropertyDefinition[] = [
        {
            name: 'variant',
            label: 'Layout Variant',
            type: 'select',
            defaultValue: 'framed',
            options: [
                { label: 'Framed with Title & Caption', value: 'framed' },
                { label: 'Full-Bleed + Accent Banner', value: 'banner' },
                { label: 'Hero Photo + Big Stat', value: 'hero-stat' }
            ]
        },
        { name: 'title', label: 'Title', type: 'string', defaultValue: '' },
        {
            name: 'imagePath',
            label: 'Image Path (Fallback)',
            type: 'filepath',
            defaultValue: '',
            filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'] }]
        },
        { name: 'caption', label: 'Caption / Stat', type: 'string', defaultValue: '' },
        { name: 'subcaption', label: 'Subcaption', type: 'string', defaultValue: '' },
        { name: 'shadow', label: 'Drop Shadow', type: 'boolean', defaultValue: true }
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const title = String(inputs['Title'] ?? properties.title ?? '');
        const caption = String(inputs['Caption'] ?? properties.caption ?? '');
        const subcaption = String(inputs['Subcaption'] ?? properties.subcaption ?? '');
        const image = await resolveMediaRef(
            inputs['Image'],
            properties.imagePath,
            typeof gravityDock !== 'undefined' ? gravityDock : undefined,
            title || caption
        );

        const slide: SlideSpec = {
            __slide: 1,
            id: nextSlideId('media'),
            layout: 'media',
            variant: String(properties.variant || 'framed'),
            slots: {
                title,
                image,
                caption,
                subcaption,
                shadow: properties.shadow !== false
            }
        };

        return { Slide: slide };
    }
}
