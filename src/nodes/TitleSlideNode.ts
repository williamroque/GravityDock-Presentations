import { BaseNode } from '@gravitydock/types';
import type { GravityDockAPI, InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import { resolveMediaRef } from '../media/imageEncoder';
import { nextSlideId, type SlideSpec } from '../types';

declare const gravityDock: GravityDockAPI;

export class TitleSlideNode extends BaseNode {
    readonly typeId = 'pres-title-slide';
    readonly displayName = 'Title Slide';
    readonly description = 'Builds a title slide with a title, subtitle, kicker, author, optional image, and layout variant.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Title', acceptsType: 'core:string' },
        { name: 'Subtitle', acceptsType: 'core:string' },
        { name: 'Kicker', acceptsType: 'core:string' },
        { name: 'Author', acceptsType: 'core:string' },
        { name: 'Image', acceptsType: ['core:image', 'core:path', 'core:string', 'core:svg'] }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Slide', outputType: 'presentations:slide' }
    ];

    readonly properties: PropertyDefinition[] = [
        {
            name: 'variant',
            label: 'Layout Variant',
            type: 'select',
            defaultValue: 'centered',
            options: [
                { label: 'Centered', value: 'centered' },
                { label: 'Split (Image Left)', value: 'split' },
                { label: 'Full-Bleed Overlay', value: 'full-bleed' }
            ]
        },
        { name: 'title', label: 'Title', type: 'string', defaultValue: '' },
        { name: 'subtitle', label: 'Subtitle', type: 'string', defaultValue: '' },
        { name: 'kicker', label: 'Kicker', type: 'string', defaultValue: '' },
        { name: 'author', label: 'Author / Date', type: 'string', defaultValue: '' },
        {
            name: 'imagePath',
            label: 'Image Path (Fallback)',
            type: 'filepath',
            defaultValue: '',
            filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'] }]
        },
        {
            name: 'surface',
            label: 'Surface',
            type: 'select',
            defaultValue: 'default',
            options: [
                { label: 'Theme Default', value: 'default' },
                { label: 'Accent', value: 'accent' },
                { label: 'Dark', value: 'dark' }
            ]
        },
        { name: 'hideChrome', label: 'Hide Slide Number', type: 'boolean', defaultValue: true }
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const title = inputs['Title'] ?? properties.title ?? 'Untitled Presentation';
        const subtitle = inputs['Subtitle'] ?? properties.subtitle ?? '';
        const kicker = inputs['Kicker'] ?? properties.kicker ?? '';
        const author = inputs['Author'] ?? properties.author ?? '';
        const image = await resolveMediaRef(inputs['Image'], properties.imagePath, typeof gravityDock !== 'undefined' ? gravityDock : undefined, String(title));

        const slide: SlideSpec = {
            __slide: 1,
            id: nextSlideId('title'),
            layout: 'title',
            variant: String(properties.variant || 'centered'),
            slots: { title, subtitle, kicker, author, image },
            style: {
                surface: (properties.surface as any) || 'default',
                hideChrome: properties.hideChrome !== false
            }
        };

        return { Slide: slide };
    }
}
