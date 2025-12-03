import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { PricePoint } from '../types';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

interface StockChartProps {
  data: PricePoint[];
}

const StockChart: React.FC<StockChartProps> = ({ data }) => {
  // Find the split point between history and forecast to add a reference line
  const lastHistoryItem = data.findLast((item) => item.type === 'history');
  
  // Custom tooltip to handle formatting
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      const isForecast = dataPoint.type === 'forecast';
      
      return (
        <div className="bg-gray-800 border border-gray-700 p-3 rounded shadow-xl text-sm">
          <p className="text-gray-400 mb-1">
            {format(parseISO(label), 'd MMM yyyy', { locale: id })}
          </p>
          <p className={`font-bold text-lg ${isForecast ? 'text-emerald-400' : 'text-blue-400'}`}>
            Rp {new Intl.NumberFormat('id-ID').format(dataPoint.price)}
          </p>
          {isForecast && (
            <div className="mt-1 text-xs text-gray-500">
              <p>Range: {dataPoint.lowerBound} - {dataPoint.upperBound}</p>
              <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-900 text-emerald-300 mt-1">
                Prediksi
              </span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-[350px] bg-gray-900 rounded-lg p-4 border border-gray-800">
      <h3 className="text-gray-400 text-sm font-medium mb-4">Grafik Pergerakan Harga & Prediksi</h3>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 30, left: 10, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorHistory" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
          <XAxis 
            dataKey="date" 
            tickFormatter={(str) => format(parseISO(str), 'dd/MM')}
            stroke="#9ca3af"
            tick={{fontSize: 12}}
            minTickGap={30}
          />
          <YAxis 
            domain={['auto', 'auto']}
            stroke="#9ca3af"
            tick={{fontSize: 12}}
            tickFormatter={(val) => `${(val/1000).toFixed(1)}k`}
          />
          <Tooltip content={<CustomTooltip />} />
          
          {/* History Area */}
          <Area
            type="monotone"
            dataKey="price"
            stroke="#3b82f6"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorHistory)"
            connectNulls={true}
          />

          {/* Forecast Reference Line */}
          {lastHistoryItem && (
            <ReferenceLine x={lastHistoryItem.date} stroke="#6b7280" strokeDasharray="3 3" label={{ value: "Hari Ini", fill: "#9ca3af", fontSize: 10, position: 'top' }} />
          )}

          {/* We use a trick for different coloring by using the same dataKey but styling via dot props or separate lines if we split data, 
              but simpler here: just render the whole thing. To distinguishing colors perfectly in Recharts AreaChart requires split data. 
              Let's accept a single blue line for simplicity or assume the 'type' field allows custom dot rendering.
              Better visualization: Since Recharts Area doesn't support changing stroke color mid-line easily without splitting data,
              we will just use one main line, but I'll add a second Area just for forecast segments if the data was split. 
              However, for robustness, a single continuous line often looks cleaner in simple dashboards. 
              Let's try to overlay the forecast part if possible.
          */}
          
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StockChart;