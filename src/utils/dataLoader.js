import Papa from 'papaparse'

/**
 * Loads and parses the typhoon dataset CSV file
 * @returns {Promise<Array>} Array of parsed data objects
 */
export async function loadTyphoonData() {
  try {
    const response = await fetch('/data/philippines_typhoon_monthly_2014_2024.csv')
    const csvText = await response.text()
    
    return new Promise((resolve, reject) => {
      Papa.parse(csvText, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
          resolve(results.data)
        },
        error: (error) => {
          reject(error)
        }
      })
    })
  } catch (error) {
    console.error('Error loading typhoon data:', error)
    throw error
  }
}

/**
 * Processes raw data for analysis
 * @param {Array} rawData - Raw data from CSV
 * @returns {Array} Processed data with formatted dates and categories
 */
export function processTyphoonData(rawData) {
  return rawData.map(row => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const monthName = monthNames[parseInt(row.Month) - 1]
    
    return {
      ...row,
      date: `${row.Year}-${String(row.Month).padStart(2, '0')}-01`,
      monthName: monthName,
      yearMonth: `${row.Year}-${String(row.Month).padStart(2, '0')}`,
      season: getSeason(row.Month),
      period: row.Year >= 2019 ? 'Recent (2019-2024)' : 'Early (2014-2018)'
    }
  }).filter(row => row.Year && row.Month) // Filter out invalid rows
}

/**
 * Gets season based on month
 * @param {number} month - Month number (1-12)
 * @returns {string} Season name
 */
function getSeason(month) {
  if (month >= 3 && month <= 5) return 'Dry Season'
  if (month >= 6 && month <= 8) return 'Wet Season (Start)'
  if (month >= 9 && month <= 11) return 'Peak Typhoon Season'
  return 'Cool Dry Season'
}

/**
 * Aggregates data by year
 * @param {Array} processedData - Processed typhoon data
 * @returns {Array} Yearly aggregated data
 */
export function aggregateByYear(processedData) {
  const yearlyData = {}
  
  processedData.forEach(row => {
    if (!yearlyData[row.Year]) {
      yearlyData[row.Year] = {
        Year: row.Year,
        Total_Typhoons: 0,
        Months: [],
        Avg_ONI: 0,
        Avg_SST: 0,
        Max_Typhoons: 0
      }
    }
    
    yearlyData[row.Year].Total_Typhoons += row.Number_of_Typhoons || 0
    yearlyData[row.Year].Months.push(row)
    yearlyData[row.Year].Avg_ONI += row.ONI || 0
    yearlyData[row.Year].Avg_SST += row['Nino3.4_SST_anomaly'] || 0
    yearlyData[row.Year].Max_Typhoons = Math.max(
      yearlyData[row.Year].Max_Typhoons,
      row.Number_of_Typhoons || 0
    )
  })
  
  return Object.values(yearlyData).map(year => ({
    ...year,
    Avg_ONI: year.Avg_ONI / year.Months.length,
    Avg_SST: year.Avg_SST / year.Months.length,
    Month_Count: year.Months.length
  }))
}

/**
 * Aggregates data by month across all years
 * @param {Array} processedData - Processed typhoon data
 * @returns {Array} Monthly aggregated data
 */
export function aggregateByMonth(processedData) {
  const monthlyData = {}
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  
  processedData.forEach(row => {
    const month = parseInt(row.Month)
    if (!monthlyData[month]) {
      monthlyData[month] = {
        Month: month,
        MonthName: monthNames[month - 1],
        Total_Typhoons: 0,
        Count: 0,
        Avg_Typhoons: 0,
        Max_Typhoons: 0
      }
    }
    
    monthlyData[month].Total_Typhoons += row.Number_of_Typhoons || 0
    monthlyData[month].Count += 1
    monthlyData[month].Max_Typhoons = Math.max(
      monthlyData[month].Max_Typhoons,
      row.Number_of_Typhoons || 0
    )
  })
  
  return Object.values(monthlyData).map(month => ({
    ...month,
    Avg_Typhoons: month.Total_Typhoons / month.Count
  })).sort((a, b) => a.Month - b.Month)
}

/**
 * Compares two time periods
 * @param {Array} processedData - Processed typhoon data
 * @param {number} earlyStart - Start year of early period
 * @param {number} earlyEnd - End year of early period
 * @param {number} recentStart - Start year of recent period
 * @param {number} recentEnd - End year of recent period
 * @returns {Object} Comparison statistics
 */
