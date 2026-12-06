"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";

interface SearchBarProps {
  onSearch: (query: string) => void;
  defaultValue?: string;
}

export function SearchBar({ onSearch, defaultValue = "" }: SearchBarProps) {
  const [query, setQuery] = useState(defaultValue);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, onSearch]);

  return (
    <div className="relative group">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A8781] group-focus-within:text-[#101010] transition-colors" />
      <input
        type="text"
        id="wardrobe-search"
        aria-label="Search wardrobe"
        placeholder="Search wardrobe by name, brand, or notes..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full pl-11 pr-4 py-3 rounded-none border border-[rgba(16,16,16,0.14)] bg-[#EFEDE8] text-sm text-[#101010] placeholder:text-[#8A8781] focus:outline-none focus:border-[#101010] transition-colors"
      />
    </div>
  );
}
