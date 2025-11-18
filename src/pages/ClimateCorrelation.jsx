import { useEffect, useState } from 'react'
import { loadTyphoonData, processTyphoonData, comparePeriods } from '../utils/dataLoader'
import { loadColabResults, convertColabDataToAppFormat, checkColabResultsAvailable } from '../utils/colabDataLoader'
import LoadingSpinner from '../components/LoadingSpinner'
import { LineChart, Line, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

function ClimateCorrelation() {
  const [data, setData] = useState(null)
  const [comparison, setComparison] = useState(null)
  const [loading, setLoading] = useState(true)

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
            
            setComparison(formattedData.trendAnalysis.periodComparison)
            
            // Also load raw data for climate variable calculations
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

  // Aggregate by year for climate variables
  const yearlyClimate = {}
  data.forEach(row => {
    if (!yearlyClimate[row.Year]) {
      yearlyClimate[row.Year] = {
        Year: row.Year,
        Typhoons: 0,
        ONI: [],
        SST: [],
        WindShear: [],
        Humidity: [],
        Pressure: [],
        count: 0
      }
    }
    yearlyClimate[row.Year].Typhoons += row.Number_of_Typhoons || 0
    yearlyClimate[row.Year].ONI.push(row.ONI || 0)
    yearlyClimate[row.Year].SST.push(row['Nino3.4_SST_anomaly'] || 0)
    yearlyClimate[row.Year].WindShear.push(row.Vertical_Wind_Shear || 0)
    yearlyClimate[row.Year].Humidity.push(row.Midlevel_Humidity || 0)
    yearlyClimate[row.Year].Pressure.push(row.SeaLevelPressure || 0)
    yearlyClimate[row.Year].count += 1
  })

  const climateData = Object.values(yearlyClimate).map(year => ({
    Year: year.Year,
    Typhoons: year.Typhoons,
    Avg_ONI: year.ONI.reduce((a, b) => a + b, 0) / year.ONI.length,
    Avg_SST: year.SST.reduce((a, b) => a + b, 0) / year.SST.length,
    Avg_WindShear: year.WindShear.reduce((a, b) => a + b, 0) / year.WindShear.length,
    Avg_Humidity: year.Humidity.reduce((a, b) => a + b, 0) / year.Humidity.length,
    Avg_Pressure: year.Pressure.reduce((a, b) => a + b, 0) / year.Pressure.length
  }))

  // Calculate correlation (simple linear correlation)
  const calculateCorrelation = (x, y) => {
    const n = x.length
    const sumX = x.reduce((a, b) => a + b, 0)
    const sumY = y.reduce((a, b) => a + b, 0)
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0)
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0)
    const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0)
    
    const numerator = n * sumXY - sumX * sumY
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY))
    
    return denominator !== 0 ? (numerator / denominator).toFixed(3) : 'N/A'
  }

  const typhoonCounts = climateData.map(d => d.Typhoons)
  const oniValues = climateData.map(d => d.Avg_ONI)
  const sstValues = climateData.map(d => d.Avg_SST)
  const windShearValues = climateData.map(d => d.Avg_WindShear)
  const humidityValues = climateData.map(d => d.Avg_Humidity)

  const correlationONI = calculateCorrelation(typhoonCounts, oniValues)
  const correlationSST = calculateCorrelation(typhoonCounts, sstValues)
  const correlationWindShear = calculateCorrelation(typhoonCounts, windShearValues)
  const correlationHumidity = calculateCorrelation(typhoonCounts, humidityValues)

  return (
    <div className="space-y-8 fade-in">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Climate Change Correlation Analysis
        </h1>
        <p className="text-xl text-gray-600">
          Exploring relationships between climate variables and typhoon activity
        </p>
      </div>

      {/* Period Comparison Summary */}
      {comparison && (
        <div className="bg-gradient-to-r from-red-500 to-orange-500 rounded-lg shadow-lg p-6 text-white">
          <h2 className="text-2xl font-bold mb-4">Period Comparison: Evidence of Change</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-lg mb-2">Early Period (2014-2018)</h3>
              <ul className="space-y-1 text-sm">
                <li>• Total: {comparison.early.total} typhoons</li>
                <li>• Monthly Avg: {comparison.early.average.toFixed(2)}</li>
                <li>• Max in Month: {comparison.early.max}</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Recent Period (2019-2024)</h3>
              <ul className="space-y-1 text-sm">
                <li>• Total: {comparison.recent.total} typhoons</li>
                <li>• Monthly Avg: {comparison.recent.average.toFixed(2)}</li>
                <li>• Max in Month: {comparison.recent.max}</li>
              </ul>
            </div>
          </div>
          <div className="mt-4 p-4 bg-white bg-opacity-20 rounded-lg">
            <p className="font-bold text-lg">
              {parseFloat(comparison.change.average) > 0 
                ? `Average typhoon frequency increased by ${comparison.change.average}%`
                : `Average typhoon frequency decreased by ${Math.abs(comparison.change.average)}%`}
            </p>
            <p className="text-sm mt-1 opacity-90">
              This suggests {parseFloat(comparison.change.average) > 0 ? 'increasing' : 'decreasing'} typhoon activity over time
            </p>
          </div>
        </div>
      )}

      {/* Climate Variables vs Typhoons */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Climate Variables Correlation</h2>
        <p className="text-gray-600 mb-4">
          Correlation coefficients between annual typhoon counts and climate indicators
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg text-center">
            <p className="text-sm text-gray-600">ONI Correlation</p>
            <p className="text-2xl font-bold text-blue-700">{correlationONI}</p>
          </div>
          <div className="bg-cyan-50 p-4 rounded-lg text-center">
            <p className="text-sm text-gray-600">SST Anomaly</p>
            <p className="text-2xl font-bold text-cyan-700">{correlationSST}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg text-center">
            <p className="text-sm text-gray-600">Wind Shear</p>
            <p className="text-2xl font-bold text-purple-700">{correlationWindShear}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <p className="text-sm text-gray-600">Humidity</p>
            <p className="text-2xl font-bold text-green-700">{correlationHumidity}</p>
          </div>
        </div>
        <p className="text-xs text-gray-500">
          * Correlation ranges from -1 (strong negative) to +1 (strong positive). Values closer to ±1 indicate stronger relationships.
        </p>
      </div>

      {/* Typhoons vs ONI */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Typhoons vs Oceanic Nino Index (ONI)</h2>
        <p className="text-gray-600 mb-4">
          ONI measures El Niño/Southern Oscillation (ENSO) conditions. Positive values indicate El Niño, negative indicate La Niña.
        </p>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={climateData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="Year"
              stroke="#666"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              yAxisId="left"
              stroke="#666"
              style={{ fontSize: '12px' }}
              label={{ value: 'Typhoons', angle: -90, position: 'insideLeft' }}
            />
            <YAxis 
              yAxisId="right" 
              orientation="right"
              stroke="#666"
              style={{ fontSize: '12px' }}
              label={{ value: 'ONI', angle: 90, position: 'insideRight' }}
            />
            <Tooltip />
            <Legend />
            <Line 
              yAxisId="left"
              type="monotone" 
              dataKey="Typhoons" 
              stroke="#3b82f6" 
              strokeWidth={3}
              name="Annual Typhoons"
              dot={{ fill: '#3b82f6', r: 5 }}
            />
            <Line 
              yAxisId="right"
              type="monotone" 
              dataKey="Avg_ONI" 
              stroke="#f59e0b" 
              strokeWidth={3}
              name="Average ONI"
              dot={{ fill: '#f59e0b', r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Typhoons vs SST Anomaly */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Typhoons vs Sea Surface Temperature (SST) Anomaly</h2>
        <p className="text-gray-600 mb-4">
          Nino 3.4 SST Anomaly indicates ocean temperature variations that influence typhoon formation.
        </p>
        <ResponsiveContainer width="100%" height={400}>
          <ScatterChart data={climateData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              type="number"
              dataKey="Avg_SST"
              name="SST Anomaly"
              unit="°C"
              stroke="#666"
              style={{ fontSize: '12px' }}
              label={{ value: 'SST Anomaly (°C)', position: 'insideBottom', offset: -5 }}
            />
            <YAxis 
              type="number"
              dataKey="Typhoons"
              name="Typhoons"
              stroke="#666"
              style={{ fontSize: '12px' }}
              label={{ value: 'Annual Typhoons', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
            <Legend />
            <Scatter 
              name="Year" 
              data={climateData} 
              fill="#06b6d4"
            >
              {climateData.map((entry, index) => (
                <text 
                  key={index}
                  x={entry.Avg_SST} 
                  y={entry.Typhoons} 
                  textAnchor="middle" 
                  fontSize="10"
                  fill="#666"
                >
                  {entry.Year}
                </text>
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Statistical Significance Note */}
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-lg">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">
              Statistical Significance Note
            </h3>
            <div className="mt-2 text-sm text-yellow-700">
              <p>
                While these correlations provide insights, more rigorous statistical testing (e.g., t-tests, 
                Mann-Kendall trend tests) would be needed to establish statistical significance. 
                Climate systems are complex with multiple interacting factors.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ClimateCorrelation

