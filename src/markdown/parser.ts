export function escapeHtml(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function renderInline(text: string): string {
    const codeTokens: string[] = [];
    let processed = text.replace(/`([^`]+)`/g, (_m, code) => {
        const token = `\u0000CODE${codeTokens.length}\u0000`;
        codeTokens.push(`<code>${escapeHtml(code)}</code>`);
        return token;
    });

    const mathTokens: string[] = [];
    processed = processed.replace(/\$([^$\n]+)\$/g, (_m, expr) => {
        const token = `\u0000MATH${mathTokens.length}\u0000`;
        mathTokens.push(`<span class='pres-math-inline'>${escapeHtml(expr)}</span>`);
        return token;
    });

    processed = escapeHtml(processed);

    processed = processed.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, url) => {
        const safeUrl = escapeHtml(url.trim());
        return `<a href='${safeUrl}' target='_blank' rel='noreferrer'>${label}</a>`;
    });

    processed = processed.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
    processed = processed.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    processed = processed.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    processed = processed.replace(/~~([^~]+)~~/g, '<del>$1</del>');

    processed = processed.replace(/\u0000MATH(\d+)\u0000/g, (_m, idx) => mathTokens[Number(idx)] || '');
    processed = processed.replace(/\u0000CODE(\d+)\u0000/g, (_m, idx) => codeTokens[Number(idx)] || '');

    return processed;
}

function isTableSeparator(line: string): boolean {
    const trimmed = line.trim();
    if (!trimmed.includes('|')) return false;
    const cells = trimmed.replace(/^\|/, '').replace(/\|$/, '').split('|');
    return cells.length > 0 && cells.every(c => /^\s*:?-{2,}:?\s*$/.test(c));
}

function splitTableRow(line: string): string[] {
    return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
}

export function renderMarkdownToHtml(markdown: string): string {
    if (!markdown || !markdown.trim()) return '';

    const lines = markdown.replace(/\r\n/g, '\n').split('\n');
    const out: string[] = [];
    let i = 0;

    while (i < lines.length) {
        const startI = i;
        const line = lines[i];
        const trimmed = line.trim();

        if (!trimmed) {
            i++;
            continue;
        }

        // Fenced code block
        if (trimmed.startsWith('```')) {
            const lang = trimmed.slice(3).trim();
            const codeLines: string[] = [];
            i++;
            while (i < lines.length && !lines[i].trim().startsWith('```')) {
                codeLines.push(lines[i]);
                i++;
            }
            if (i < lines.length) i++;
            const langAttr = lang ? ` class='language-${escapeHtml(lang)}'` : '';
            out.push(`<pre class='pres-code-block'><code${langAttr}>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
            continue;
        }

        // Display math block $$...$$
        if (trimmed.startsWith('$$')) {
            if (trimmed.endsWith('$$') && trimmed.length > 4) {
                const expr = trimmed.slice(2, -2).trim();
                out.push(`<div class='pres-math-block'>${escapeHtml(expr)}</div>`);
                i++;
                continue;
            }
            const mathLines: string[] = [];
            i++;
            while (i < lines.length && !lines[i].trim().startsWith('$$')) {
                mathLines.push(lines[i]);
                i++;
            }
            if (i < lines.length) i++;
            out.push(`<div class='pres-math-block'>${escapeHtml(mathLines.join('\n'))}</div>`);
            continue;
        }

        // Horizontal rule
        if (/^([-*_])\1{2,}$/.test(trimmed)) {
            out.push('<hr class=\'pres-hr\' />');
            i++;
            continue;
        }

        // Headings (h1-h6)
        const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
        if (headingMatch) {
            const level = Math.min(4, headingMatch[1].length);
            out.push(`<h${level} class='pres-md-h${level}'>${renderInline(headingMatch[2])}</h${level}>`);
            i++;
            continue;
        }

        // Blockquote
        if (trimmed.startsWith('>')) {
            const quoteLines: string[] = [];
            while (i < lines.length && lines[i].trim().startsWith('>')) {
                quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
                i++;
            }
            out.push(`<blockquote class='pres-blockquote'>${renderMarkdownToHtml(quoteLines.join('\n'))}</blockquote>`);
            continue;
        }

        // Table
        if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
            const headers = splitTableRow(trimmed);
            i += 2;
            const rows: string[][] = [];
            while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
                rows.push(splitTableRow(lines[i]));
                i++;
            }
            const thead = `<thead><tr>${headers.map(h => `<th>${renderInline(h)}</th>`).join('')}</tr></thead>`;
            const tbody = `<tbody>${rows.map(r => `<tr>${headers.map((_, ci) => `<td>${renderInline(r[ci] || '')}</td>`).join('')}</tr>`).join('')}</tbody>`;
            out.push(`<table class='pres-table'>${thead}${tbody}</table>`);
            continue;
        }

        // Unordered or ordered list
        const ulMatch = line.match(/^(\s*)[-*+]\s+(.+)$/);
        const olMatch = line.match(/^(\s*)\d+[.)]\s+(.+)$/);
        if (ulMatch || olMatch) {
            const isOrdered = Boolean(olMatch);
            const tag = isOrdered ? 'ol' : 'ul';
            const items: string[] = [];
            while (i < lines.length) {
                const cur = lines[i];
                const m = isOrdered
                    ? cur.match(/^\s*\d+[.)]\s+(.+)$/)
                    : cur.match(/^\s*[-*+]\s+(.+)$/);
                if (!m) break;
                items.push(`<li>${renderInline(m[1])}</li>`);
                i++;
            }
            out.push(`<${tag} class='pres-list'>${items.join('')}</${tag}>`);
            continue;
        }

        // Paragraph
        const paraLines: string[] = [];
        while (i < lines.length) {
            const cur = lines[i].trim();
            if (
                !cur ||
                /^#{1,6}\s+/.test(cur) ||
                cur.startsWith('```') ||
                cur.startsWith('$$') ||
                cur.startsWith('>') ||
                /^([-*_])\1{2,}$/.test(cur) ||
                /^\s*[-*+]\s+/.test(lines[i]) ||
                /^\s*\d+[.)]\s+/.test(lines[i])
            ) {
                break;
            }
            paraLines.push(cur);
            i++;
        }
        if (paraLines.length > 0) {
            out.push(`<p class='pres-p'>${renderInline(paraLines.join(' '))}</p>`);
        }
        if (i === startI) {
            i++;
        }
    }

    return out.join('\n');
}
