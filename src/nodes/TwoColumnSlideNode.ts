import { BaseNode } from '@gravitydock/types';
import type { GravityDockAPI, InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import { resolveMediaRef } from '../media/imageEncoder';
import { isQueryRenderPayload } from '../renderer/queryRenderHtml';
import { nextSlideId, type SlideSpec } from '../types';

declare const gravityDock: GravityDockAPI;

async function normalizeSlot(rawInput: unknown, fallbackPath: unknown, api?: GravityDockAPI): Promise<any> {
    if (isQueryRenderPayload(rawInput)) {
        return rawInput;
    }
    if (
        (rawInput && typeof rawInput === 'object') ||
        (typeof fallbackPath === 'string' && fallbackPath.trim()) ||
        (typeof rawInput === 'string' && (rawInput.trim().startsWith('<svg') || rawInput.trim().startsWith('data:') || rawInput.trim().startsWith('http')))
    ) {
        const media = await resolveMediaRef(rawInput, fallbackPath, api);
        if (media) return { kind: 'media', value: media };
    }
    return typeof rawInput === 'string' ? rawInput : '';
}

export class TwoColumnSlideNode extends BaseNode {
    readonly typeId = 'pres-two-column-slide';
    readonly displayName = 'Two-Column Slide';
    readonly description = 'Builds a two-column slide supporting markdown, media, or query renders with configurable ratio and divider.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Title', acceptsType: 'core:string' },
        { name: 'Left', acceptsType: ['core:string', 'core:image', 'core:query-render', 'core:svg', 'core:path'] },
        { name: 'Right', acceptsType: ['core:string', 'core:image', 'core:query-render', 'core:svg', 'core:path'] },
        { name: 'Footer', acceptsType: 'core:string' },
        { name: 'Notes', acceptsType: 'core:string' }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Slide', outputType: 'presentations:slide' }
    ];

    readonly properties: PropertyDefinition[] = [
        { name: 'title', label: 'Title', type: 'string', defaultValue: '' },
        {
            name: 'ratio',
            label: 'Column Ratio',
            type: 'select',
            defaultValue: '50/50',
            options: [
                { label: '50 / 50', value: '50/50' },
                { label: '60 / 40', value: '60/40' },
                { label: '40 / 60', value: '40/60' }
            ]
        },
        {
            name: 'divider',
            label: 'Center Divider',
            type: 'select',
            defaultValue: 'none',
            options: [
                { label: 'None', value: 'none' },
                { label: 'Thin Line', value: 'line' },
                { label: 'Arrow (→)', value: 'arrow' },
                { label: 'VS Badge', value: 'vs' }
            ]
        },
        { name: 'shadow', label: 'Media Drop Shadow', type: 'boolean', defaultValue: true },
        { name: 'leftText', label: 'Left Markdown (Fallback)', type: 'text', defaultValue: '' },
        {
            name: 'leftImagePath',
            label: 'Left Image Path (Fallback)',
            type: 'filepath',
            defaultValue: '',
            filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'] }]
        },
        { name: 'rightText', label: 'Right Markdown (Fallback)', type: 'text', defaultValue: '' },
        {
            name: 'rightImagePath',
            label: 'Right Image Path (Fallback)',
            type: 'filepath',
            defaultValue: '',
            filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'] }]
        }
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const api = typeof gravityDock !== 'undefined' ? gravityDock : undefined;
        const leftRaw = inputs['Left'] ?? properties.leftText;
        const rightRaw = inputs['Right'] ?? properties.rightText;

        const left = await normalizeSlot(leftRaw, properties.leftImagePath, api);
        const right = await normalizeSlot(rightRaw, properties.rightImagePath, api);

        const slide: SlideSpec = {
            __slide: 1,
            id: nextSlideId('two-col'),
            layout: 'two-column',
            slots: {
                title: String(inputs['Title'] ?? properties.title ?? ''),
                left,
                right,
                ratio: String(properties.ratio || '50/50'),
                divider: String(properties.divider || 'none'),
                shadow: properties.shadow !== false,
                footer: String(inputs['Footer'] ?? '')
            },
            notes: inputs['Notes'] ? String(inputs['Notes']) : undefined
        };

        return { Slide: slide };
    }
}
