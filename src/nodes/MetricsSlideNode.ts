import { BaseNode } from '@gravitydock/types';
import type { InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import { nextSlideId, type SlideSpec } from '../types';

export class MetricsSlideNode extends BaseNode {
    readonly typeId = 'pres-metrics-slide';
    readonly displayName = 'Metrics Slide';
    readonly description = 'Builds a metrics slide displaying KPI cards, stat rows, or a verdict from values, labels, and deltas.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Title', acceptsType: 'core:string' },
        { name: 'Values', acceptsType: ['core:string-array', 'core:number-array', 'core:string', 'core:number'] },
        { name: 'Labels', acceptsType: ['core:string-array', 'core:string'] },
        { name: 'Deltas', acceptsType: ['core:string-array', 'core:string'] },
        { name: 'Footnote', acceptsType: 'core:string' }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Slide', outputType: 'presentations:slide' }
    ];

    readonly properties: PropertyDefinition[] = [
        {
            name: 'variant',
            label: 'Layout Variant',
            type: 'select',
            defaultValue: 'kpi-cards',
            options: [
                { label: 'KPI Cards', value: 'kpi-cards' },
                { label: 'Big Stat Rows', value: 'stat-rows' },
                { label: 'Question & Verdict', value: 'verdict' }
            ]
        },
        { name: 'title', label: 'Title', type: 'string', defaultValue: '' },
        { name: 'value', label: 'Value (Fallback)', type: 'string', defaultValue: '' },
        { name: 'label', label: 'Label (Fallback)', type: 'string', defaultValue: '' },
        { name: 'footnote', label: 'Footnote', type: 'string', defaultValue: '' }
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const rawVals = inputs['Values'];
        const rawLabels = inputs['Labels'];
        const rawDeltas = inputs['Deltas'];

        const values: string[] = Array.isArray(rawVals)
            ? rawVals.map(String)
            : (rawVals !== undefined && rawVals !== null ? [String(rawVals)] : (properties.value ? [String(properties.value)] : []));
        const labels: string[] = Array.isArray(rawLabels)
            ? rawLabels.map(String)
            : (rawLabels !== undefined && rawLabels !== null ? [String(rawLabels)] : (properties.label ? [String(properties.label)] : []));
        const deltas: string[] = Array.isArray(rawDeltas)
            ? rawDeltas.map(String)
            : (rawDeltas !== undefined && rawDeltas !== null ? [String(rawDeltas)] : []);

        const count = Math.max(values.length, labels.length);
        const items = [];
        for (let i = 0; i < count; i++) {
            items.push({
                value: values[i] ?? '',
                label: labels[i] ?? '',
                delta: deltas[i] ?? ''
            });
        }

        const slide: SlideSpec = {
            __slide: 1,
            id: nextSlideId('metrics'),
            layout: 'metrics',
            variant: String(properties.variant || 'kpi-cards'),
            slots: {
                title: String(inputs['Title'] ?? properties.title ?? ''),
                items,
                footnote: String(inputs['Footnote'] ?? properties.footnote ?? '')
            }
        };

        return { Slide: slide };
    }
}
