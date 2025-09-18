import React from 'react';

const StatusMessage = ({ message, type }) => {
  return (
    <div className={`status-message ${type}`}>
      {type === 'loading' && <span className="loading-spinner" />}
      {message}
    </div>
  );
};

export default StatusMessage;