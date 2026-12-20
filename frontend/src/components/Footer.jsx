import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="brand-icon brand-icon--sm" aria-hidden="true">
            <Compass size={16} />
          </span>
          <div>
            <strong>Malnad College of Engineering, Hassan</strong>
            <p>Campus Lost &amp; Found Portal — Powered by Spring Boot &amp; React</p>
          </div>
        </div>
        <div className="footer-links">
          <Link to="/lost">Lost Items</Link>
          <Link to="/found">Found Items</Link>
          <Link to="/report">Report Item</Link>
        </div>
      </div>
    </footer>
  );
}
