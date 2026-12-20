import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  Plus,
  PackageOpen,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ItemCard from '../components/ItemCard';
import ItemModal from '../components/ItemModal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function HomePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [stats, setStats] = useState({ totalItems: 0, activeLost: 0, activeFound: 0, resolvedItems: 0 });
  const [recentItems, setRecentItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    try {
      const [statsData, itemsData] = await Promise.all([
        api.getStats(),
        api.getItems(),
      ]);
      setStats(statsData);
      setRecentItems(itemsData.slice(0, 6));
    } catch (err) {
      showToast('Could not load campus listings. Make sure the backend is running.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/found?q=${encodeURIComponent(q)}` : '/found');
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'resolved' ? 'open' : 'resolved';
    try {
      const updated = await api.updateItemStatus(item.id, nextStatus);
      setRecentItems((prev) => prev.map((it) => (it.id === item.id ? updated : it)));
      setSelectedItem((prev) => (prev?.id === item.id ? updated : prev));
      api.getStats().then(setStats).catch(() => {});
      showToast(
        nextStatus === 'resolved' ? 'Item marked as returned!' : 'Item reopened.',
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
      setRecentItems((prev) => prev.filter((it) => it.id !== itemToDelete.id));
      setSelectedItem(null);
      setItemToDelete(null);
      api.getStats().then(setStats).catch(() => {});
      showToast('Report deleted.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="page-shell">
      <section className="hero-banner">
        <div className="hero-content">
          <p className="hero-eyebrow">Malnad College of Engineering, Hassan</p>
          <h1>Find what you misplaced. Return what you found.</h1>
          <p className="hero-lead">
            A single campus board for lost IDs, watches, keys, earbuds, and books —
            with direct phone and WhatsApp contact.
          </p>

          <form className="hero-search" onSubmit={handleHeroSearch} role="search">
            <Search size={19} className="hero-search-icon" aria-hidden="true" />
            <input
              id="hero-search-input"
              type="search"
              placeholder="Search watch, library, keys, ID card..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit" className="btn btn--primary" id="hero-search-btn">
              Search
            </button>
          </form>

          <div className="hero-cta-row">
            <Link to="/report" state={{ type: 'lost' }} className="btn btn--accent">
              <Plus size={16} />
              <span>Report Lost Item</span>
            </Link>
            <Link to="/report" state={{ type: 'found' }} className="btn btn--hero-secondary">
              <Sparkles size={16} />
              <span>I Found Something</span>
            </Link>
          </div>
        </div>

        <div className="hero-artwork" aria-hidden="true">
          <img src="/lost1.png" alt="" />
        </div>
      </section>

      <section className="stats-strip" aria-label="Portal summary">
        <Link to="/lost" className="stat-item">
          <span className="stat-icon stat-icon--lost"><AlertCircle size={20} /></span>
          <div>
            <strong className="stat-value">{stats.activeLost}</strong>
            <span className="stat-label">Active Lost Reports</span>
          </div>
        </Link>
        <Link to="/found" className="stat-item">
          <span className="stat-icon stat-icon--found"><PackageOpen size={20} /></span>
          <div>
            <strong className="stat-value">{stats.activeFound}</strong>
            <span className="stat-label">Found &amp; Waiting</span>
          </div>
        </Link>
        <div className="stat-item">
          <span className="stat-icon stat-icon--resolved"><CheckCircle2 size={20} /></span>
          <div>
            <strong className="stat-value">{stats.resolvedItems}</strong>
            <span className="stat-label">Successfully Returned</span>
          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="section-head">
          <div>
            <h2>Recently reported on campus</h2>
            <p>Latest items posted across MCE blocks, library, auditorium, and canteen.</p>
          </div>
          <div className="section-head-links">
            <Link to="/lost" className="text-arrow-link">
              View Lost <ArrowRight size={15} />
            </Link>
            <Link to="/found" className="text-arrow-link">
              View Found <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="items-grid">
            {[1, 2, 3].map((n) => (
              <div key={n} className="skeleton-card" aria-hidden="true" />
            ))}
          </div>
        ) : recentItems.length === 0 ? (
          <div className="empty-state">
            <PackageOpen size={40} strokeWidth={1.5} />
            <h3>No campus reports yet</h3>
            <p>Be the first to post a lost or found item on the portal.</p>
            <Link to="/report" className="btn btn--primary">Report an Item</Link>
          </div>
        ) : (
          <div className="items-grid">
            {recentItems.map((item) => (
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
      </section>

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
