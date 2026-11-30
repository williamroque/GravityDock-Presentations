import type {
    PosterCellSpec,
    PosterHorizontalAlign,
    PosterRowSpec,
    PosterRowVerticalAlign,
    PosterSpaceDistribution
} from '../types';

export interface PlacedRow {
    row: PosterRowSpec;
    y: number;
    height: number;
    clipped: boolean;
}

export interface PlacedCell {
    cell: PosterCellSpec;
    x: number;
    y: number;
    width: number;
    height: number;
    clippedX: boolean;
    clippedY: boolean;
    mergedRows: number;
    rowVerticalAlign: PosterRowVerticalAlign;
}

export interface PosterLayoutResult {
    rows: PlacedRow[];
    cells: PlacedCell[];
}

function distributeIntervals(
    sizes: number[],
    total: number,
    distribution: PosterSpaceDistribution,
    packAlign: PosterHorizontalAlign = 'left'
): Array<{ start: number; size: number; clipped: boolean }> {
    const kept: Array<{ size: number; clipped: boolean }> = [];
    let used = 0;

    for (const rawSize of sizes) {
        if (used >= total) break;
        const size = Math.max(0, rawSize);
        if (used + size > total) {
            kept.push({ size: total - used, clipped: true });
            used = total;
            break;
        }
        kept.push({ size, clipped: false });
        used += size;
    }

    const remaining = Math.max(0, total - used);
    const n = kept.length;
    if (n === 0) return [];

    let offset = 0;
    let gap = 0;

    if (distribution === 'between') {
        gap = n > 1 ? remaining / (n - 1) : 0;
        if (n === 1) {
            offset = packAlign === 'center' ? remaining / 2 : packAlign === 'right' ? remaining : 0;
        }
    } else if (distribution === 'evenly') {
        gap = remaining / (n + 1);
        offset = gap;
    } else if (distribution === 'start') {
        offset = remaining;
    } else {
        offset = packAlign === 'center' ? remaining / 2 : packAlign === 'right' ? remaining : 0;
    }

    const result: Array<{ start: number; size: number; clipped: boolean }> = [];
    let cursor = offset;
    for (const item of kept) {
        result.push({ start: cursor, size: item.size, clipped: item.clipped });
        cursor += item.size + gap;
    }
    return result;
}

function deduplicateRowCells(cells: PosterCellSpec[]): PosterCellSpec[] {
    const seen = new Set<string>();
    const out: PosterCellSpec[] = [];
    for (const cell of cells) {
        if (seen.has(cell.id)) continue;
        seen.add(cell.id);
        out.push(cell);
    }
    return out;
}

function resolveCoupledHorizontalPositions(rowCellsList: PosterCellSpec[][]): Map<string, number> {
    const cellMap = new Map<string, PosterCellSpec>();
    const adj = new Map<string, Set<string>>();
    const inDeg = new Map<string, number>();

    for (const cells of rowCellsList) {
        for (const c of cells) {
            if (!cellMap.has(c.id)) {
                cellMap.set(c.id, c);
                adj.set(c.id, new Set());
                inDeg.set(c.id, 0);
            }
        }
        for (let i = 0; i < cells.length - 1; i++) {
            const u = cells[i].id;
            const v = cells[i + 1].id;
            const neighbors = adj.get(u)!;
            if (!neighbors.has(v)) {
                neighbors.add(v);
                inDeg.set(v, (inDeg.get(v) || 0) + 1);
            }
        }
    }

    // Kahn's topological sort; break any cycle gracefully by picking remaining nodes
    const minX = new Map<string, number>();
    for (const id of cellMap.keys()) {
        minX.set(id, 0);
    }

    const queue: string[] = [];
    for (const [id, deg] of inDeg.entries()) {
        if (deg === 0) queue.push(id);
    }

    const visited = new Set<string>();
    while (visited.size < cellMap.size) {
        if (queue.length === 0) {
            for (const id of cellMap.keys()) {
                if (!visited.has(id)) {
                    queue.push(id);
                    break;
                }
            }
        }
        const u = queue.shift()!;
        if (visited.has(u)) continue;
        visited.add(u);

        const uEnd = (minX.get(u) || 0) + cellMap.get(u)!.width;
        for (const v of adj.get(u) || []) {
            if (visited.has(v)) continue;
            if (uEnd > (minX.get(v) || 0)) {
                minX.set(v, uEnd);
            }
            const nextDeg = (inDeg.get(v) || 0) - 1;
            inDeg.set(v, nextDeg);
            if (nextDeg <= 0) {
                queue.push(v);
            }
        }
    }

    return minX;
}

