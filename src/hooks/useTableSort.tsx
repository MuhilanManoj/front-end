import { useState, useCallback, useMemo } from 'react';

export type SortDirection = 'asc' | 'desc';
export type SortColumn = string;

export interface SortConfig {
  column: SortColumn;
  direction: SortDirection;
}

export interface UseTableSortReturn<T> {
  sortConfig: SortConfig;
  sortedData: T[];
  handleSort: (column: SortColumn) => void;
  isColumnSorted: (column: SortColumn) => boolean;
}

export function useTableSort<T>(
  data: T[],
  initialColumn: SortColumn = '',
  initialDirection: SortDirection = 'desc',
  getColumnValue?: (item: T, column: SortColumn) => string | number | Date
): UseTableSortReturn<T> {
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    column: initialColumn,
    direction: initialDirection
  });

  const handleSort = useCallback((column: SortColumn) => {
    setSortConfig(prev => {
      if (prev.column === column) {
        return { column, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { column, direction: 'asc' };
    });
  }, []);

  const sortedData = useMemo(() => {
    if (!sortConfig.column || !data || data.length === 0) {
      return data || [];
    }

    return [...data].sort((a, b) => {
      let aValue: string | number | Date;
      let bValue: string | number | Date;

      if (getColumnValue) {
        aValue = getColumnValue(a, sortConfig.column);
        bValue = getColumnValue(b, sortConfig.column);
      } else {
        aValue = (a as Record<string, unknown>)[sortConfig.column] as string | number | Date ?? '';
        bValue = (b as Record<string, unknown>)[sortConfig.column] as string | number | Date ?? '';
      }

      let comparison = 0;
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        comparison = aValue.localeCompare(bValue);
      } else if (aValue instanceof Date && bValue instanceof Date) {
        comparison = aValue.getTime() - bValue.getTime();
      } else if (typeof aValue === 'number' && typeof bValue === 'number') {
        comparison = aValue - bValue;
      } else {
        comparison = String(aValue).localeCompare(String(bValue));
      }

      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });
  }, [data, sortConfig, getColumnValue]);

  const isColumnSorted = useCallback((column: SortColumn) => {
    return sortConfig.column === column;
  }, [sortConfig]);

  return { sortConfig, sortedData, handleSort, isColumnSorted };
}

// Specialised hook for date-only sorting
export function useDateSort<T>(
  data: T[],
  getDateValue: (item: T) => string | Date,
  initialDirection: SortDirection = 'desc'
): UseTableSortReturn<T> {
  const getColumnValue = useCallback((item: T, _column: SortColumn) => {
    const dateValue = getDateValue(item);
    return typeof dateValue === 'string' ? new Date(dateValue) : dateValue;
  }, [getDateValue]);

  return useTableSort(data, 'date', initialDirection, getColumnValue);
}
