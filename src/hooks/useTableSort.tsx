import { useState, useCallback, useMemo } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { ReactNode } from 'react';

export type SortDirection = 'asc' | 'desc';
export type SortColumn = string;

export interface SortConfig {
  column: SortColumn;
  direction: SortDirection;
}

export interface SortableColumnConfig {
  key: string;
  label: string;
  sortable: boolean;
}

export interface UseTableSortReturn<T> {
  sortConfig: SortConfig;
  sortedData: T[];
  handleSort: (column: SortColumn) => void;
  getSortIcon: (column: SortColumn) => ReactNode;
  isColumnSorted: (column: SortColumn) => boolean;
  getSortButtonProps: (column: SortColumn) => {
    onClick: () => void;
    className: string;
    children: ReactNode;
  };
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
        return {
          column,
          direction: prev.direction === 'asc' ? 'desc' : 'asc'
        };
      }
      return { column, direction: 'asc' };
    });
  }, []);

  const sortedData = useMemo(() => {
    if (!sortConfig.column || !data || data.length === 0) {
      return data || [];
    }

    return [...(data || [])].sort((a, b) => {
      let aValue: string | number | Date;
      let bValue: string | number | Date;

      if (getColumnValue) {
        aValue = getColumnValue(a, sortConfig.column);
        bValue = getColumnValue(b, sortConfig.column);
      } else {
        // Default extraction logic
        aValue = (a as any)[sortConfig.column] || '';
        bValue = (b as any)[sortConfig.column] || '';
      }

      // Handle different types of comparison
      let comparison = 0;

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        comparison = aValue.localeCompare(bValue);
      } else if (aValue instanceof Date && bValue instanceof Date) {
        comparison = aValue.getTime() - bValue.getTime();
      } else if (typeof aValue === 'number' && typeof bValue === 'number') {
        comparison = aValue - bValue;
      } else {
        // Convert to string comparison for mixed types
        comparison = String(aValue).localeCompare(String(bValue));
      }

      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });
  }, [data, sortConfig, getColumnValue]);

  const getSortIcon = useCallback((column: SortColumn): ReactNode => {
    if (sortConfig.column !== column) {
      return null;
    }
    return sortConfig.direction === 'asc'
      ? <ChevronUp className="inline h-4 w-4" />
      : <ChevronDown className="inline h-4 w-4" />;
  }, [sortConfig]);

  const isColumnSorted = useCallback((column: SortColumn) => {
    return sortConfig.column === column;
  }, [sortConfig]);

  const getSortButtonProps = useCallback((column: SortColumn) => ({
    onClick: () => handleSort(column),
    className: `h-auto p-0 font-medium text-gray-700 hover:bg-transparent hover:text-gray-900 flex items-center gap-1`,
    children: (
      <>
        {column}
        {getSortIcon(column)}
      </>
    )
  }), [handleSort, getSortIcon]);

  return {
    sortConfig,
    sortedData,
    handleSort,
    getSortIcon,
    isColumnSorted,
    getSortButtonProps
  };
}

// Specialized hook for date-only sorting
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