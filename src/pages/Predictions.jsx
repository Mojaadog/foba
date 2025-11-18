import { useEffect, useState } from 'react'
import { loadTyphoonData, processTyphoonData, aggregateByYear } from '../utils/dataLoader'
import { loadColabResults, convertColabDataToAppFormat, checkColabResultsAvailable } from '../utils/colabDataLoader'
import { generateYearlyPredictions, getPeakSeason, calculateSeasonalAverages } from '../utils/predictions'
import LoadingSpinner from '../components/LoadingSpinner'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts'

function Predictions() {
  const [data, setData] = useState(null)
  const [yearlyData, setYearlyData] = useState(null)
  const [predictions, setPredictions] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedYear, setSelectedYear] = useState(2025)
  const [monthlyStats, setMonthlyStats] = useState(null)
  const [usingColabData, setUsingColabData] = useState(false)

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        
        // Check if Colab results are available
        const colabAvailable = await checkColabResultsAvailable()
        
        if (colabAvailable) {
          try {
            // Load Colab results (includes predictions)
            const colabResults = await loadColabResults()
            const formattedData = convertColabDataToAppFormat(colabResults)
            
            setPredictions(formattedData.predictions)
            setYearlyData(formattedData.yearlyData)
            setUsingColabData(true)
            
            // Convert monthly stats from Colab data
            const stats = {}
            formattedData.monthlyData.forEach(month => {
              stats[month.Month] = {
                month: month.Month,
                monthName: month.MonthName,
                average: month.Avg_Typhoons,
                stdDev: 0 // Can be calculated if needed
              }
            })
            setMonthlyStats(stats)
            
            // Also load raw data for any additional processing
            const rawData = await loadTyphoonData()
            const processed = processTyphoonData(rawData)
            setData(processed)
            
            setLoading(false)
            return
          } catch (colabError) {
            console.warn('Colab results found but failed to load, falling back to CSV:', colabError)
            // Fall through to CSV processing
          }
        }
        
        // Fallback to CSV processing (original method)
        const rawData = await loadTyphoonData()
        const processed = processTyphoonData(rawData)
        const yearly = aggregateByYear(processed)
        setData(processed)
        setYearlyData(yearly)
        
        // Generate predictions for 2025, 2026, 2027
        const pred = generateYearlyPredictions(processed, yearly, 2025, 3)
        setPredictions(pred)
        
        // Calculate seasonal averages for display
        const stats = calculateSeasonalAverages(processed)
        setMonthlyStats(stats)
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

  if (!data || !predictions) {
    return <div className="text-center text-red-600 py-8">Error loading data</div>
  }

  const selectedPredictions = predictions.predictions[selectedYear]
  const peakSeason = monthlyStats ? getPeakSeason(monthlyStats) : []

  // Prepare data for historical average chart
  const historicalChartData = monthlyStats ? Object.values(monthlyStats)
    .sort((a, b) => a.month - b.month)
    .map(m => ({
      month: m.monthName,
      average: m.average,
      min: m.min,
      max: m.max
    })) : []

  // Prepare data for prediction chart
  const predictionChartData = selectedPredictions ? selectedPredictions.monthly.map(pred => ({
    month: pred.monthName,
    predicted: pred.predictedAverage,
    min: pred.range.min,
    max: pred.range.max,
    historical: pred.historicalAverage
  })) : []

  return (
    <div className="space-y-8 fade-in">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Tropical Cyclone Predictions
        </h1>
        <p className="text-xl text-gray-600">
          Forecasts Based on 10-Year Historical Data (2014-2024)
        </p>
        {usingColabData && (
          <div className="mt-3 inline-block bg-green-100 border-2 border-green-500 text-green-800 px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
            ✓ Using Google Colab Predictions - Same Results as Shown in Colab!
          </div>
        )}
      </div>

      {/* Prediction Summary Card */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl shadow-2xl p-8 text-white">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold mb-2">How Many Tropical Cyclones Should You Expect?</h2>
            <p className="text-lg opacity-90">Forecast for {selectedYear}</p>
          </div>
          <div className="bg-white bg-opacity-20 p-4 rounded-full">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
            </svg>
          </div>
        </div>

        {/* Year Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Select Year to Forecast:</label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="bg-white bg-opacity-20 border-2 border-white border-opacity-50 rounded-lg px-4 py-2 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-white"
          >
            {Object.keys(predictions.predictions).map(year => (
              <option key={year} value={year} className="text-gray-900">
                {year}
              </option>
            ))}
          </select>
        </div>

        {/* Monthly Predictions Table */}
        {selectedPredictions && (
          <div className="bg-white bg-opacity-10 rounded-lg p-6 mb-6">
            <h3 className="text-xl font-bold mb-4">Monthly Forecast for {selectedYear}</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {selectedPredictions.monthly.map(pred => (
                <div key={pred.month} className="bg-white bg-opacity-20 rounded-lg p-4 text-center">
                  <p className="font-bold text-lg mb-1">{pred.monthName}</p>
                  <p className="text-2xl font-bold mb-1">
                    {pred.range.min === pred.range.max 
                      ? pred.range.min 
                      : `${pred.range.min} - ${pred.range.max}`}
                  </p>
                  <p className="text-xs opacity-75">TCs expected</p>
                  <p className="text-xs opacity-60 mt-1">Avg: {pred.historicalAverage.toFixed(1)}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Annual Total */}
        {selectedPredictions && (
          <div className="bg-white bg-opacity-20 rounded-lg p-6 text-center">
            <p className="text-sm opacity-90 mb-2">Total Expected for {selectedYear}</p>
            <p className="text-4xl font-bold mb-2">
              {selectedPredictions.annualTotal.total.min} - {selectedPredictions.annualTotal.total.max}
            </p>
            <p className="text-lg opacity-75">Tropical Cyclones</p>
            <p className="text-sm opacity-60 mt-2">
              (Historical average: {predictions.historicalAverage} TCs/year)
            </p>
          </div>
        )}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Historical Average Chart */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Average Tropical Cyclone Frequency (2014-2024)
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Historical monthly averages based on 10 years of data
          </p>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={historicalChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="month"
                stroke="#666"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="#666"
                style={{ fontSize: '12px' }}
                label={{ value: 'Average TCs', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip />
              <Legend />
              <Bar 
                dataKey="average" 
                fill="#3b82f6" 
                name="Monthly Average"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="font-semibold text-gray-800 text-sm mb-1">Peak Typhoon Season:</p>
            <p className="text-gray-600 text-sm">
              {peakSeason.map((s, i) => `${s.month} (${s.average.toFixed(1)})${i < peakSeason.length - 1 ? ', ' : ''}`).join('')}
            </p>
          </div>
        </div>

        {/* Prediction vs Historical Comparison */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            {selectedYear} Forecast vs Historical Average
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Comparing predicted values with historical patterns
          </p>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={predictionChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="month"
                stroke="#666"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="#666"
                style={{ fontSize: '12px' }}
                label={{ value: 'Number of TCs', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="historical" 
                stroke="#6b7280" 
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Historical Average"
                dot={{ r: 4 }}
              />
              <Line 
                type="monotone" 
                dataKey="predicted" 
                stroke="#8b5cf6" 
                strokeWidth={3}
                name={`${selectedYear} Forecast`}
                dot={{ fill: '#8b5cf6', r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 p-3 bg-purple-50 rounded-lg">
            <p className="text-xs text-gray-600">
              <strong>Note:</strong> Predictions are based on historical patterns and trends. 
              Actual values may vary due to natural variability and climate conditions.
            </p>
          </div>
        </div>
      </div>

      {/* Prediction Methodology */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Prediction Methodology</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-bold text-lg text-gray-700 mb-2">Data Sources</h3>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>• Historical data from 2014-2024 (10 years)</li>
              <li>• Monthly typhoon counts in Philippine Area of Responsibility</li>
              <li>• Seasonal patterns and averages calculated</li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-lg text-gray-700 mb-2">Prediction Method</h3>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>• Seasonal averages from historical data</li>
              <li>• Trend analysis (annual changes)</li>
              <li>• Statistical ranges accounting for variability</li>
              <li>• Conservative adjustments to avoid extremes</li>
            </ul>
          </div>
        </div>
        <div className="mt-6 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-lg">
          <p className="text-sm text-gray-700">
            <strong>Important:</strong> These are statistical forecasts based on historical patterns. 
            Actual tropical cyclone activity can be influenced by many factors including El Niño/La Niña, 
            sea surface temperatures, and atmospheric conditions that may not be fully captured in this analysis. 
            For official forecasts, refer to PAGASA.
          </p>
        </div>
      </div>

      {/* Multi-Year Comparison */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Multi-Year Forecast Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.values(predictions.predictions).map(yearPred => (
            <div key={yearPred.year} className="border-2 border-gray-200 rounded-lg p-4">
              <h3 className="font-bold text-xl text-gray-800 mb-2">{yearPred.year}</h3>
              <p className="text-sm text-gray-600 mb-2">Annual Total:</p>
              <p className="text-2xl font-bold text-purple-600 mb-1">
                {yearPred.annualTotal.total.min} - {yearPred.annualTotal.total.max}
              </p>
              <p className="text-xs text-gray-500">Tropical Cyclones</p>
              <div className="mt-3 pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-600">
                  Peak months: {yearPred.monthly
                    .sort((a, b) => b.predictedAverage - a.predictedAverage)
                    .slice(0, 3)
                    .map(m => m.monthName)
                    .join(', ')}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Predictions

