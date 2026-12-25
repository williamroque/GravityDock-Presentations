import { BaseNode } from '@gravitydock/types';
import type { InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import { flattenSlidesInput, type SlideSpec } from '../types';

export class InterleaveSlidesNode extends BaseNode {
    readonly typeId = 'pres-interleave-slides';
    readonly displayName = 'Interleave Slides';
    readonly description = 'Alternates slides from two decks or slide arrays into a single combined slide array.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Deck A', acceptsType: ['presentations:slide', 'presentations:slide-array'] },
        { name: 'Deck B', acceptsType: ['presentations:slide', 'presentations:slide-array'] }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Slides', outputType: 'presentations:slide-array' }
    ];

    readonly properties: PropertyDefinition[] = [];

    async evaluate(inputs: Record<string, any>): Promise<Record<string, any>> {
        const a = flattenSlidesInput(inputs['Deck A']);
        const b = flattenSlidesInput(inputs['Deck B']);
        const out: SlideSpec[] = [];
        const max = Math.max(a.length, b.length);
        for (let i = 0; i < max; i++) {
            if (i < a.length) out.push(a[i]);
            if (i < b.length) out.push(b[i]);
        }
        return { Slides: out };
    }
}
