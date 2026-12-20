import React from 'react';
import {
  MapPin,
  Clock,
  Phone,
  MessageCircle,
  PackageSearch,
  Laptop,
  Watch,
  CreditCard,
  KeyRound,
  Briefcase,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { resolveImageUrl } from '../api/client';
import {
  CATEGORY_LABELS,
  formatRelativeTime,
  buildWhatsAppLink,
} from '../utils/format';

const CATEGORY_ICONS = {
  electronics: Laptop,
  accessories: Watch,
  documents: CreditCard,
  keys: KeyRound,
  bags: Briefcase,
  other: PackageSearch,
};

export default function ItemCard({
  item,
  onSelect,
  isOwner = false,
  onToggleStatus,
  onDelete,
}) {
  const imageSrc = resolveImageUrl(item.imageUrl);
  const CategoryIcon = CATEGORY_ICONS[item.category] || PackageSearch;
  const isResolved = item.status === 'resolved';

  return (
    <article
      className={`item-card${isResolved ? ' item-card--resolved' : ''}`}
      onClick={() => onSelect?.(item)}
      tabIndex={0}
      role="button"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect?.(item);
        }
      }}
      aria-label={`View details for ${item.title}`}
    >
      <div className="item-media">
        {imageSrc ? (
          <img src={imageSrc} alt={item.title} loading="lazy" />
        ) : (
          <div className={`item-placeholder item-placeholder--${item.type}`}>
            <CategoryIcon size={36} strokeWidth={1.6} />
            <span>{CATEGORY_LABELS[item.category] || 'Item'}</span>
          </div>
        )}

        <div className="item-badges">
          <span className={`badge badge--${item.type}`}>
            {item.type === 'lost' ? 'Lost' : 'Found'}
          </span>
          {isResolved && (
            <span className="badge badge--resolved">
              <CheckCircle2 size={12} />
              Returned
            </span>
          )}
        </div>
      </div>

      <div className="item-body">
        <div className="item-meta-top">
          <span className="item-category">{CATEGORY_LABELS[item.category] || 'Other'}</span>
          <span className="item-time">
            <Clock size={13} />
            {formatRelativeTime(item.createdAt)}
          </span>
        </div>

        <h3 className="item-title">{item.title}</h3>
        <p className="item-description">{item.description}</p>

        <div className="item-location">
          <MapPin size={14} />
          <span>{item.location}</span>
        </div>

        <div className="item-footer" onClick={(e) => e.stopPropagation()}>
          <div className="item-reporter">
            <span className="reporter-label">Reported by</span>
            <span className="reporter-name">{item.reporter}</span>
          </div>

          <div className="item-actions">
            {isOwner ? (
              <>
                <button
                  type="button"
                  className="mini-btn mini-btn--status"
                  onClick={() => onToggleStatus?.(item)}
                  title={isResolved ? 'Mark as Open' : 'Mark as Returned'}
                >
                  <CheckCircle2 size={14} />
                  <span>{isResolved ? 'Reopen' : 'Resolved'}</span>
                </button>
                <button
                  type="button"
                  className="mini-btn mini-btn--danger"
                  onClick={() => onDelete?.(item)}
                  aria-label={`Delete ${item.title}`}
                  title="Delete report"
                >
                  <Trash2 size={14} />
                </button>
              </>
            ) : (
              <>
                <a
                  href={`tel:+91${item.contact}`}
                  className="mini-btn mini-btn--call"
                  aria-label={`Call ${item.reporter}`}
                  title={`Call +91 ${item.contact}`}
                >
                  <Phone size={14} />
                  <span>Call</span>
                </a>
                <a
                  href={buildWhatsAppLink(item)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mini-btn mini-btn--whatsapp"
                  aria-label={`Message ${item.reporter} on WhatsApp`}
                  title="Message on WhatsApp"
                >
                  <MessageCircle size={14} />
                  <span>WhatsApp</span>
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
