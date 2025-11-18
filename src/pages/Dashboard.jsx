import { useEffect, useState } from 'react'
import { loadTyphoonData, processTyphoonData, aggregateByYear, aggregateByMonth, calculateOverallTrend } from '../utils/dataLoader'
import { loadColabResults, convertColabDataToAppFormat, checkColabResultsAvailable } from '../utils/colabDataLoader'
import FrequencyTrendChart from '../components/charts/FrequencyTrendChart'
import MonthlyPatternChart from '../components/charts/MonthlyPatternChart'
import YearlySummaryChart from '../components/charts/YearlySummaryChart'
import StatsCards from '../components/StatsCards'
import LoadingSpinner from '../components/LoadingSpinner'
import TrendConclusion from '../components/TrendConclusion'

function Dashboard() {
  const [data, setData] = useState(null)
  const [yearlyData, setYearlyData] = useState(null)
  const [monthlyData, setMonthlyData] = useState(null)
  const [trendAnalysis, setTrendAnalysis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [usingColabData, setUsingColabData] = useState(false)
  const [mlApiStatus, setMlApiStatus] = useState(null)

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        
        // Check if Colab results are available
        const colabAvailable = await checkColabResultsAvailable()
        
        if (colabAvailable) {
          try {
            // Try to load Colab results first
            const colabResults = await loadColabResults()
            const formattedData = convertColabDataToAppFormat(colabResults)
            
            setYearlyData(formattedData.yearlyData)
            setMonthlyData(formattedData.monthlyData)
            setTrendAnalysis(formattedData.trendAnalysis)
            setUsingColabData(true)
            
            // Also load raw data for statistics calculations
            const rawData = await loadTyphoonData()
            const processed = processTyphoonData(rawData)
            setData(processed)
            
            setLoading(false)
            return
          } catch (colabError) {
            console.warn('Colab results found but failed to load, falling back to CSV:', colabError)
            // Fall through to CSV loading
          }
        }
        
        // Fallback to CSV processing (original method)
        const rawData = await loadTyphoonData()
        const processed = processTyphoonData(rawData)
        const yearly = aggregateByYear(processed)
        const monthly = aggregateByMonth(processed)
        setData(processed)
        setYearlyData(yearly)
        setMonthlyData(monthly)
        setTrendAnalysis(calculateOverallTrend(processed, yearly))
        setUsingColabData(false)
        setLoading(false)
      } catch (err) {
        setError(err.message)
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return <LoadingSpinner />
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        <p>Error loading data: {error}</p>
      </div>
    )
  }

  // Calculate overall statistics
  const totalTyphoons = data.reduce((sum, row) => sum + (row.Number_of_Typhoons || 0), 0)
  const avgPerMonth = (totalTyphoons / data.length).toFixed(2)
  const maxInMonth = Math.max(...data.map(row => row.Number_of_Typhoons || 0))
  const peakMonth = monthlyData.reduce((max, month) => 
    month.Avg_Typhoons > max.Avg_Typhoons ? month : max
  )

  return (
    <div className="space-y-8 fade-in">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Climate Change and Worsening Typhoons in the Philippines
        </h1>
        <p className="text-xl text-gray-600">
          A 10-Year Analysis (2014-2024)
        </p>
        <p className="text-gray-500 mt-2">
          Exploring typhoon frequency trends and climate change impacts
        </p>
        {usingColabData && (
          <div className="mt-3 inline-block bg-green-100 border-2 border-green-500 text-green-800 px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
            ✓ Using Google Colab Analysis Results - Same Data as Shown in Colab!
          </div>
        )}
      </div>

      {/* Research Conclusion - ANSWER TO MAIN QUESTION */}
      {trendAnalysis && (
        <div>
          {usingColabData && (
            <div className="mb-4 bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>📊 Data Verification:</strong> This conclusion matches the analysis shown in Google Colab. 
                Same statistical tests, same calculations, same results.
              </p>
            </div>
          )}
          <TrendConclusion trendAnalysis={trendAnalysis} />
        </div>
      )}

      {/* Statistics Cards */}
      <StatsCards 
        totalTyphoons={totalTyphoons}
        avgPerMonth={avgPerMonth}
        maxInMonth={maxInMonth}
        peakMonth={peakMonth}
      />

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-lg p-6 card-hover">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800">
              Typhoon Frequency Trend
            </h2>
            {usingColabData && (
              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                From Colab
              </span>
            )}
          </div>
          <FrequencyTrendChart data={yearlyData} />
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 card-hover">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800">
              Monthly Pattern Analysis
            </h2>
            {usingColabData && (
              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                From Colab
              </span>
            )}
          </div>
          <MonthlyPatternChart data={monthlyData} />
        </div>
      </div>

      {/* Yearly Summary */}
      <div className="bg-white rounded-lg shadow-lg p-6 card-hover">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800">
            Year-by-Year Summary
          </h2>
          {usingColabData && (
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
              From Colab
            </span>
          )}
        </div>
        <YearlySummaryChart data={yearlyData} />
      </div>

      {/* Key Insights */}
      <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg shadow-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-4">Key Insights</h2>
        <ul className="space-y-2 text-lg">
          <li>• Total typhoons recorded: <strong>{totalTyphoons}</strong> over {data.length} months</li>
          <li>• Average per month: <strong>{avgPerMonth}</strong> typhoons</li>
          <li>• Peak typhoon month: <strong>{peakMonth.MonthName}</strong> with an average of {peakMonth.Avg_Typhoons.toFixed(2)} typhoons</li>
          <li>• Maximum in a single month: <strong>{maxInMonth}</strong> typhoons</li>
        </ul>
      </div>
    </div>
  )
}

export default Dashboard