export function comparePeriods(processedData, earlyStart, earlyEnd, recentStart, recentEnd) {
  const early = processedData.filter(row => row.Year >= earlyStart && row.Year <= earlyEnd)
  const recent = processedData.filter(row => row.Year >= recentStart && row.Year <= recentEnd)
  
  const calculateStats = (data) => {
    const typhoons = data.map(row => row.Number_of_Typhoons || 0)
    return {
      total: typhoons.reduce((a, b) => a + b, 0),
      average: typhoons.reduce((a, b) => a + b, 0) / typhoons.length,
      max: Math.max(...typhoons),
      months: data.length,
      years: new Set(data.map(row => row.Year)).size
    }
  }
  
  const earlyStats = calculateStats(early)
  const recentStats = calculateStats(recent)
  
  return {
    early: earlyStats,
    recent: recentStats,
    change: {
      total: ((recentStats.total - earlyStats.total) / earlyStats.total * 100).toFixed(1),
      average: ((recentStats.average - earlyStats.average) / earlyStats.average * 100).toFixed(1),
      max: recentStats.max - earlyStats.max
    }
  }
}

/**
 * Calculates overall 10-year trend to determine if activity increased, decreased, or remained stable
 * @param {Array} processedData - Processed typhoon data
 * @param {Array} yearlyData - Yearly aggregated data
 * @returns {Object} Trend analysis with conclusion
 */
export function calculateOverallTrend(processedData, yearlyData) {
  if (!yearlyData || yearlyData.length < 2) {
    return null
  }

  // Calculate linear trend (simple slope calculation)
  const n = yearlyData.length
  const sumX = yearlyData.reduce((sum, y) => sum + y.Year, 0)
  const sumY = yearlyData.reduce((sum, y) => sum + y.Total_Typhoons, 0)
  const sumXY = yearlyData.reduce((sum, y) => sum + y.Year * y.Total_Typhoons, 0)
  const sumX2 = yearlyData.reduce((sum, y) => sum + y.Year * y.Year, 0)

  // Calculate slope (trend direction)
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX)

  // Compare first half vs second half of the decade
  const midPoint = Math.floor(yearlyData.length / 2)
  const firstHalf = yearlyData.slice(0, midPoint)
  const secondHalf = yearlyData.slice(midPoint)

  const firstHalfAvg = firstHalf.reduce((sum, y) => sum + y.Total_Typhoons, 0) / firstHalf.length
  const secondHalfAvg = secondHalf.reduce((sum, y) => sum + y.Total_Typhoons, 0) / secondHalf.length

  // Compare early period (2014-2018) vs recent period (2019-2024)
  const periodComparison = comparePeriods(processedData, 2014, 2018, 2019, 2024)

  // Determine trend conclusion
  const avgChange = parseFloat(periodComparison.change.average)
  const slopeDirection = slope > 0 ? 'increasing' : slope < 0 ? 'decreasing' : 'stable'

  let conclusion = ''
  let conclusionColor = ''
  let evidence = []

  if (avgChange > 5) {
    conclusion = 'INCREASED'
    conclusionColor = 'red'
    evidence.push(`Recent period (2019-2024) has ${avgChange}% more typhoons per month than early period (2014-2018)`)
  } else if (avgChange < -5) {
    conclusion = 'DECREASED'
    conclusionColor = 'green'
    evidence.push(`Recent period (2019-2024) has ${Math.abs(avgChange)}% fewer typhoons per month than early period (2014-2018)`)
  } else {
    conclusion = 'REMAINED RELATIVELY STABLE'
    conclusionColor = 'blue'
    evidence.push(`Recent period shows ${avgChange > 0 ? '+' : ''}${avgChange}% change, indicating relatively stable activity`)
  }

  // Add slope evidence
  if (Math.abs(slope) > 0.5) {
    if (slope > 0) {
      evidence.push(`Overall trend shows gradual increase of ${slope.toFixed(2)} typhoons per year`)
    } else {
      evidence.push(`Overall trend shows gradual decrease of ${Math.abs(slope).toFixed(2)} typhoons per year`)
    }
  }

  // Add total comparison
  const totalChange = parseFloat(periodComparison.change.total)
  if (Math.abs(totalChange) > 5) {
    evidence.push(`Total typhoons ${totalChange > 0 ? 'increased' : 'decreased'} by ${Math.abs(totalChange)}% between periods`)
  }

  return {
    conclusion,
    conclusionColor,
    evidence,
    slope,
    slopeDirection,
    firstHalfAvg: firstHalfAvg.toFixed(1),
    secondHalfAvg: secondHalfAvg.toFixed(1),
    avgChange: avgChange.toFixed(1),
    totalChange: totalChange.toFixed(1),
    periodComparison
  }
}

