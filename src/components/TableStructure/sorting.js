// sorting.js

// Comparator function for sorting (Changes for CE-2699)
export function getComparator(order, orderBy) { 
    return (a, b) => {
      const normalize = (val) => {
        if (val === null || val === undefined || val === "" || val === "NULL") return null;
        return !isNaN(val) ? parseFloat(val) : String(val).toLowerCase();
      };
  
      const aValue = normalize(a[orderBy]);
      const bValue = normalize(b[orderBy]);
  
      // Handle NULL/empty values based on order
      if (aValue === null || bValue === null) {
        if (aValue === null && bValue === null) return 0;
        return order === "asc"
          ? (aValue === null ? 1 : -1) // nulls go last in ascending
          : (aValue === null ? -1 : 1); // nulls go first in descending
      }
  
      // Normal comparison
      if (aValue < bValue) return order === "desc" ? 1 : -1;
      if (aValue > bValue) return order === "desc" ? -1 : 1;
      return 0;
    };
  }
  
  
  // Stable sort function
  export function stableSort(array, comparator) {
      
      return array
          .map((el, index) => [el, index])
          .sort((a, b) => {
              const order = comparator(a[0], b[0]);
              return order !== 0 ? order : a[1] - b[1];
          })
          .map((el) => el[0]);
  }
  
  // Function to handle sorting state changes
  export const handleRequestSort = (event, property, setOrder, setOrderBy, order, orderBy) => {
      setOrder((prevOrder) => (orderBy === property?.id && prevOrder === 'asc' ? 'desc' : 'asc'));
      setOrderBy(property?.id);
  };