export function computePosterLayout(
    rawRows: PosterRowSpec[],
    verticalDistribution: PosterSpaceDistribution
): PosterLayoutResult {
    if (rawRows.length === 0) {
        return { rows: [], cells: [] };
    }

    const verticalSlots = distributeIntervals(
        rawRows.map(r => r.height),
        100,
        verticalDistribution,
        'left'
    );

    const placedRows: PlacedRow[] = verticalSlots.map((slot, idx) => ({
        row: rawRows[idx],
        y: slot.start,
        height: slot.size,
        clipped: slot.clipped
    }));

    const rowCellsList = placedRows.map(pr => deduplicateRowCells(pr.row.cells));

    // Count in how many kept rows each cell appears
    const cellRowCounts = new Map<string, number>();
    for (const cells of rowCellsList) {
        for (const c of cells) {
            cellRowCounts.set(c.id, (cellRowCounts.get(c.id) || 0) + 1);
        }
    }

    const coupledMinX = resolveCoupledHorizontalPositions(rowCellsList);

    const cellPlacementsByRow: Array<Array<{ cell: PosterCellSpec; x: number; width: number; clippedX: boolean }>> = [];

    for (let rIdx = 0; rIdx < placedRows.length; rIdx++) {
        const row = placedRows[rIdx].row;
        const cells = rowCellsList[rIdx];
        const hasSharedCell = cells.some(c => (cellRowCounts.get(c.id) || 0) > 1);

        if (!hasSharedCell) {
            const hSlots = distributeIntervals(
                cells.map(c => c.width),
                100,
                row.spaceDistribution,
                row.horizontalAlign
            );
            cellPlacementsByRow.push(
                hSlots.map((slot, cIdx) => ({
                    cell: cells[cIdx],
                    x: slot.start,
                    width: slot.size,
                    clippedX: slot.clipped
                }))
            );
            continue;
        }

        // Coupled row: respect topological minX for shared alignment, and clip at 100%
        const rowPlacements: Array<{ cell: PosterCellSpec; x: number; width: number; clippedX: boolean }> = [];
        let cursor = 0;
        for (const cell of cells) {
            const x = Math.max(cursor, coupledMinX.get(cell.id) || 0);
            if (x >= 100) break;
            if (x + cell.width > 100) {
                rowPlacements.push({ cell, x, width: 100 - x, clippedX: true });
                break;
            }
            rowPlacements.push({ cell, x, width: cell.width, clippedX: false });
            cursor = x + cell.width;
        }
        cellPlacementsByRow.push(rowPlacements);
    }

    // Merge cells that appear across multiple rows into single rectangular regions
    const mergedMap = new Map<string, PlacedCell>();
    const orderedIds: string[] = [];

    for (let rIdx = 0; rIdx < placedRows.length; rIdx++) {
        const pr = placedRows[rIdx];
        for (const item of cellPlacementsByRow[rIdx]) {
            const existing = mergedMap.get(item.cell.id);
            if (!existing) {
                orderedIds.push(item.cell.id);
                mergedMap.set(item.cell.id, {
                    cell: item.cell,
                    x: item.x,
                    y: pr.y,
                    width: item.width,
                    height: pr.height,
                    clippedX: item.clippedX,
                    clippedY: pr.clipped,
                    mergedRows: 1,
                    rowVerticalAlign: pr.row.verticalAlign
                });
            } else {
                const top = Math.min(existing.y, pr.y);
                const bottom = Math.max(existing.y + existing.height, pr.y + pr.height);
                existing.y = top;
                existing.height = bottom - top;
                existing.clippedY = existing.clippedY || pr.clipped;
                existing.mergedRows += 1;
                existing.rowVerticalAlign = 'stretch';
            }
        }
    }

    return {
        rows: placedRows,
        cells: orderedIds.map(id => mergedMap.get(id)!)
    };
}
