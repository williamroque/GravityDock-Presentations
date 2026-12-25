import { BaseNode } from '@gravitydock/types';
import type { DynamicInputDefinition, InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import {
    normalizeSpaceDistribution,
    resolveStyleNumber,
    resolveStyleString
} from '../poster/posterHelpers';
import { isPosterRowSpec, nextSlideId, type PosterRowSpec, type PosterSlideStyle, type SlideSpec } from '../types';

const PKG_THEME = 'theme:com.gravitydock.presentations';

export class PosterSlideNode extends BaseNode {
    readonly typeId = 'pres-poster-slide';
    readonly displayName = 'Poster Slide';
    readonly description = 'Builds a poster slide from dynamic poster row inputs with vertical space distribution and slide styling.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [];
    readonly dynamicInputs: DynamicInputDefinition = {
        baseName: 'Row',
        acceptsType: 'presentations:poster-row',
        countProperty: 'rowCount',
        minCount: 1
    };

    readonly outputs: OutputDefinition[] = [
        { name: 'Slide', outputType: 'presentations:slide' }
    ];

    readonly properties: PropertyDefinition[] = [
        { name: 'rowCount', label: 'Number of Rows', type: 'number', defaultValue: 3, min: 1, step: 1 },
        {
            name: 'spaceDistribution',
            label: 'Vertical Remaining Space',
            type: 'select',
            defaultValue: 'end',
            options: [
                { label: 'At End (Pack Top)', value: 'end' },
                { label: 'At Beginning (Pack Bottom)', value: 'start' },
                { label: 'Pack Center', value: 'center' },
                { label: 'In Between', value: 'between' },
                { label: 'Spread Equally', value: 'evenly' }
            ]
        },
        { name: 'tocTitle', label: 'TOC Title (Optional)', type: 'string', defaultValue: '' },
        { name: 'notes', label: 'Speaker Notes', type: 'text', defaultValue: '' },
        { name: 'backgroundColor', label: 'Slide Background', type: 'style', styleType: 'color', category: 'style', defaultValue: `${PKG_THEME}.presBackground` },
        { name: 'padding', label: 'Slide Padding (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: `${PKG_THEME}.presPadding` },
        { name: 'gap', label: 'Poster Gap (px)', type: 'style', styleType: 'size', category: 'style', defaultValue: `${PKG_THEME}.presPosterGap` }
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const count = Math.max(1, Math.floor(Number(properties.rowCount) || 3));
        const rows: PosterRowSpec[] = [];

        for (let i = 1; i <= count; i++) {
            const val = inputs[`Row ${i}`];
            if (isPosterRowSpec(val)) {
                rows.push(val);
            }
        }

        const posterStyle: PosterSlideStyle = {
            backgroundColor: resolveStyleString(properties.backgroundColor),
            padding: resolveStyleNumber(properties.padding, 0, 240),
            gap: resolveStyleNumber(properties.gap, 0, 120)
        };

        const slide: SlideSpec = {
            __slide: 1,
            id: nextSlideId('poster'),
            layout: 'poster',
            tocTitle: String(properties.tocTitle || '').trim() || undefined,
            notes: String(properties.notes || '').trim() || undefined,
            slots: {
                rows,
                spaceDistribution: normalizeSpaceDistribution(properties.spaceDistribution, 'end'),
                posterStyle
            }
        };

        return { Slide: slide };
    }
}
