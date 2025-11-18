import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts'

function YearlySummaryChart({ data }) {
  if (!data || data.length === 0) {
    return <div className="text-center text-gray-500 py-8">No data available</div>
  }

  // Color bars based on typhoon count
  const getColor = (value) => {
    if (value >= 25) return '#dc2626' // Red for high
    if (value >= 20) return '#f59e0b' // Orange for medium-high
    if (value >= 15) return '#eab308' // Yellow for medium
    return '#3b82f6' // Blue for low
  }

  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis 
          dataKey="Year" 
          stroke="#666"
          style={{ fontSize: '12px' }}
        />
        <YAxis 
          stroke="#666"
          style={{ fontSize: '12px' }}
          label={{ value: 'Number of Typhoons', angle: -90, position: 'insideLeft' }}
        />
        <Tooltip 
          contentStyle={{ 
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            border: '1px solid #ccc',
            borderRadius: '4px'
          }}
          formatter={(value) => [`${value} typhoons`, 'Total']}
        />
        <Legend />
        <Bar 
          dataKey="Total_Typhoons" 
          name="Total Typhoons per Year"
          radius={[4, 4, 0, 0]}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={getColor(entry.Total_Typhoons)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export default YearlySummaryChart

