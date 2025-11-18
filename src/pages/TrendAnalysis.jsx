import { useEffect, useState } from 'react'
import { loadTyphoonData, processTyphoonData, aggregateByYear, aggregateByMonth, comparePeriods } from '../utils/dataLoader'
import { loadColabResults, convertColabDataToAppFormat, checkColabResultsAvailable } from '../utils/colabDataLoader'
import LoadingSpinner from '../components/LoadingSpinner'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts'

function TrendAnalysis() {
  const [data, setData] = useState(null)
  const [yearlyData, setYearlyData] = useState(null)
  const [monthlyData, setMonthlyData] = useState(null)
  const [comparison, setComparison] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedYear, setSelectedYear] = useState(null)

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        
        // Check if Colab results are available
        const colabAvailable = await checkColabResultsAvailable()
        
        if (colabAvailable) {
          try {
            const colabResults = await loadColabResults()
            const formattedData = convertColabDataToAppFormat(colabResults)
            
            setYearlyData(formattedData.yearlyData)
            setMonthlyData(formattedData.monthlyData)
            setComparison(formattedData.trendAnalysis.periodComparison)
            
            // Also load raw data for filtering
            const rawData = await loadTyphoonData()
            const processed = processTyphoonData(rawData)
            setData(processed)
            
            setLoading(false)
            return
          } catch (colabError) {
            console.warn('Colab results found but failed to load, falling back to CSV:', colabError)
          }
        }
        
        // Fallback to CSV processing
        const rawData = await loadTyphoonData()
        const processed = processTyphoonData(rawData)
        setData(processed)
        setYearlyData(aggregateByYear(processed))
        setMonthlyData(aggregateByMonth(processed))
        setComparison(comparePeriods(processed, 2014, 2018, 2019, 2024))
        setLoading(false)
      } catch (err) {
        console.error('Error loading data:', err)
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return <LoadingSpinner />
  }

  if (!data) {
    return <div className="text-center text-red-600 py-8">Error loading data</div>
  }

  // Filter data by selected year
  const filteredData = selectedYear 
    ? data.filter(row => row.Year === selectedYear)
    : null

  // Calculate trend statistics
  const calculateTrend = () => {
    if (!yearlyData || yearlyData.length < 2) return null
    const firstHalf = yearlyData.slice(0, Math.floor(yearlyData.length / 2))
    const secondHalf = yearlyData.slice(Math.floor(yearlyData.length / 2))
    
    const firstAvg = firstHalf.reduce((sum, y) => sum + y.Total_Typhoons, 0) / firstHalf.length
    const secondAvg = secondHalf.reduce((sum, y) => sum + y.Total_Typhoons, 0) / secondHalf.length
    
    return {
      firstHalf: firstAvg,
      secondHalf: secondAvg,
      change: ((secondAvg - firstAvg) / firstAvg * 100).toFixed(1)
    }
  }

  const trend = calculateTrend()

  return (
    <div className="space-y-8 fade-in">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Quantitative Assessment of Typhoon Frequency Trends
        </h1>
        <p className="text-xl text-gray-600">
          Statistical analysis of typhoon patterns (2014-2024)
        </p>
      </div>

      {/* Trend Overview */}
      {trend && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Trend Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Early Period Average</p>
              <p className="text-3xl font-bold text-blue-700">{trend.firstHalf.toFixed(2)}</p>
              <p className="text-xs text-gray-500">Typhoons per year</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Recent Period Average</p>
              <p className="text-3xl font-bold text-green-700">{trend.secondHalf.toFixed(2)}</p>
              <p className="text-xs text-gray-500">Typhoons per year</p>
            </div>
            <div className={`p-4 rounded-lg ${parseFloat(trend.change) > 0 ? 'bg-red-50' : 'bg-green-50'}`}>
              <p className="text-sm text-gray-600">Change</p>
              <p className={`text-3xl font-bold ${parseFloat(trend.change) > 0 ? 'text-red-700' : 'text-green-700'}`}>
                {trend.change > 0 ? '+' : ''}{trend.change}%
              </p>
              <p className="text-xs text-gray-500">vs early period</p>
            </div>
          </div>
        </div>
      )}

      {/* Year-over-Year Comparison */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Year-over-Year Comparison</h2>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Year to View Monthly Breakdown:
          </label>
          <select
            value={selectedYear || ''}
            onChange={(e) => setSelectedYear(e.target.value ? parseInt(e.target.value) : null)}
            className="border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-climate-blue focus:border-transparent"
          >
            <option value="">All Years (Monthly Average)</option>
            {yearlyData?.map(year => (
              <option key={year.Year} value={year.Year}>{year.Year}</option>
            ))}
          </select>
        </div>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={filteredData || monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey={filteredData ? "monthName" : "MonthName"}
              stroke="#666"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="#666"
              style={{ fontSize: '12px' }}
              label={{ value: 'Number of Typhoons', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip />
            <Legend />
            <Bar 
              dataKey={filteredData ? "Number_of_Typhoons" : "Avg_Typhoons"}
              fill="#06b6d4"
              name={filteredData ? `${selectedYear} Typhoons` : "Average Typhoons"}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Monthly Trends Over Time */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Seasonal Pattern Identification</h2>
        <p className="text-gray-600 mb-4">
          Average typhoon occurrence by month across all years
        </p>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="MonthName"
              stroke="#666"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="#666"
              style={{ fontSize: '12px' }}
              label={{ value: 'Average Typhoons', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="Avg_Typhoons" 
              stroke="#3b82f6" 
              strokeWidth={3}
              name="Average Typhoons"
              dot={{ fill: '#3b82f6', r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
        <div className="mt-4 p-4 bg-cyan-50 rounded-lg">
          <p className="font-semibold text-gray-800">Peak Typhoon Season:</p>
          <p className="text-gray-600">
            {monthlyData?.slice().sort((a, b) => b.Avg_Typhoons - a.Avg_Typhoons).slice(0, 3).map((m, i) => 
              `${m.MonthName} (${m.Avg_Typhoons.toFixed(2)})${i < 2 ? ', ' : ''}`
            ).join('')}
          </p>
        </div>
      </div>

      {/* Period Comparison */}
      {comparison && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Period Comparison</h2>
          <p className="text-gray-600 mb-4">Early Period (2014-2018) vs Recent Period (2019-2024)</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-bold text-lg text-gray-700">Early Period (2014-2018)</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Typhoons:</span>
                  <span className="font-bold">{comparison.early.total}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Monthly Average:</span>
                  <span className="font-bold">{comparison.early.average.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Maximum in Month:</span>
                  <span className="font-bold">{comparison.early.max}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Years Covered:</span>
                  <span className="font-bold">{comparison.early.years}</span>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <h3 className="font-bold text-lg text-gray-700">Recent Period (2019-2024)</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Typhoons:</span>
                  <span className="font-bold">{comparison.recent.total}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Monthly Average:</span>
                  <span className="font-bold">{comparison.recent.average.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Maximum in Month:</span>
                  <span className="font-bold">{comparison.recent.max}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Years Covered:</span>
                  <span className="font-bold">{comparison.recent.years}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-6 p-4 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg text-white">
            <h4 className="font-bold text-lg mb-2">Change Analysis</h4>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm opacity-90">Total Change</p>
                <p className="text-2xl font-bold">
                  {parseFloat(comparison.change.total) > 0 ? '+' : ''}{comparison.change.total}%
                </p>
              </div>
              <div>
                <p className="text-sm opacity-90">Average Change</p>
                <p className="text-2xl font-bold">
                  {parseFloat(comparison.change.average) > 0 ? '+' : ''}{comparison.change.average}%
                </p>
              </div>
              <div>
                <p className="text-sm opacity-90">Max Difference</p>
                <p className="text-2xl font-bold">
                  {comparison.change.max > 0 ? '+' : ''}{comparison.change.max}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TrendAnalysis

