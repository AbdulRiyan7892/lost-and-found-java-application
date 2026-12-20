import React, { useEffect } from 'react';
import {
  X,
  MapPin,
  Clock,
  User,
  Phone,
  MessageCircle,
  CheckCircle2,
  Trash2,
  RotateCcw,
  Tag,
  PackageSearch,
} from 'lucide-react';
import { resolveImageUrl } from '../api/client';
import {
  CATEGORY_LABELS,
  formatFullDate,
  formatPhoneDisplay,
  buildWhatsAppLink,
} from '../utils/format';

export default function ItemModal({
  item,
  onClose,
  isOwner = false,
  onToggleStatus,
  onDelete,
}) {
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  const imageSrc = resolveImageUrl(item.imageUrl);
  const isResolved = item.status === 'resolved';

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-modal-title"
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close item details"
        >
          <X size={20} />
        </button>

        <div className="modal-grid">
          <div className="modal-media">
            {imageSrc ? (
              <img src={imageSrc} alt={item.title} />
            ) : (
              <div className={`modal-placeholder item-placeholder--${item.type}`}>
                <PackageSearch size={48} strokeWidth={1.5} />
                <span>No photo attached</span>
              </div>
            )}
          </div>

          <div className="modal-content">
            <div className="modal-badges">
              <span className={`badge badge--${item.type}`}>
                {item.type === 'lost' ? 'Lost Item' : 'Found Item'}
              </span>
              <span className={`badge ${isResolved ? 'badge--resolved' : 'badge--open'}`}>
                {isResolved ? 'Returned / Resolved' : 'Active'}
              </span>
            </div>

            <h2 id="item-modal-title" className="modal-title">{item.title}</h2>
            <p className="modal-description">{item.description}</p>

            <dl className="detail-list">
              <div className="detail-row">
                <dt><MapPin size={15} /> Campus Location</dt>
                <dd>{item.location}</dd>
              </div>
              <div className="detail-row">
                <dt><Tag size={15} /> Category</dt>
                <dd>{CATEGORY_LABELS[item.category] || 'Other'}</dd>
              </div>
              <div className="detail-row">
                <dt><Clock size={15} /> Reported</dt>
                <dd>{formatFullDate(item.createdAt)}</dd>
              </div>
              <div className="detail-row">
                <dt><User size={15} /> Reporter</dt>
                <dd>{item.reporter}</dd>
              </div>
              <div className="detail-row">
                <dt><Phone size={15} /> Contact</dt>
                <dd>{formatPhoneDisplay(item.contact)}</dd>
              </div>
            </dl>

            <div className="modal-actions">
              <a href={`tel:+91${item.contact}`} className="btn btn--primary btn--full">
                <Phone size={16} />
                <span>Call {formatPhoneDisplay(item.contact)}</span>
              </a>
              <a
                href={buildWhatsAppLink(item)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--whatsapp btn--full"
              >
                <MessageCircle size={16} />
                <span>Message on WhatsApp</span>
              </a>
            </div>

            {isOwner && (
              <div className="modal-owner-bar">
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => onToggleStatus?.(item)}
                >
                  {isResolved ? <RotateCcw size={15} /> : <CheckCircle2 size={15} />}
                  <span>{isResolved ? 'Reopen Report' : 'Mark as Returned'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn--danger-outline btn--sm"
                  onClick={() => onDelete?.(item)}
                >
                  <Trash2 size={15} />
                  <span>Delete Report</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
