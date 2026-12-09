// components/PredictionChart.tsx
import React from 'react';

interface ChartData {
  date: string;
  value: number;
}

interface PredictionChartProps {
  data: ChartData[];
}

const PredictionChart: React.FC<PredictionChartProps> = ({ data }) => {
  const maxValue = Math.max(...data.map(d => d.value));
  
  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <div className="h-64 relative">
        <svg className="w-full h-full">
          <g className="text-xs text-gray-500">
            <text x="20" y="20" textAnchor="middle">100</text>
            <text x="20" y="80" textAnchor="middle">75</text>
            <text x="20" y="140" textAnchor="middle">50</text>
            <text x="20" y="200" textAnchor="middle">25</text>
          </g>
          
          <polyline
            points={data.map((point, index) => {
              const x = 40 + (index * (100 / (data.length - 1))) * 8;
              const y = 220 - (point.value / maxValue) * 180;
              return `${x},${y}`;
            }).join(' ')}
            fill="none"
            stroke="#60A5FA"
            strokeWidth="2"
            className="drop-shadow-sm"
          />
          
          {data.map((point, index) => {
            const x = 40 + (index * (100 / (data.length - 1))) * 8;
            const y = 220 - (point.value / maxValue) * 180;
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r="3"
                fill="#3B82F6"
                className="hover:r-4 transition-all"
              />
            );
          })}
        </svg>
        
        <div className="absolute bottom-0 left-10 right-4 flex justify-between text-xs text-gray-500">
          {data.map((point, index) => (
            <span key={index}>{point.date}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PredictionChart;
