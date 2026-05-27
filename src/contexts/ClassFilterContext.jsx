import { createContext, useContext, useState } from 'react';

// ClassFilterContext manages the global filter state for the Classes List page.
// It preserves selected filters when the user navigates away and returns.
const ClassFilterContext = createContext(null);

const defaultFilters = {
  type: '',
  trainerId: '',
  dateFrom: '',
  dateTo: '',
  searchQuery: '',
};

export function ClassFilterProvider({ children }) {
  const [filters, setFilters] = useState(defaultFilters);

  // Update a single filter field without resetting others
  const setFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // Reset all filters back to defaults
  const resetFilters = () => {
    setFilters(defaultFilters);
  };

  return (
    <ClassFilterContext.Provider value={{ filters, setFilter, resetFilters }}>
      {children}
    </ClassFilterContext.Provider>
  );
}

export function useClassFilter() {
  return useContext(ClassFilterContext);
}
