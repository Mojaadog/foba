/**
 * Loads pre-processed data from Google Colab analysis results
 * This allows the web app to use statistical analysis results from Colab
 */

/**
 * Loads JSON results from ML API (standard ML integration pattern)
 * First tries API, then falls back to static file
 * @returns {Promise<Object>} Analysis results object
 */
export async function loadColabResults() {
  // Try API first (standard ML integration)
  try {
    const apiResponse = await fetch('http://localhost:5001/api/analysis-results')
    if (apiResponse.ok) {
      const apiData = await apiResponse.json()
      if (apiData.status === 'success' && apiData.data) {
        console.log('✅ Loaded from ML API (Colab integration)')
        return apiData.data
      }
    }
  } catch (apiError) {
    console.warn('API not available, trying static file:', apiError.message)
  }
  
  // Fallback to static file
  try {
    const response = await fetch('/data/analysis_results.json')
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    console.log('✅ Loaded from static file')
    return data
  } catch (error) {
    console.error('Error loading Colab results:', error)
    throw error
  }
}

/**
 * Converts Colab results to format compatible with web app components
 * @param {Object} colabData - Data from Colab JSON export
 * @returns {Object} Formatted data for web app
 */
export function convertColabDataToAppFormat(colabData) {
  // Convert yearly summary
  const yearlyData = colabData.yearly_summary.map(year => ({
    Year: year.Year,
    Total_Typhoons: year.Total_Typhoons,
    Avg_ONI: year.Avg_ONI || 0,
    Avg_SST: year.Avg_SST || 0,
    Max_Typhoons: year.Max_In_Month || 0
  }))

  // Convert monthly averages
  const monthlyData = colabData.monthly_averages.map(month => ({
    Month: month.Month,
    MonthName: month.MonthName,
    Avg_Typhoons: month.Average,
    Total_Typhoons: month.Average * 10, // Approximate total
    Count: 10, // 10 years of data
    Max_Typhoons: month.Average + (month.StdDev || 0) * 2 // Approximate max
  }))

  // Extract trend analysis
  const trendAnalysis = {
    conclusion: colabData.trend_analysis.conclusion,
    conclusionColor: getConclusionColor(colabData.trend_analysis.conclusion),
    evidence: generateEvidence(colabData.trend_analysis),
    firstHalfAvg: colabData.trend_analysis.early_period.average.toFixed(1),
    secondHalfAvg: colabData.trend_analysis.recent_period.average.toFixed(1),
    avgChange: colabData.trend_analysis.change_percent.toFixed(1),
    totalChange: ((colabData.trend_analysis.recent_period.total - colabData.trend_analysis.early_period.total) / 
                  colabData.trend_analysis.early_period.total * 100).toFixed(1),
    periodComparison: {
      early: colabData.trend_analysis.early_period,
      recent: colabData.trend_analysis.recent_period,
      change: {
        total: colabData.trend_analysis.change_percent.toFixed(1),
        average: colabData.trend_analysis.change_percent.toFixed(1),
        max: colabData.trend_analysis.recent_period.max - colabData.trend_analysis.early_period.max
      }
    }
  }

  // Extract predictions
  const predictions = {
    predictions: {},
    trendSlope: 0, // Can be calculated if needed
    baseYear: 2024,
    historicalAverage: colabData.yearly_summary.reduce((sum, y) => sum + y.Total_Typhoons, 0) / colabData.yearly_summary.length
  }

  // Convert predictions format
  Object.keys(colabData.predictions).forEach(year => {
    const pred = colabData.predictions[year]
    // Generate monthly predictions based on historical patterns
    const monthlyPredictions = colabData.monthly_averages.map(month => ({
      month: month.Month,
      monthName: month.MonthName,
      predictedAverage: (pred.total / 12) * (month.Average / (colabData.monthly_averages.reduce((sum, m) => sum + m.Average, 0) / 12)),
      range: {
        min: Math.max(0, Math.floor((pred.range[0] / 12) * (month.Average / (colabData.monthly_averages.reduce((sum, m) => sum + m.Average, 0) / 12)))),
        max: Math.ceil((pred.range[1] / 12) * (month.Average / (colabData.monthly_averages.reduce((sum, m) => sum + m.Average, 0) / 12)))
      },
      historicalAverage: month.Average,
      historicalStdDev: month.StdDev || 0
    }))

    predictions.predictions[year] = {
      year: parseInt(year),
      monthly: monthlyPredictions,
      annualTotal: {
        total: {
          min: Math.floor(pred.range[0]),
          max: Math.ceil(pred.range[1]),
          average: pred.total
        },
        display: `${Math.floor(pred.range[0])} - ${Math.ceil(pred.range[1])} TCs expected`
      }
    }
  })

  return {
    yearlyData,
    monthlyData,
    trendAnalysis,
    predictions,
    correlations: colabData.correlations || {},
    statisticalTests: colabData.statistical_tests || {}
  }
}

/**
 * Determines conclusion color based on conclusion text
 */
function getConclusionColor(conclusion) {
  if (conclusion.includes('INCREASED')) return 'red'
  if (conclusion.includes('DECREASED')) return 'green'
  return 'blue'
}

/**
 * Generates evidence array from trend analysis
 */
function generateEvidence(trendAnalysis) {
  const evidence = []
  const change = trendAnalysis.change_percent

  if (Math.abs(change) > 5) {
    if (change > 0) {
      evidence.push(`Recent period (2019-2024) has ${change.toFixed(1)}% more typhoons per month than early period (2014-2018)`)
    } else {
      evidence.push(`Recent period (2019-2024) has ${Math.abs(change).toFixed(1)}% fewer typhoons per month than early period (2014-2018)`)
    }
  } else {
    evidence.push(`Recent period shows ${change > 0 ? '+' : ''}${change.toFixed(1)}% change, indicating relatively stable activity`)
  }

  const totalChange = ((trendAnalysis.recent_period.total - trendAnalysis.early_period.total) / 
                       trendAnalysis.early_period.total * 100)
  if (Math.abs(totalChange) > 5) {
    evidence.push(`Total typhoons ${totalChange > 0 ? 'increased' : 'decreased'} by ${Math.abs(totalChange).toFixed(1)}% between periods`)
  }

  return evidence
}

/**
 * Checks if Colab results are available (from API or static file)
 * @returns {Promise<boolean>} True if results are available
 */
export async function checkColabResultsAvailable() {
  // Check API first
  try {
    const apiResponse = await fetch('http://localhost:5001/api/analysis-results')
    if (apiResponse.ok) {
      const apiData = await apiResponse.json()
      if (apiData.status === 'success' && apiData.data) {
        return true
      }
    }
  } catch (apiError) {
    // API not available, check static file
  }
  
  // Fallback to static file check
  try {
    const response = await fetch('/data/analysis_results.json', { method: 'HEAD' })
    return response.ok
  } catch (error) {
    return false
  }
}

