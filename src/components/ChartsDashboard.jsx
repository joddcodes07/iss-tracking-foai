import React from 'react';
import { useIssStore } from '../store/useStore';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer
} from 'recharts';

export default function ChartsDashboard() {
  const { speedHistory } = useIssStore();

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
      <h3 className="text-lg font-bold mb-4">ISS Speed Over Time</h3>
      <div className="h-64">
        {speedHistory.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={speedHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 12 }} 
                stroke="#6b7280"
              />
              <YAxis 
                domain={['auto', 'auto']} 
                tick={{ fontSize: 12 }}
                stroke="#6b7280"
                label={{ value: 'km/h', angle: -90, position: 'insideLeft', fill: '#6b7280' }}
              />
              <RechartsTooltip 
                contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff', borderRadius: '8px' }}
                itemStyle={{ color: '#fff' }}
              />
              <Line 
                type="monotone" 
                dataKey="speed" 
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={{ r: 4, fill: '#3b82f6' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500">
            Not enough data points yet. Waiting for ISS updates...
          </div>
        )}
      </div>
    </div>
  );
}
