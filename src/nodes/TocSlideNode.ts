import { BaseNode } from '@gravitydock/types';
import type { InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import { nextSlideId, type SlideSpec } from '../types';

export class TocSlideNode extends BaseNode {
    readonly typeId = 'pres-toc-slide';
    readonly displayName = 'Table of Contents Slide';
    readonly description = 'Builds a table of contents slide populated automatically from section slides or from manual items and pages.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Title', acceptsType: 'core:string' },
        { name: 'Items', acceptsType: 'core:string-array' },
        { name: 'Pages', acceptsType: ['core:number-array', 'core:string-array'] }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Slide', outputType: 'presentations:slide' }
    ];

    readonly properties: PropertyDefinition[] = [
        { name: 'title', label: 'Title', type: 'string', defaultValue: 'Table of Contents' },
        {
            name: 'mode',
            label: 'Population Mode',
            type: 'select',
            defaultValue: 'auto',
            options: [
                { label: 'Auto from Section Slides', value: 'auto' },
                { label: 'Manual Inputs', value: 'manual' }
            ]
        }
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const titles: string[] = Array.isArray(inputs['Items']) ? inputs['Items'].map(String) : [];
        const pages: string[] = Array.isArray(inputs['Pages']) ? inputs['Pages'].map(String) : [];
        const items = titles.map((t, i) => ({
            title: t,
            page: pages[i] ?? String(i + 1)
        }));

        const slide: SlideSpec = {
            __slide: 1,
            id: nextSlideId('toc'),
            layout: 'toc',
            slots: {
                title: String(inputs['Title'] ?? properties.title ?? 'Table of Contents'),
                mode: String(properties.mode || 'auto'),
                items
            }
        };

        return { Slide: slide };
    }
}
