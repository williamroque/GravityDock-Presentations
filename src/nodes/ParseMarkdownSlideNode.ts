import { BaseNode } from '@gravitydock/types';
import type { InputDefinition, OutputDefinition, PropertyDefinition } from '@gravitydock/types';
import { PresentationsCategory } from '../categories';
import { extractMarkdownSlide } from '../markdown/slideExtractor';

export class ParseMarkdownSlideNode extends BaseNode {
    readonly typeId = 'pres-parse-markdown';
    readonly displayName = 'Parse Markdown Slide';
    readonly description = 'Parses markdown text into title, subtitle, body, sections, bullets, and speaker notes.';
    readonly category = PresentationsCategory;
    readonly visible = true;

    readonly inputs: InputDefinition[] = [
        { name: 'Markdown', acceptsType: 'core:string' }
    ];

    readonly outputs: OutputDefinition[] = [
        { name: 'Title', outputType: 'core:string' },
        { name: 'Subtitle', outputType: 'core:string' },
        { name: 'Body', outputType: 'core:string' },
        { name: 'Sections', outputType: 'core:string-array' },
        { name: 'Bullets', outputType: 'core:string-array' },
        { name: 'Notes', outputType: 'core:string' }
    ];

    readonly properties: PropertyDefinition[] = [];

    async evaluate(inputs: Record<string, any>): Promise<Record<string, any>> {
        const raw = inputs['Markdown'] ?? '';
        const parsed = extractMarkdownSlide(String(raw));
        return {
            Title: parsed.title,
            Subtitle: parsed.subtitle,
            Body: parsed.body,
            Sections: parsed.sections,
            Bullets: parsed.bullets,
            Notes: parsed.notes
        };
    }
}
