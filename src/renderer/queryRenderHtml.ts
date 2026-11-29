import type { QueryRenderPayload } from '../types';
import { escapeHtml } from '../markdown/parser';

export function isQueryRenderPayload(val: unknown): val is QueryRenderPayload {
    if (!val || typeof val !== 'object') return false;
    const obj = val as any;
    return obj.type === 'core:query-render' || Boolean(obj.content?.data && obj.content?.render);
}

export function renderQueryPayloadToHtml(payload: QueryRenderPayload): string {
    const content = payload.content || payload;
    const render = content.render || { type: 'table' };
    const data = content.data || { columns: [], rows: [] };
    const columns = (data.columns || []).map(col => {
        if (typeof col === 'string') return { key: col, label: col };
        return {
            key: col.key || col.name || col.label || '',
            label: col.label || col.name || col.key || ''
        };
    });
    const rows = Array.isArray(data.rows) ? data.rows : [];

    if (render.type === 'scalar' && rows.length > 0 && columns.length > 0) {
        const firstRow = rows[0];
        const firstCol = columns[0];
        const val = Array.isArray(firstRow) ? firstRow[0] : firstRow?.[firstCol.key];
        return `
            <div class='pres-query-scalar'>
                <div class='pres-query-scalar-value'>${escapeHtml(String(val ?? '—'))}</div>
                <div class='pres-query-scalar-label'>${escapeHtml(firstCol.label)}</div>
            </div>
        `;
    }

    const maxRows = 12;
    const visibleRows = rows.slice(0, maxRows);
    const thead = `<thead><tr>${columns.map(c => `<th>${escapeHtml(c.label)}</th>`).join('')}</tr></thead>`;
    const tbody = `<tbody>${visibleRows.map(row => {
        const cells = columns.map((c, idx) => {
            const raw = Array.isArray(row) ? row[idx] : row?.[c.key];
            const text = raw === null || raw === undefined ? '' : (typeof raw === 'object' ? JSON.stringify(raw) : String(raw));
            return `<td>${escapeHtml(text)}</td>`;
        }).join('');
        return `<tr>${cells}</tr>`;
    }).join('')}</tbody>`;

    const overflowNote = rows.length > maxRows
        ? `<div class='pres-query-overflow'>Showing ${maxRows} of ${rows.length} rows</div>`
        : '';

    return `
        <div class='pres-query-table-wrap'>
            <table class='pres-table pres-query-table'>${thead}${tbody}</table>
            ${overflowNote}
        </div>
    `;
}
