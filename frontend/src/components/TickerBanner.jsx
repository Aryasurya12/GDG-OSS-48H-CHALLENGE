import React from 'react';
import './TickerBanner.css';

const TickerBanner = () => {
  // The ticker content with separators
  const tickerContent = (
    <>
      <span className="ticker-live">● LIVE</span>
      <span className="ticker-text">GDG VIT Mumbai — Learn • Build • Connect • Innovate</span>
    </>
  );

  return (
    <div className="ticker-banner">
      <div className="ticker-container">
        <div className="ticker-content">
          {tickerContent}
          {/* Duplicate for seamless loop */}
          {tickerContent}
        </div>
      </div>
    </div>
  );
};

export default TickerBanner;
