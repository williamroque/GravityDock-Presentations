import { BaseNode } from '@gravitydock/types';
import type { InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import { nextSlideId, type SlideSpec } from '../types';

export class SectionSlideNode extends BaseNode {
    readonly typeId = 'pres-section-slide';
    readonly displayName = 'Section Slide';
    readonly description = 'Builds a section divider slide with a title, subtitle, section number, and style variant.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Title', acceptsType: 'core:string' },
        { name: 'Subtitle', acceptsType: 'core:string' },
        { name: 'Number', acceptsType: ['core:string', 'core:number'] }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Slide', outputType: 'presentations:slide' }
    ];

    readonly properties: PropertyDefinition[] = [
        {
            name: 'variant',
            label: 'Style Variant',
            type: 'select',
            defaultValue: 'minimal',
            options: [
                { label: 'Minimal', value: 'minimal' },
                { label: 'Accent Full-Bleed', value: 'accent' },
                { label: 'Punchline Statement', value: 'punchline' }
            ]
        },
        { name: 'title', label: 'Title', type: 'string', defaultValue: '' },
        { name: 'subtitle', label: 'Subtitle', type: 'string', defaultValue: '' },
        { name: 'sectionNumber', label: 'Section Number', type: 'string', defaultValue: '' },
        { name: 'hideChrome', label: 'Hide Slide Number', type: 'boolean', defaultValue: false }
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const title = String(inputs['Title'] ?? properties.title ?? 'Section');
        const subtitle = String(inputs['Subtitle'] ?? properties.subtitle ?? '');
        const sectionNumber = inputs['Number'] !== undefined && inputs['Number'] !== null
            ? String(inputs['Number'])
            : String(properties.sectionNumber ?? '');

        const slide: SlideSpec = {
            __slide: 1,
            id: nextSlideId('section'),
            layout: 'section',
            variant: String(properties.variant || 'minimal'),
            slots: { title, subtitle, sectionNumber },
            style: { hideChrome: Boolean(properties.hideChrome) },
            tocTitle: title
        };

        return { Slide: slide };
    }
}
