
import React from 'react';

export default function AnalyticsLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="h-8 w-48 bg-gray-800 rounded"></div>
        <div className="h-10 w-32 bg-gray-800 rounded"></div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 bg-gray-800/40 rounded-xl border border-gray-800"></div>
        ))}
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-96 bg-gray-800/40 rounded-xl border border-gray-800"></div>
        <div className="h-96 bg-gray-800/40 rounded-xl border border-gray-800"></div>
      </div>
      
      {/* Detailed Table */}
      <div className="h-64 bg-gray-800/40 rounded-xl border border-gray-800"></div>
    </div>
  );
}
