import { BaseNode } from '@gravitydock/types';
import type { DynamicInputDefinition, InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import {
    createPosterRow,
    posterRowContainerStyleProperties,
    posterRowLayoutProperties
} from '../poster/posterHelpers';
import { isPosterCellSpec, type PosterCellSpec } from '../types';

export class PosterRowNode extends BaseNode {
    readonly typeId = 'pres-poster-row';
    readonly displayName = 'Poster Row';
    readonly description = 'Builds a custom poster row by combining a dynamic number of poster cell inputs with row layout and styling.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [];
    readonly dynamicInputs: DynamicInputDefinition = {
        baseName: 'Cell',
        acceptsType: 'presentations:poster-cell',
        countProperty: 'cellCount',
        minCount: 1
    };

    readonly outputs: OutputDefinition[] = [
        { name: 'Row', outputType: 'presentations:poster-row' }
    ];

    readonly properties: PropertyDefinition[] = [
        { name: 'cellCount', label: 'Number of Cells', type: 'number', defaultValue: 2, min: 1, step: 1 },
        ...posterRowLayoutProperties(30),
        ...posterRowContainerStyleProperties()
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const count = Math.max(1, Math.floor(Number(properties.cellCount) || 2));
        const cells: PosterCellSpec[] = [];

        for (let i = 1; i <= count; i++) {
            const val = inputs[`Cell ${i}`];
            if (isPosterCellSpec(val)) {
                cells.push(val);
            }
        }

        return { Row: createPosterRow(cells, properties, 30) };
    }
}
