import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { cellTypeQueryKeys, cellTypesApi } from '../../../services/cellTypesApi';
import type { CellType } from '../../../types/cellType';
import { cellTypeColorMap } from '../utils/cellTypeColors';

/** The type of the model's cells (seeded by the backend), which nobody has classified yet. */
const UNCLASSIFIED_CELL_TYPE_NAME = 'Unclassified';

/** Fetch all cell types, sorted by name. */
export function useCellTypes() {
  return useQuery({
    queryKey: cellTypeQueryKeys.all,
    queryFn: ({ signal }) => cellTypesApi.list(signal),
    staleTime: 30_000,
  });
}

/**
 * Manages the active cell type and the cell type color map.
 * Colors are derived deterministically from the cell types themselves (see `cellTypeColorMap`),
 * so each type keeps the same color across sessions without storing it.
 */
export function useCellTypeTool(cellTypes: CellType[]) {
  const [chosenCellTypeId, setChosenCellTypeId] = useState<number | null>(null);
  const colorMap = useMemo(() => cellTypeColorMap(cellTypes), [cellTypes]);

  const selectCellType = useCallback((id: number) => {
    setChosenCellTypeId(id);
  }, []);

  // Until the user picks one: the first classified type once the list has loaded.
  const activeCellTypeId =
    chosenCellTypeId ??
    (cellTypes.find((type) => type.name !== UNCLASSIFIED_CELL_TYPE_NAME) ?? cellTypes[0])?.id ??
    null;

  return { activeCellTypeId, colorMap, selectCellType };
}
