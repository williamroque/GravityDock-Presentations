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

function distributeSegment(
    sizes: number[],
    leftBound: number,
    rightBound: number,
    hasLeftAnchor: boolean,
    hasRightAnchor: boolean,
    distribution: PosterSpaceDistribution,
    packAlign: PosterHorizontalAlign = 'left'
): Array<{ start: number; size: number; clipped: boolean }> {
    const span = Math.max(0, rightBound - leftBound);
    const kept: Array<{ size: number; clipped: boolean }> = [];
    let used = 0;

    for (const rawSize of sizes) {
        if (used >= span) break;
        const size = Math.max(0, rawSize);
        if (used + size > span) {
            kept.push({ size: span - used, clipped: true });
            used = span;
            break;
        }
        kept.push({ size, clipped: false });
        used += size;
    }

    const remaining = Math.max(0, span - used);
    const n = kept.length;
    if (n === 0) return [];

    let offset = 0;
    let gap = 0;

    if (distribution === 'between') {
        const gapCount = (n - 1) + (hasLeftAnchor ? 1 : 0) + (hasRightAnchor ? 1 : 0);
        if (gapCount > 0) {
            gap = remaining / gapCount;
            offset = hasLeftAnchor ? gap : 0;
        } else {
            offset = packAlign === 'center' ? remaining / 2 : packAlign === 'right' ? remaining : 0;
        }
    } else if (distribution === 'evenly') {
        gap = remaining / (n + 1);
        offset = gap;
    } else if (distribution === 'start') {
        offset = remaining;
    } else if (distribution === 'center') {
        offset = remaining / 2;
    } else {
        offset = packAlign === 'center' ? remaining / 2 : packAlign === 'right' ? remaining : 0;
    }

    const result: Array<{ start: number; size: number; clipped: boolean }> = [];
    let cursor = leftBound + offset;
    for (const item of kept) {
        result.push({ start: cursor, size: item.size, clipped: item.clipped });
        cursor += item.size + gap;
    }
    return result;
}

function distributeIntervals(
    sizes: number[],
    total: number,
    distribution: PosterSpaceDistribution,
    packAlign: PosterHorizontalAlign = 'left'
): Array<{ start: number; size: number; clipped: boolean }> {
    return distributeSegment(sizes, 0, total, false, false, distribution, packAlign);
}

interface RowCellEntry {
    cell: PosterCellSpec;
    width: number;
}

function deduplicateRowCells(cells: PosterCellSpec[]): RowCellEntry[] {
    const seen = new Set<string>();
    const out: RowCellEntry[] = [];
    for (const cell of cells) {
        const last = out[out.length - 1];
        if (last && last.cell.id === cell.id) {
            last.width += Math.max(0, cell.width);
            continue;
        }
        if (seen.has(cell.id)) continue;
        seen.add(cell.id);
        out.push({ cell, width: Math.max(0, cell.width) });
    }
    return out;
}

