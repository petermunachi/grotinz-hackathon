// components/BettingPanel.tsx
import React, { useState } from 'react';

const BettingPanel: React.FC = () => {
  const [amount, setAmount] = useState('5000');
  const [selectedCurrency, setSelectedCurrency] = useState('USDC');

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
      <h3 className="text-lg font-medium text-gray-900 mb-6">Amount</h3>
      
      <div className="space-y-4">
        <div className="relative">
          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-3 text-2xl font-bold text-gray-900 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <div className="absolute right-3 top-3">
            <select 
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              className="bg-transparent text-sm font-medium text-gray-600 focus:outline-none"
            >
              <option value="USDC">USDC</option>
              <option value="MAX">MAX</option>
            </select>
          </div>
        </div>
        
        <p className="text-xs text-gray-500">Balance: 5000.00</p>
        
        <div className="flex justify-between text-xs text-gray-500 border-t pt-3">
          <span>10</span>
          <span>50</span>
          <span>100</span>
          <span>500</span>
          <span>2000</span>
        </div>
        
        <button className="w-full bg-black text-white py-4 rounded-lg font-medium hover:bg-gray-800 transition-colors">
          Place Bet
        </button>
        
        <div className="flex justify-between text-xs text-gray-500 mt-4">
          <span>Current order</span>
          <span>Against</span>
          <span>Place Bet</span>
          <span>Confidence</span>
        </div>
        
        <button className="text-sm text-blue-600 hover:text-blue-700">
          View Transactions
        </button>
        
        <div className="flex space-x-2 mt-4">
          <button className="flex-1 bg-blue-100 text-blue-700 py-2 px-3 rounded text-sm font-medium hover:bg-blue-200 transition-colors">
            Share
          </button>
          <button className="flex-1 bg-gray-100 text-gray-700 py-2 px-3 rounded text-sm font-medium hover:bg-gray-200 transition-colors">
            Set reminder for result date
          </button>
        </div>
      </div>
    </div>
  );
};

export default BettingPanel;
