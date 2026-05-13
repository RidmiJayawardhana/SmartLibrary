import React from 'react';

export default function PageLoader() {
  return (
    <div className="page-loader">
      <div style={{ fontSize: '3rem' }}>📚</div>
      <div className="spinner" />
      <h3>SmartLibrary</h3>
    </div>
  );
}