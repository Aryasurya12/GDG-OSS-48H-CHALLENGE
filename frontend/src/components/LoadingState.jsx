import React from 'react';
import './LoadingState.css';

const LoadingState = () => {
  return (
    <div className="loading-state" role="status" aria-live="polite" aria-label="Loading events">
      <div className="loading-orb" aria-hidden="true">
        <span />
      </div>

      <div className="loading-skeleton-grid" aria-hidden="true">
        {[0, 1, 2].map((item) => (
          <div className="loading-skeleton-card" key={item}>
            <div className="skeleton-row skeleton-row-short" />
            <div className="skeleton-row skeleton-row-title" />
            <div className="skeleton-row" />
            <div className="skeleton-row skeleton-row-wide" />
            <div className="skeleton-meta">
              <div className="skeleton-pill" />
              <div className="skeleton-pill" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LoadingState;
