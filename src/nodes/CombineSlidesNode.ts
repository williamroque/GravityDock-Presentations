import { BaseNode } from '@gravitydock/types';
import type { DynamicInputDefinition, InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import { flattenSlidesInput, type SlideSpec } from '../types';

export class CombineSlidesNode extends BaseNode {
    readonly typeId = 'pres-combine-slides';
    readonly displayName = 'Combine Slides';
    readonly description = 'Concatenates multiple slide or slide-array inputs in order into a single slide array.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [];
    readonly dynamicInputs: DynamicInputDefinition = {
        baseName: 'Slides',
        acceptsType: ['presentations:slide', 'presentations:slide-array']
    };

    readonly outputs: OutputDefinition[] = [
        { name: 'Slides', outputType: 'presentations:slide-array' }
    ];

    readonly properties: PropertyDefinition[] = [];

    async evaluate(inputs: Record<string, any>): Promise<Record<string, any>> {
        const keys = Object.keys(inputs)
            .filter(k => k.startsWith('Slides '))
            .sort((a, b) => {
                const na = parseInt(a.replace('Slides ', ''), 10) || 0;
                const nb = parseInt(b.replace('Slides ', ''), 10) || 0;
                return na - nb;
            });

        const combined: SlideSpec[] = [];
        for (const k of keys) {
            combined.push(...flattenSlidesInput(inputs[k]));
        }

        return { Slides: combined };
    }
}