function resolveSharedHorizontalPositions(
    rowCellsList: RowCellEntry[][],
    placedRows: PlacedRow[],
    cellRowCounts: Map<string, number>
): Map<string, number> {
    const cellIds = new Set<string>();
    const adj = new Map<string, Array<{ target: string; width: number }>>();
    const inDeg = new Map<string, number>();
    const maxX = new Map<string, number>();

    for (const entries of rowCellsList) {
        for (const entry of entries) {
            if (!cellIds.has(entry.cell.id)) {
                cellIds.add(entry.cell.id);
                adj.set(entry.cell.id, []);
                inDeg.set(entry.cell.id, 0);
                maxX.set(entry.cell.id, 100);
            }
        }
        if (entries.length > 0) {
            const last = entries[entries.length - 1];
            maxX.set(last.cell.id, Math.min(maxX.get(last.cell.id) ?? 100, 100 - last.width));
        }
        for (let i = 0; i < entries.length - 1; i++) {
            const u = entries[i].cell.id;
            const v = entries[i + 1].cell.id;
            const edges = adj.get(u)!;
            const existingEdge = edges.find(e => e.target === v);
            if (!existingEdge) {
                edges.push({ target: v, width: entries[i].width });
                inDeg.set(v, (inDeg.get(v) || 0) + 1);
            } else if (entries[i].width > existingEdge.width) {
                existingEdge.width = entries[i].width;
            }
        }
    }

    const desiredSum = new Map<string, number>();
    const desiredCount = new Map<string, number>();
    for (let rIdx = 0; rIdx < rowCellsList.length; rIdx++) {
        const entries = rowCellsList[rIdx];
        const row = placedRows[rIdx].row;
        const hSlots = distributeIntervals(
            entries.map(e => e.width),
            100,
            row.spaceDistribution,
            row.horizontalAlign
        );
        for (let cIdx = 0; cIdx < hSlots.length; cIdx++) {
            const id = entries[cIdx].cell.id;
            if ((cellRowCounts.get(id) || 0) > 1) {
                desiredSum.set(id, (desiredSum.get(id) || 0) + hSlots[cIdx].start);
                desiredCount.set(id, (desiredCount.get(id) || 0) + 1);
            }
        }
    }

    // Kahn's topological sort; break any cycle gracefully by picking remaining nodes
    const queue: string[] = [];
    for (const [id, deg] of inDeg.entries()) {
        if (deg === 0) queue.push(id);
    }

    const topoOrder: string[] = [];
    const topoIndex = new Map<string, number>();
    const visited = new Set<string>();
    while (visited.size < cellIds.size) {
        if (queue.length === 0) {
            for (const id of cellIds) {
                if (!visited.has(id)) {
                    queue.push(id);
                    break;
                }
            }
        }
        const u = queue.shift()!;
        if (visited.has(u)) continue;
        visited.add(u);
        topoIndex.set(u, topoOrder.length);
        topoOrder.push(u);

        for (const edge of adj.get(u) || []) {
            if (visited.has(edge.target)) continue;
            const nextDeg = (inDeg.get(edge.target) || 0) - 1;
            inDeg.set(edge.target, nextDeg);
            if (nextDeg <= 0) {
                queue.push(edge.target);
            }
        }
    }

    // Reverse topological pass to compute upper bounds without overflowing 100%
    for (let i = topoOrder.length - 1; i >= 0; i--) {
        const u = topoOrder[i];
        const uIdx = topoIndex.get(u)!;
        let uMax = maxX.get(u) ?? 100;
        for (const edge of adj.get(u) || []) {
            if ((topoIndex.get(edge.target) ?? -1) <= uIdx) continue;
            const vMax = maxX.get(edge.target) ?? 100;
            uMax = Math.min(uMax, vMax - edge.width);
        }
        maxX.set(u, uMax);
    }

    // Forward topological pass to assign shared cell x positions within [minX, maxX]
    const currentMinX = new Map<string, number>();
    for (const id of cellIds) {
        currentMinX.set(id, 0);
    }

    const sharedX = new Map<string, number>();
    for (const u of topoOrder) {
        const uIdx = topoIndex.get(u)!;
        const lower = currentMinX.get(u) || 0;
        let uStart = lower;

        if ((cellRowCounts.get(u) || 0) > 1) {
            const upper = Math.max(lower, maxX.get(u) ?? 100);
            const count = desiredCount.get(u) || 0;
            const target = count > 0 ? (desiredSum.get(u) || 0) / count : lower;
            uStart = Math.max(lower, Math.min(upper, target));
            sharedX.set(u, uStart);
        }

        for (const edge of adj.get(u) || []) {
            if ((topoIndex.get(edge.target) ?? -1) <= uIdx) continue;
            const uEnd = uStart + edge.width;
            if (uEnd > (currentMinX.get(edge.target) || 0)) {
                currentMinX.set(edge.target, uEnd);
            }
        }
    }

    return sharedX;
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
    for (const entries of rowCellsList) {
        for (const entry of entries) {
            cellRowCounts.set(entry.cell.id, (cellRowCounts.get(entry.cell.id) || 0) + 1);
        }
    }

    const sharedX = resolveSharedHorizontalPositions(rowCellsList, placedRows, cellRowCounts);

    const cellPlacementsByRow: Array<Array<{ cell: PosterCellSpec; x: number; width: number; clippedX: boolean }>> = [];

    for (let rIdx = 0; rIdx < placedRows.length; rIdx++) {
        const row = placedRows[rIdx].row;
        const entries = rowCellsList[rIdx];
        const hasSharedCell = entries.some(e => (cellRowCounts.get(e.cell.id) || 0) > 1);

        if (!hasSharedCell) {
            const hSlots = distributeIntervals(
                entries.map(e => e.width),
                100,
                row.spaceDistribution,
                row.horizontalAlign
            );
            cellPlacementsByRow.push(
                hSlots.map((slot, cIdx) => ({
                    cell: entries[cIdx].cell,
                    x: slot.start,
                    width: slot.size,
                    clippedX: slot.clipped
                }))
            );
            continue;
        }

        // Coupled row: anchor shared cells at sharedX and distribute unshared segments between them
        const rowPlacements: Array<{ cell: PosterCellSpec; x: number; width: number; clippedX: boolean }> = [];
        let segStartIdx = 0;
        let leftBound = 0;
        let hasLeftAnchor = false;

        for (let i = 0; i <= entries.length; i++) {
            const isEnd = i === entries.length;
            const entry = isEnd ? null : entries[i];
            const isShared = entry !== null && (cellRowCounts.get(entry.cell.id) || 0) > 1;

            if (!isEnd && !isShared) {
                continue;
            }

            const rightBound = isShared ? Math.min(100, sharedX.get(entry!.cell.id) || 0) : 100;
            const hasRightAnchor = isShared;

            if (i > segStartIdx) {
                const segEntries = entries.slice(segStartIdx, i);
                const segSlots = distributeSegment(
                    segEntries.map(e => e.width),
                    leftBound,
                    rightBound,
                    hasLeftAnchor,
                    hasRightAnchor,
                    row.spaceDistribution,
                    row.horizontalAlign
                );
                for (let sIdx = 0; sIdx < segSlots.length; sIdx++) {
                    rowPlacements.push({
                        cell: segEntries[sIdx].cell,
                        x: segSlots[sIdx].start,
                        width: segSlots[sIdx].size,
                        clippedX: segSlots[sIdx].clipped
                    });
                }
            }

            if (isShared && entry) {
                const sx = sharedX.get(entry.cell.id) || 0;
                if (sx < 100) {
                    const clipped = sx + entry.width > 100;
                    const w = clipped ? 100 - sx : entry.width;
                    rowPlacements.push({
                        cell: entry.cell,
                        x: sx,
                        width: w,
                        clippedX: clipped
                    });
                    leftBound = sx + w;
                } else {
                    leftBound = 100;
                }
                hasLeftAnchor = true;
                segStartIdx = i + 1;
            }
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
                const left = Math.min(existing.x, item.x);
                const right = Math.max(existing.x + existing.width, item.x + item.width);
                const top = Math.min(existing.y, pr.y);
                const bottom = Math.max(existing.y + existing.height, pr.y + pr.height);
                existing.x = left;
                existing.width = right - left;
                existing.y = top;
                existing.height = bottom - top;
                existing.clippedX = existing.clippedX || item.clippedX;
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
