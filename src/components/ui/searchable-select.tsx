import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface SearchableSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  loading?: boolean;
  disabled?: boolean;
  placeholder?: string;
  label?: string;
  icon?: React.ReactNode;
  allLabel?: string;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  value,
  onChange,
  options,
  loading = false,
  disabled = false,
  placeholder = 'Search...',
  label = 'Options',
  icon,
  allLabel,
}) => {
  const allText = allLabel || `All ${label}`;
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const [isInsideDialog, setIsInsideDialog] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const listboxId = useRef(`searchable-select-${Math.random().toString(36).slice(2, 9)}`).current;

  // Detect if inside a dialog on mount
  useEffect(() => {
    if (containerRef.current) {
      setIsInsideDialog(!!containerRef.current.closest('[role="dialog"]'));
    }
  }, []);

  // Update search term when value changes
  useEffect(() => {
    if (value && value !== '' && value !== 'all') {
      setSearchTerm(value);
    } else {
      setSearchTerm(allText);
    }
  }, [value, allText]);

  // Calculate dropdown position for portal mode (non-dialog)
  const updateDropdownPosition = useCallback(() => {
    if (!containerRef.current || isInsideDialog) return;

    const rect = containerRef.current.getBoundingClientRect();
    const dropdownMaxHeight = 192;
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUpward = spaceBelow < dropdownMaxHeight && spaceAbove > spaceBelow;

    setDropdownStyle({
      position: 'fixed',
      left: rect.left,
      width: rect.width,
      // High z-index to ensure portal dropdown renders above modals and sticky headers
      zIndex: 9999,
      ...(openUpward
        ? { bottom: window.innerHeight - rect.top + 4 }
        : { top: rect.bottom + 4 }),
    });
  }, [isInsideDialog]);

  // Recalculate on scroll/resize while open (portal mode only)
  useEffect(() => {
    if (!showDropdown || isInsideDialog) return;

    updateDropdownPosition();

    const handleScrollOrResize = () => updateDropdownPosition();
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [showDropdown, isInsideDialog, updateDropdownPosition]);

  // Handle input change with immediate dropdown opening
  const handleInputChange = useCallback((inputValue: string) => {
    setSearchTerm(inputValue);
    setShowDropdown(true);
    if (!inputValue || inputValue === allText) {
      onChange('');
    }
  }, [onChange, allText]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        containerRef.current && !containerRef.current.contains(target) &&
        dropdownRef.current && !dropdownRef.current.contains(target)
      ) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  // Filter options based on search term
  const filteredOptions = options.filter((option: string) => {
    const searchLower = searchTerm.toLowerCase();
    if (searchLower === allText.toLowerCase()) {
      return true;
    }
    return option.toLowerCase().includes(searchLower);
  });

  // Reset highlighted index when dropdown opens/closes or options change
  useEffect(() => {
    setHighlightedIndex(-1);
  }, [showDropdown, filteredOptions.length]);

  // Select an option
  const selectOption = (optionValue: string) => {
    onChange(optionValue);
    setSearchTerm(optionValue);
    setShowDropdown(false);
  };

  // Keyboard navigation for the dropdown
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        setShowDropdown(true);
      }
      return;
    }

    // Total items = 1 ("All" option) + filteredOptions
    const totalItems = 1 + filteredOptions.length;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => (prev + 1) % totalItems);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => (prev - 1 + totalItems) % totalItems);
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex === 0) {
          // "All" option
          onChange('');
          setSearchTerm(allText);
          setShowDropdown(false);
        } else if (highlightedIndex > 0 && highlightedIndex <= filteredOptions.length) {
          selectOption(filteredOptions[highlightedIndex - 1]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setShowDropdown(false);
        break;
    }
  };

  // Scroll highlighted item into view
  useEffect(() => {
    if (!showDropdown || highlightedIndex < 0 || !dropdownRef.current) return;
    const items = dropdownRef.current.querySelectorAll('[role="option"]');
    items[highlightedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex, showDropdown]);

  // Shared dropdown menu content
  const dropdownMenu = (
    <div
      ref={dropdownRef}
      role="listbox"
      id={listboxId}
      aria-label={label}
      style={isInsideDialog ? undefined : dropdownStyle}
      className={
        isInsideDialog
          ? 'absolute z-[100] mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-52 overflow-auto'
          : 'bg-white border border-gray-200 rounded-md shadow-lg max-h-48 overflow-auto'
      }
    >
      <div className="p-1">
        {/* "All" Option */}
        <button
          type="button"
          role="option"
          aria-selected={!value || value === '' || value === 'all'}
          className={`w-full text-left px-3 py-1.5 text-xs hover:bg-gray-100 rounded-md ${
            !value || value === '' || value === 'all' ? 'bg-blue-50 text-blue-700 font-medium' : ''
          } ${highlightedIndex === 0 ? 'bg-gray-100' : ''}`}
          onClick={() => {
            onChange('');
            setSearchTerm(allText);
            setShowDropdown(false);
          }}
        >
          {allText}
        </button>

        {loading ? (
          <div className="px-3 py-1.5 text-xs text-gray-500">
            Loading {label.toLowerCase()}...
          </div>
        ) : filteredOptions.length > 0 ? (
          filteredOptions.map((option: string, index: number) => (
            <button
              key={option}
              type="button"
              role="option"
              aria-selected={value === option}
              className={`w-full text-left px-3 py-1.5 text-xs hover:bg-gray-100 rounded-md ${
                value === option ? 'bg-blue-50 text-blue-700 font-medium' : ''
              } ${highlightedIndex === index + 1 ? 'bg-gray-100' : ''}`}
              onClick={() => selectOption(option)}
            >
              {option}
            </button>
          ))
        ) : searchTerm ? (
          <div className="px-3 py-1.5 text-xs text-gray-500">
            No {label.toLowerCase()} found matching &ldquo;{searchTerm}&rdquo;
          </div>
        ) : (
          <div className="px-3 py-1.5 text-xs text-gray-500">
            No {label.toLowerCase()} available
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="relative" ref={containerRef}>
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            {icon}
          </div>
        )}
        <Input
          role="combobox"
          aria-expanded={showDropdown}
          aria-haspopup="listbox"
          aria-controls={showDropdown ? listboxId : undefined}
          aria-activedescendant={showDropdown && highlightedIndex >= 0 ? `${listboxId}-option-${highlightedIndex}` : undefined}
          aria-autocomplete="list"
          className={`${icon ? 'pl-9' : ''} w-full text-xs ${value && value !== '' && value !== 'all' ? 'border-success' : ''}`}
          placeholder={loading ? `Loading ${label.toLowerCase()}...` : placeholder}
          value={searchTerm}
          disabled={loading || disabled}
          onChange={e => handleInputChange(e.target.value)}
          onFocus={(e) => {
            if (!loading && !disabled) {
              setSearchTerm('');
              setShowDropdown(true);
              e.target.select();
            }
          }}
          onKeyDown={handleKeyDown}
        />
        {searchTerm && !disabled && (
          <button
            type="button"
            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            onClick={() => {
              setSearchTerm(allText);
              onChange('');
            }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Inside dialog: render inline so it scrolls with the form */}
      {/* Outside dialog: portal to body so it escapes overflow-hidden containers */}
      {showDropdown && (
        isInsideDialog
          ? dropdownMenu
          : createPortal(dropdownMenu, document.body)
      )}
    </div>
  );
};
