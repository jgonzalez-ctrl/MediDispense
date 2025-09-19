import { useState } from 'react';
import SearchBar, { SearchFilters } from '../SearchBar';

export default function SearchBarExample() {
  const [searchResults, setSearchResults] = useState<string>('');
  const [activeFilters, setActiveFilters] = useState<SearchFilters>({});

  const handleSearch = (query: string) => {
    console.log('Search performed:', query);
    setSearchResults(`Buscando: "${query}"`);
  };

  const handleFilterChange = (filters: SearchFilters) => {
    console.log('Filters changed:', filters);
    setActiveFilters(filters);
  };

  return (
    <div className="p-4 space-y-4">
      <SearchBar
        onSearch={handleSearch}
        onFilterChange={handleFilterChange}
        placeholder="Buscar órdenes por paciente, NDC o ID..."
      />
      
      {searchResults && (
        <div className="p-3 bg-muted rounded-md">
          <p className="text-sm">{searchResults}</p>
        </div>
      )}
      
      {Object.keys(activeFilters).length > 0 && (
        <div className="p-3 bg-primary/10 rounded-md">
          <p className="text-sm font-medium">Filtros activos:</p>
          <pre className="text-xs mt-1">{JSON.stringify(activeFilters, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}