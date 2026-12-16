import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, ChevronDown } from 'lucide-react';
import ProductGrid from './ProductGrid';

export default function CategoryCatalog({
  items,
  subCategories,
  getSubCategoryKey,
  searchPlaceholder = 'Search products...'
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSub = searchParams.get('sub') || 'all';
  const [selectedSub, setSelectedSub] = useState(initialSub);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    const paramSub = searchParams.get('sub') || 'all';
    setSelectedSub(paramSub);
  }, [searchParams]);

  const counts = useMemo(() => {
    const map = { all: items.length };
    for (const item of items) {
      const key = getSubCategoryKey(item);
      map[key] = (map[key] || 0) + 1;
    }
    return map;
  }, [items, getSubCategoryKey]);

  const filtered = useMemo(() => {
    let list = items.slice();
    if (selectedSub !== 'all') {
      list = list.filter((p) => getSubCategoryKey(p) === selectedSub);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDesc.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q)
      );
    }
    if (sort === 'name-asc') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === 'name-desc') {
      list.sort((a, b) => b.name.localeCompare(a.name));
    }
    return list;
  }, [items, selectedSub, search, sort, getSubCategoryKey]);

  const handleSelect = (id) => {
    setSelectedSub(id);
    if (id === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ sub: id });
    }
    setMobileFilterOpen(false);
  };

  const allCategories = [{ id: 'all', label: 'All' }, ...subCategories];

  const SidebarList = () => (
    <ul className="divide-y divide-choc-rich/10">
      {allCategories.map((c) => {
        const active = selectedSub === c.id;
        return (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => handleSelect(c.id)}
              aria-pressed={active}
              className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-3.5 py-3 text-sm rounded-control transition-all duration-200 text-left ${
                active
                  ? 'bg-choc-dark text-choc-gold-light font-semibold'
                  : 'text-choc-dark hover:bg-white hover:text-choc-gold-dark'
              }`}
            >
              <span className="break-words">{c.label}</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-pill shrink-0 ${
                  active ? 'bg-choc-gold text-choc-dark font-bold' : 'text-choc-muted'
                }`}
              >
                {counts[c.id] || 0}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">
      {/* Desktop Left Category Sidebar */}
      <aside
        aria-label="Category Filter"
        className="hidden lg:block bg-choc-ivory border border-choc-rich/15 rounded-card p-5 sticky top-24 shadow-sm"
      >
        <h2 className="font-display text-base font-semibold text-choc-dark uppercase tracking-wider mb-3 pb-2 border-b border-choc-rich/15">
          Categories
        </h2>
        <SidebarList />
      </aside>

      {/* Right Product Listing */}
      <div className="min-w-0">
        {/* Mobile & Tablet Collapsible Categories Panel */}
        <div className="lg:hidden mb-4">
          <button
            type="button"
            onClick={() => setMobileFilterOpen((v) => !v)}
            aria-expanded={mobileFilterOpen}
            className="w-full min-h-[44px] inline-flex items-center justify-between gap-2 px-4 py-2.5 rounded-control bg-choc-dark text-choc-cream text-sm font-semibold uppercase tracking-wider"
          >
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-choc-gold-light" />
              Categories
            </span>
            <ChevronDown
              className={`w-4 h-4 text-choc-gold-light transition-transform duration-200 ${
                mobileFilterOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {mobileFilterOpen && (
            <div className="mt-2 bg-white border border-choc-rich/15 rounded-card p-3 shadow-sm">
              <SidebarList />
            </div>
          )}
        </div>

        {/* Search, Sort & Count Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-choc-rich/15">
          <span className="text-xs text-choc-muted">
            Showing <strong className="text-choc-dark">{filtered.length}</strong> products
          </span>

          <div className="flex flex-wrap gap-3 flex-1 sm:flex-initial justify-end">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-full sm:w-56 min-h-[44px] px-3.5 py-2 text-xs rounded-control border border-choc-rich/20 bg-white focus:outline-none focus:border-choc-gold-dark"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="min-h-[44px] px-3.5 py-2 text-xs rounded-control border border-choc-rich/20 bg-white focus:outline-none focus:border-choc-gold-dark"
            >
              <option value="featured">Featured</option>
              <option value="name-asc">Name: A-Z</option>
              <option value="name-desc">Name: Z-A</option>
            </select>
          </div>
        </div>

        <ProductGrid items={filtered} columns={3} />
      </div>
    </div>
  );
}
