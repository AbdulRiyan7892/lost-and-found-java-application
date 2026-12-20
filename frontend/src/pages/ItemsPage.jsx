import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Plus, PackageSearch, X } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES } from '../utils/format';
import ItemCard from '../components/ItemCard';
import ItemModal from '../components/ItemModal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function ItemsPage({ type }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const isLost = type === 'lost';

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getItems({
        type,
        category,
        status,
        q: query.trim(),
      });
      setItems(data);
    } catch (err) {
      showToast(err.message || 'Failed to load items.', 'error');
    } finally {
      setLoading(false);
    }
  }, [type, category, status, query, showToast]);

  useEffect(() => {
    const timer = window.setTimeout(fetchItems, 180);
    return () => window.clearTimeout(timer);
  }, [fetchItems]);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const handleSearchChange = (e) => {
    const next = e.target.value;
    setQuery(next);
    if (next) {
      setSearchParams({ q: next }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setStatus('all');
    setSearchParams({}, { replace: true });
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'resolved' ? 'open' : 'resolved';
    try {
      const updated = await api.updateItemStatus(item.id, nextStatus);
      setItems((prev) => prev.map((it) => (it.id === item.id ? updated : it)));
      setSelectedItem((prev) => (prev?.id === item.id ? updated : prev));
      showToast(
        nextStatus === 'resolved' ? 'Marked as returned!' : 'Report reopened.',
        'success'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setDeleting(true);
    try {
      await api.deleteItem(itemToDelete.id);
      setItems((prev) => prev.filter((it) => it.id !== itemToDelete.id));
      setSelectedItem(null);
      setItemToDelete(null);
      showToast('Report deleted.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const hasFilters = Boolean(query.trim() || category !== 'all' || status !== 'all');

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">{isLost ? 'Missing on Campus' : 'Turned In on Campus'}</p>
          <h1>{isLost ? 'Lost Items' : 'Found Items'}</h1>
          <p className="page-subtitle">
            {isLost
              ? 'Recognize something below? Reach out directly to help return it.'
              : 'Browse items handed in or spotted around MCE Hassan.'}
          </p>
        </div>
        <Link to="/report" state={{ type }} className="btn btn--primary" id={`report-${type}-btn`}>
          <Plus size={16} />
          <span>Report {isLost ? 'Lost' : 'Found'} Item</span>
        </Link>
      </div>

      <section className="filter-bar" aria-label="Search and filters">
        <div className="filter-search">
          <Search size={17} className="filter-search-icon" aria-hidden="true" />
          <input
            id="items-search-input"
            type="search"
            placeholder="Search by item name, location, or reporter..."
            value={query}
            onChange={handleSearchChange}
          />
          {query && (
            <button
              type="button"
              className="filter-clear-btn"
              onClick={() => handleSearchChange({ target: { value: '' } })}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <select
          id="items-status-filter"
          className="filter-select"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="all">All Statuses</option>
          <option value="open">Active Only</option>
          <option value="resolved">Returned Only</option>
        </select>

        {hasFilters && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={resetFilters}>
            Reset
          </button>
        )}
      </section>

      <div className="chip-row" role="group" aria-label="Filter by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            type="button"
            className={`chip${category === cat.value ? ' chip--active' : ''}`}
            onClick={() => setCategory(cat.value)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="results-meta">
        <span>
          {loading ? 'Loading reports...' : `${items.length} ${items.length === 1 ? 'report' : 'reports'} found`}
        </span>
      </div>

      {loading ? (
        <div className="items-grid">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="skeleton-card" aria-hidden="true" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <PackageSearch size={42} strokeWidth={1.5} />
          <h3>No matching {type} items</h3>
          <p>
            {hasFilters
              ? 'Try clearing a filter or searching with another keyword.'
              : `No ${type} reports have been submitted yet.`}
          </p>
          {hasFilters ? (
            <button type="button" className="btn btn--outline" onClick={resetFilters}>
              Clear filters
            </button>
          ) : (
            <Link to="/report" state={{ type }} className="btn btn--primary">
              Report {isLost ? 'Lost' : 'Found'} Item
            </Link>
          )}
        </div>
      ) : (
        <div className="items-grid">
          {items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              isOwner={Boolean(user && user.id === item.userId)}
              onSelect={setSelectedItem}
              onToggleStatus={handleToggleStatus}
              onDelete={setItemToDelete}
            />
          ))}
        </div>
      )}

      <ItemModal
        item={selectedItem}
        isOwner={Boolean(user && selectedItem && user.id === selectedItem.userId)}
        onClose={() => setSelectedItem(null)}
        onToggleStatus={handleToggleStatus}
        onDelete={setItemToDelete}
      />

      <ConfirmDialog
        open={Boolean(itemToDelete)}
        title="Delete this report?"
        message={`"${itemToDelete?.title}" will be permanently removed from the campus portal.`}
        confirmLabel="Delete Report"
        danger
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setItemToDelete(null)}
      />
    </main>
  );
}
