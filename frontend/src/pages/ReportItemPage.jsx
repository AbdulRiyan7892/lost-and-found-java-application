import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Upload, X, AlertCircle, PackageOpen, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES } from '../utils/format';

const SUGGESTED_LOCATIONS = [
  'Main Block Parking',
  'Central Library',
  'Auditorium',
  'College Canteen',
  'CS Department',
  'Seminar Hall',
  'Basketball Court',
  'Hostel Block',
];

export default function ReportItemPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);

  const initialType = location.state?.type === 'found' ? 'found' : 'lost';

  const [form, setForm] = useState({
    type: initialType,
    category: 'electronics',
    title: '',
    description: '',
    location: '',
    contact: user?.contact || '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.contact && !form.contact) {
      setForm((prev) => ({ ...prev, contact: user.contact }));
    }
  }, [user, form.contact]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileSelect = (file) => {
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload a JPG, PNG, or WEBP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError('');
  };

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^\d{10}$/.test(form.contact.trim())) {
      setError('Please enter a valid 10-digit contact number.');
      return;
    }

    const fd = new FormData();
    fd.append('title', form.title.trim());
    fd.append('description', form.description.trim());
    fd.append('type', form.type);
    fd.append('category', form.category);
    fd.append('location', form.location.trim());
    fd.append('contact', form.contact.trim());
    if (imageFile) {
      fd.append('image', imageFile);
    }

    setSubmitting(true);
    try {
      await api.createItem(fd);
      showToast(
        `${form.type === 'lost' ? 'Lost' : 'Found'} item reported successfully!`,
        'success'
      );
      navigate(`/${form.type}`);
    } catch (err) {
      setError(err.message || 'Could not submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell page-shell--narrow">
      <button
        type="button"
        className="back-link"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={16} />
        <span>Back</span>
      </button>

      <div className="form-card">
        <div className="form-card-head">
          <h1>Report an Item</h1>
          <p>Provide clear details and a photo if available so fellow students can identify it faster.</p>
        </div>

        {error && (
          <div className="form-alert" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="report-form">
          <div className="field">
            <label>What are you reporting?</label>
            <div className="segmented-toggle" role="radiogroup" aria-label="Report type">
              <button
                type="button"
                role="radio"
                aria-checked={form.type === 'lost'}
                className={`segment-btn${form.type === 'lost' ? ' segment-btn--lost' : ''}`}
                onClick={() => setForm((prev) => ({ ...prev, type: 'lost' }))}
                id="type-lost-btn"
              >
                <AlertCircle size={17} />
                <span>I Lost Something</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={form.type === 'found'}
                className={`segment-btn${form.type === 'found' ? ' segment-btn--found' : ''}`}
                onClick={() => setForm((prev) => ({ ...prev, type: 'found' }))}
                id="type-found-btn"
              >
                <PackageOpen size={17} />
                <span>I Found Something</span>
              </button>
            </div>
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="report-title">Item Title</label>
              <input
                id="report-title"
                name="title"
                type="text"
                placeholder="e.g. Black Casio Calculator"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                maxLength={120}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="report-category">Category</label>
              <select
                id="report-category"
                name="category"
                value={form.category}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              >
                {CATEGORIES.filter((c) => c.value !== 'all').map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="report-description">Description</label>
            <textarea
              id="report-description"
              name="description"
              rows={4}
              placeholder="Include color, brand, distinguishing marks, stickers, or time noticed..."
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              maxLength={1500}
              required
            />
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="report-location">Campus Location</label>
              <input
                id="report-location"
                name="location"
                type="text"
                list="campus-locations"
                placeholder="e.g. Central Library, 2nd Floor"
                value={form.location}
                onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
                maxLength={160}
                required
              />
              <datalist id="campus-locations">
                {SUGGESTED_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>

            <div className="field">
              <label htmlFor="report-contact">Contact Number</label>
              <div className="phone-input">
                <span className="phone-prefix">+91</span>
                <input
                  id="report-contact"
                  name="contact"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="9845012345"
                  value={form.contact}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      contact: e.target.value.replace(/\D/g, '').slice(0, 10),
                    }))
                  }
                  required
                />
              </div>
            </div>
          </div>

          <div className="field">
            <label>Photo <span className="label-optional">(Optional, JPG/PNG/WEBP up to 5 MB)</span></label>
            {previewUrl ? (
              <div className="upload-preview">
                <img src={previewUrl} alt="Selected item preview" />
                <div className="upload-preview-meta">
                  <span className="upload-file-name">
                    <CheckCircle2 size={15} />
                    {imageFile?.name}
                  </span>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={clearImage}
                  >
                    <X size={15} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`dropzone${dragging ? ' dropzone--dragging' : ''}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  handleFileSelect(e.dataTransfer.files?.[0]);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
              >
                <Upload size={26} strokeWidth={1.7} />
                <p><strong>Click to upload</strong> or drag and drop a photo here</p>
                <span>Clear photos double the chance of a quick match</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                  hidden
                />
              </div>
            )}
          </div>

          <div className="form-submit-row">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary btn--lg"
              disabled={submitting}
              id="report-submit-btn"
            >
              {submitting ? 'Submitting...' : `Post ${form.type === 'lost' ? 'Lost' : 'Found'} Report`}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
