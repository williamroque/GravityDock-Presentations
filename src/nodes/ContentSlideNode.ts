import { BaseNode } from '@gravitydock/types';
import type { InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import { nextSlideId, type SlideSpec } from '../types';

export class ContentSlideNode extends BaseNode {
    readonly typeId = 'pres-content-slide';
    readonly displayName = 'Content Slide';
    readonly description = 'Builds a content slide with a title, markdown body, optional footer, speaker notes, and surface style.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Title', acceptsType: 'core:string' },
        { name: 'Body', acceptsType: 'core:string' },
        { name: 'Footer', acceptsType: 'core:string' },
        { name: 'Notes', acceptsType: 'core:string' }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Slide', outputType: 'presentations:slide' }
    ];

    readonly properties: PropertyDefinition[] = [
        { name: 'title', label: 'Title', type: 'string', defaultValue: '' },
        { name: 'body', label: 'Body (Markdown)', type: 'text', defaultValue: '' },
        { name: 'footer', label: 'Citation / Footer', type: 'string', defaultValue: '' },
        {
            name: 'surface',
            label: 'Surface',
            type: 'select',
            defaultValue: 'default',
            options: [
                { label: 'Theme Default', value: 'default' },
                { label: 'Dark', value: 'dark' }
            ]
        }
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const title = String(inputs['Title'] ?? properties.title ?? '');
        const body = String(inputs['Body'] ?? properties.body ?? '');
        const footer = String(inputs['Footer'] ?? properties.footer ?? '');
        const notes = inputs['Notes'] ? String(inputs['Notes']) : undefined;

        const slide: SlideSpec = {
            __slide: 1,
            id: nextSlideId('content'),
            layout: 'content',
            slots: { title, body, footer },
            style: { surface: (properties.surface as any) || 'default' },
            notes
        };

        return { Slide: slide };
    }
}
