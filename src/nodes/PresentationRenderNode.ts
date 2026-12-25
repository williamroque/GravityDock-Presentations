import { RenderNode } from '@gravitydock/types';
import type { InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import { PresentationThemeSections, resolvePresentationTheme } from '../themes';
import { buildPresentationDeck } from '../renderer/htmlDeckBuilder';
import { flattenSlidesInput } from '../types';

function buildStyleProperties(): PropertyDefinition[] {
    const props: PropertyDefinition[] = [];
    for (const section of PresentationThemeSections) {
        for (const v of section.variables) {
            let styleType: PropertyDefinition['styleType'] = undefined;
            if (v.type === 'color') styleType = 'color';
            else if (v.type === 'number') styleType = 'size';
            else if (v.type === 'font') styleType = 'font';
            else if (v.type === 'select') styleType = 'select';
            else if ((v.type as string) === 'palette') styleType = 'palette' as any;

            props.push({
                name: v.key,
                label: v.label,
                type: 'style',
                styleType,
                category: 'style',
                defaultValue: `theme:com.gravitydock.presentations.${v.key}`,
                options: v.options
            });
        }
    }
    return props;
}

export class PresentationRenderNode extends RenderNode {
    readonly typeId = 'pres-render';
    readonly displayName = 'Presentation Render';
    readonly description = 'Renders slides into a styled presentation deck using the configured title and theme variables.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Slides', acceptsType: ['presentations:slide', 'presentations:slide-array'] },
        { name: 'Title', acceptsType: 'core:string' }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Deck', outputType: 'core:presentation' }
    ];

    readonly properties: PropertyDefinition[] = [
        { name: 'deckTitle', label: 'Deck Title', type: 'string', defaultValue: 'Presentation' },
        ...buildStyleProperties()
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>): Promise<Record<string, any>> {
        const slides = flattenSlidesInput(inputs['Slides']);
        const title = String(inputs['Title'] ?? properties.deckTitle ?? 'Presentation');
        const theme = resolvePresentationTheme(properties);
        const deck = buildPresentationDeck(slides, theme, title);

        return {
            ...deck
        };
    }
}
