'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Business } from '@/services/businessService';

interface BusinessChartProps {
  businesses: Business[];
}

const COLORS = [
  '#8B0000', // Dark Red
  '#CD853F', // Peru (dull orange)
  '#DAA520', // Goldenrod (dull yellow)
  '#228B22', // Forest Green
  '#4169E1', // Royal Blue
  '#483D8B', // Dark Slate Blue
  '#8A2BE2', // Blue Violet
  '#C71585', // Medium Violet Red
  '#20B2AA', // Light Sea Green
  '#B8860B', // Dark Goldenrod
];

export default function BusinessChart({ businesses }: BusinessChartProps) {
  const categoryCounts = businesses.reduce((acc, business) => {
    // Group similar categories for better visualization
    let category = business.category;

    // Group common categories
    if (['restaurant', 'fast_food', 'cafe', 'food_court'].includes(category)) {
      category = 'Food & Dining';
    } else if (['bar', 'pub', 'biergarten', 'nightclub'].includes(category)) {
      category = 'Bars & Nightlife';
    } else if (['mall', 'department_store', 'supermarket'].includes(category)) {
      category = 'Shopping';
    } else if (['bank', 'atm', 'bureau_de_change'].includes(category)) {
      category = 'Finance';
    } else if (['hospital', 'clinic', 'pharmacy', 'dentist'].includes(category)) {
      category = 'Healthcare';
    } else if (['school', 'university', 'college'].includes(category)) {
      category = 'Education';
    } else if (['hotel', 'motel', 'guest_house'].includes(category)) {
      category = 'Hotels';
    } else if (['cinema', 'theatre'].includes(category)) {
      category = 'Entertainment';
    }

    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const data = Object.entries(categoryCounts)
    .sort(([,a], [,b]) => b - a) // Sort by count descending
    .map(([category, count]) => ({
      name: category,
      value: count,
    }));

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}