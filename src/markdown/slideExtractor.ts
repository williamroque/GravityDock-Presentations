export interface ExtractedSlideMarkdown {
    title: string;
    subtitle: string;
    body: string;
    sections: string[];
    bullets: string[];
    notes: string;
}

export function extractMarkdownSlide(raw: string): ExtractedSlideMarkdown {
    const normalized = String(raw || '').replace(/\r\n/g, '\n');

    // Split speaker notes after a standalone `???` line
    const notesSplit = normalized.split(/\n\?\?\?\s*\n/);
    const mainRaw = notesSplit[0].trim();
    const notes = notesSplit.length > 1 ? notesSplit.slice(1).join('\n').trim() : '';

    const lines = mainRaw.split('\n');
    let title = '';
    let subtitle = '';
    let cursor = 0;

    // Skip leading blank lines
    while (cursor < lines.length && !lines[cursor].trim()) {
        cursor++;
    }

    // Extract Title from first # or ## heading
    if (cursor < lines.length) {
        const hMatch = lines[cursor].trim().match(/^#{1,2}\s+(.+)$/);
        if (hMatch) {
            title = hMatch[1].trim();
            cursor++;
        }
    }

    while (cursor < lines.length && !lines[cursor].trim()) {
        cursor++;
    }

    // Extract optional Subtitle from immediate ##/### heading or blockquote
    if (cursor < lines.length) {
        const subHeading = lines[cursor].trim().match(/^#{2,3}\s+(.+)$/);
        const subQuote = lines[cursor].trim().match(/^>\s+(.+)$/);
        if (subHeading && title) {
            subtitle = subHeading[1].trim();
            cursor++;
        } else if (subQuote && title) {
            subtitle = subQuote[1].trim();
            cursor++;
        }
    }

    const body = lines.slice(cursor).join('\n').trim();

    // Split sections on horizontal rule `---` or `## ` subheadings
    let sections: string[] = [];
    if (/\n---+\n/.test(body)) {
        sections = body.split(/\n---+\n/).map(s => s.trim()).filter(Boolean);
    } else if (/^##\s+/m.test(body)) {
        sections = body
            .split(/(?=^##\s+)/m)
            .map(s => s.trim())
            .filter(Boolean);
    } else if (body) {
        sections = [body];
    }

    // Extract top-level list bullets
    const bullets: string[] = [];
    for (const line of body.split('\n')) {
        const m = line.match(/^\s*(?:[-*+]|\d+[.)])\s+(.+)$/);
        if (m) {
            bullets.push(m[1].trim());
        }
    }

    return { title, subtitle, body, sections, bullets, notes };
}
