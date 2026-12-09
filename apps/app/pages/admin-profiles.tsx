import React from 'react';
import Head from 'next/head';

import AdminActionsProfile from 'components/profileUi/admin-actions';

const AdminProfilesPage: React.FC = () => {
  return (
    <div className="text-textDefault p-2 rounded-2xl">
      <Head>
        <title>Grotinz - Profile Management</title>
        <meta name="description" content="Admin dashboard for managing profile submissions" />
      </Head>
      
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AdminActionsProfile />
        </div>
      </div>
    </div>
  );
};

export default AdminProfilesPage;
