function SearchBar({ search, setSearch }) {
    return (
        <label className="search-shell">
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input
                className="search-bar"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search destinations, cities, or stays"
                aria-label="Search destinations or stays"
            />
            {search && (
                <button
                    type="button"
                    className="search-clear"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    title="Clear search"
                >
                    ×
                </button>
            )}
            <span className="search-hint">Explore stays</span>
        </label>
    );
}

export default SearchBar;