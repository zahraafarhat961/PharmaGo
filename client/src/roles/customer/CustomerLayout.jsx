import React from 'react';
import { Outlet } from 'react-router-dom';
import AiChatWidget from '../../components/AiChatWidget';

const CustomerLayout = () => {
  return (
    <div className="container-fluid py-4 min-vh-100" style={{ backgroundColor: 'var(--snow)' }}>
      <div className="container">
        <Outlet />
      </div>
      <AiChatWidget />
    </div>
  );
};

export default CustomerLayout;
