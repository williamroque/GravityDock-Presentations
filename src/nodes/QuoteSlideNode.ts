import { BaseNode } from '@gravitydock/types';
import type { InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import { nextSlideId, type SlideSpec } from '../types';

export class QuoteSlideNode extends BaseNode {
    readonly typeId = 'pres-quote-slide';
    readonly displayName = 'Quote Slide';
    readonly description = 'Builds a quote slide with a quote, optional title, and attribution.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Title', acceptsType: 'core:string' },
        { name: 'Quote', acceptsType: 'core:string' },
        { name: 'Attribution', acceptsType: 'core:string' }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Slide', outputType: 'presentations:slide' }
    ];

    readonly properties: PropertyDefinition[] = [
        { name: 'title', label: 'Title (Optional)', type: 'string', defaultValue: '' },
        { name: 'quote', label: 'Quote', type: 'text', defaultValue: '' },
        { name: 'attribution', label: 'Attribution', type: 'string', defaultValue: '' }
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const slide: SlideSpec = {
            __slide: 1,
            id: nextSlideId('quote'),
            layout: 'quote',
            slots: {
                title: String(inputs['Title'] ?? properties.title ?? ''),
                quote: String(inputs['Quote'] ?? properties.quote ?? ''),
                attribution: String(inputs['Attribution'] ?? properties.attribution ?? '')
            }
        };
        return { Slide: slide };
    }
}
