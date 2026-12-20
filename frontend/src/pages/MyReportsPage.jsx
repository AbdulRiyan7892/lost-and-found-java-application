import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Save, PackageOpen, User } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getInitials } from '../utils/format';
import ItemCard from '../components/ItemCard';
import ItemModal from '../components/ItemModal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function MyReportsPage() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    contact: user?.contact || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setProfileForm({
      fullName: user?.fullName || '',
      contact: user?.contact || '',
    });
  }, [user]);

  useEffect(() => {
    api.getMyItems()
      .then(setItems)
      .catch((err) => showToast(err.message || 'Could not load your reports.', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!/^\d{10}$/.test(profileForm.contact.trim())) {
      showToast('Please enter a valid 10-digit mobile number.', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      const updated = await api.updateProfile({
        fullName: profileForm.fullName.trim(),
        contact: profileForm.contact.trim(),
      });
      updateUser(updated);
      showToast('Profile updated!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'resolved' ? 'open' : 'resolved';
    try {
      const updated = await api.updateItemStatus(item.id, nextStatus);
      setItems((prev) => prev.map((it) => (it.id === item.id ? updated : it)));
      setSelectedItem((prev) => (prev?.id === item.id ? updated : prev));
      showToast(
        nextStatus === 'resolved' ? 'Item marked as returned!' : 'Report reopened.',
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

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Your Account</p>
          <h1>My Reports</h1>
          <p className="page-subtitle">Manage your active listings, mark items as returned, or update your contact details.</p>
        </div>
        <Link to="/report" className="btn btn--primary">
          <Plus size={16} />
          <span>New Report</span>
        </Link>
      </div>

      <section className="profile-card" aria-label="Profile settings">
        <div className="profile-identity">
          <span className="profile-avatar">{getInitials(user?.fullName || user?.username)}</span>
          <div>
            <strong>{user?.fullName || user?.username}</strong>
            <span><User size={13} /> @{user?.username}</span>
          </div>
        </div>

        <form className="profile-form" onSubmit={handleSaveProfile}>
          <div className="field">
            <label htmlFor="profile-fullname">Display Name</label>
            <input
              id="profile-fullname"
              type="text"
              value={profileForm.fullName}
              onChange={(e) => setProfileForm((prev) => ({ ...prev, fullName: e.target.value }))}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="profile-contact">Contact Number</label>
            <div className="phone-input">
              <span className="phone-prefix">+91</span>
              <input
                id="profile-contact"
                type="tel"
                maxLength={10}
                value={profileForm.contact}
                onChange={(e) =>
                  setProfileForm((prev) => ({
                    ...prev,
                    contact: e.target.value.replace(/\D/g, '').slice(0, 10),
                  }))
                }
                required
              />
            </div>
          </div>
          <button type="submit" className="btn btn--outline" disabled={savingProfile}>
            <Save size={15} />
            <span>{savingProfile ? 'Saving...' : 'Save'}</span>
          </button>
        </form>
      </section>

      <section className="content-section">
        <div className="section-head">
          <h2>Reported Items ({items.length})</h2>
        </div>

        {loading ? (
          <div className="items-grid">
            {[1, 2].map((n) => (
              <div key={n} className="skeleton-card" aria-hidden="true" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <PackageOpen size={40} strokeWidth={1.5} />
            <h3>You haven’t posted any items yet</h3>
            <p>When you report a lost or found item, it will appear here for easy updates.</p>
            <Link to="/report" className="btn btn--primary">Create your first report</Link>
          </div>
        ) : (
          <div className="items-grid">
            {items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                isOwner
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
        isOwner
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
