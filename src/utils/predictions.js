/**
 * Predicts future tropical cyclone activity based on historical data
 * Uses historical patterns, seasonal averages, and trend analysis
 */

/**
 * Calculates seasonal averages from historical data
 * @param {Array} processedData - Processed typhoon data
 * @returns {Object} Monthly averages and statistics
 */
export function calculateSeasonalAverages(processedData) {
  const monthlyStats = {}
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

  // Initialize monthly statistics
  for (let i = 1; i <= 12; i++) {
    monthlyStats[i] = {
      month: i,
      monthName: monthNames[i - 1],
      values: [],
      average: 0,
      min: Infinity,
      max: -Infinity,
      stdDev: 0
    }
  }

  // Collect all values for each month
  processedData.forEach(row => {
    const month = parseInt(row.Month)
    const count = row.Number_of_Typhoons || 0
    monthlyStats[month].values.push(count)
    monthlyStats[month].min = Math.min(monthlyStats[month].min, count)
    monthlyStats[month].max = Math.max(monthlyStats[month].max, count)
  })

  // Calculate statistics for each month
  Object.keys(monthlyStats).forEach(month => {
    const stats = monthlyStats[month]
    const values = stats.values
    const sum = values.reduce((a, b) => a + b, 0)
    stats.average = sum / values.length

    // Calculate standard deviation
    const variance = values.reduce((sum, val) => sum + Math.pow(val - stats.average, 2), 0) / values.length
    stats.stdDev = Math.sqrt(variance)

    // Round for display
    stats.average = parseFloat(stats.average.toFixed(2))
    stats.stdDev = parseFloat(stats.stdDev.toFixed(2))
  })

  return monthlyStats
}

/**
 * Predicts monthly typhoon counts for a given year
 * Uses historical averages + trend adjustment + variability
 * @param {Object} monthlyStats - Seasonal averages from historical data
 * @param {number} targetYear - Year to predict for
 * @param {number} trendSlope - Annual trend slope from historical data
 * @param {number} baseYear - Reference year for trend calculation
 * @returns {Array} Predicted monthly counts with ranges
 */
export function predictMonthlyTyphoons(monthlyStats, targetYear, trendSlope, baseYear) {
  const predictions = []

  // Calculate years from base
  const yearsFromBase = targetYear - baseYear

  // Adjust trend factor (moderate the trend to avoid extreme predictions)
  const trendAdjustment = trendSlope * yearsFromBase * 0.3 // Scale down trend impact

  Object.keys(monthlyStats).forEach(month => {
    const stats = monthlyStats[month]
    const baseAverage = stats.average
    
    // Apply trend adjustment
    let predictedAverage = baseAverage + trendAdjustment
    predictedAverage = Math.max(0, predictedAverage) // Don't go below 0

    // Calculate prediction range
    // Range = average ± (stdDev * confidence_factor)
    const confidenceFactor = 1.2 // Wider range for uncertainty
    const lowerBound = Math.max(0, Math.floor(predictedAverage - stats.stdDev * confidenceFactor))
    const upperBound = Math.ceil(predictedAverage + stats.stdDev * confidenceFactor)

    // Ensure range is reasonable (at least 1 if average > 0.5)
    const min = predictedAverage > 0.5 ? Math.max(1, lowerBound) : lowerBound
    const max = predictedAverage > 0 ? Math.max(min + 1, upperBound) : upperBound

    predictions.push({
      month: stats.month,
      monthName: stats.monthName,
      predictedAverage: parseFloat(predictedAverage.toFixed(2)),
      range: {
        min: Math.floor(min),
        max: Math.ceil(max)
      },
      historicalAverage: stats.average,
      historicalStdDev: stats.stdDev
    })
  })

  return predictions
}

/**
 * Predicts annual total typhoon count
 * @param {Array} monthlyPredictions - Monthly predictions for the year
 * @returns {Object} Annual prediction with range
 */
export function predictAnnualTotal(monthlyPredictions) {
  const minTotal = monthlyPredictions.reduce((sum, pred) => sum + pred.range.min, 0)
  const maxTotal = monthlyPredictions.reduce((sum, pred) => sum + pred.range.max, 0)
  const avgTotal = monthlyPredictions.reduce((sum, pred) => sum + pred.predictedAverage, 0)

  return {
    total: {
      min: Math.floor(minTotal),
      max: Math.ceil(maxTotal),
      average: parseFloat(avgTotal.toFixed(1))
    },
    display: `${Math.floor(minTotal)} - ${Math.ceil(maxTotal)} TCs expected`
  }
}

/**
 * Generates predictions for multiple future years
 * @param {Array} processedData - Historical data
 * @param {Array} yearlyData - Yearly aggregated data
 * @param {number} startYear - First year to predict (e.g., 2025)
 * @param {number} numYears - Number of years to predict
 * @returns {Object} Predictions for each year
 */
export function generateYearlyPredictions(processedData, yearlyData, startYear = 2025, numYears = 3) {
  // Calculate trend from historical data
  const n = yearlyData.length
  const sumX = yearlyData.reduce((sum, y) => sum + y.Year, 0)
  const sumY = yearlyData.reduce((sum, y) => sum + y.Total_Typhoons, 0)
  const sumXY = yearlyData.reduce((sum, y) => sum + y.Year * y.Total_Typhoons, 0)
  const sumX2 = yearlyData.reduce((sum, y) => sum + y.Year * y.Year, 0)
  
  const trendSlope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX)
  const baseYear = yearlyData[yearlyData.length - 1].Year // Last year of data

  // Calculate seasonal averages
  const monthlyStats = calculateSeasonalAverages(processedData)

  const predictions = {}

  for (let i = 0; i < numYears; i++) {
    const targetYear = startYear + i
    const monthlyPredictions = predictMonthlyTyphoons(monthlyStats, targetYear, trendSlope, baseYear)
    const annualTotal = predictAnnualTotal(monthlyPredictions)

    predictions[targetYear] = {
      year: targetYear,
      monthly: monthlyPredictions,
      annualTotal,
      trendAdjustment: trendSlope * (targetYear - baseYear) * 0.3
    }
  }

  return {
    predictions,
    trendSlope: parseFloat(trendSlope.toFixed(3)),
    baseYear,
    historicalAverage: parseFloat((sumY / n).toFixed(1))
  }
}

/**
 * Gets peak typhoon season months from historical data
 * @param {Object} monthlyStats - Monthly statistics
 * @returns {Array} Top months with highest averages
 */
export function getPeakSeason(monthlyStats) {
  const sorted = Object.values(monthlyStats)
    .sort((a, b) => b.average - a.average)
    .slice(0, 3)
  
  return sorted.map(m => ({
    month: m.monthName,
    average: m.average
  }))
}

