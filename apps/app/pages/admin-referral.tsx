import React from 'react';
import Head from 'next/head';

import AdminActionsReferral from 'components/profileUi/admin-actions/AdminActionsReferral';

const AdminReferralPage: React.FC = () => {
  return (
    <div className="text-textDefault p-2 rounded-2xl">
      <Head>
        <title>Grotinz - Referral Rewards Management</title>
        <meta name="description" content="Admin dashboard for managing expired referral rewards" />
      </Head>
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AdminActionsReferral />
        </div>
      </div>
    </div>
  );
};

export default AdminReferralPage;

