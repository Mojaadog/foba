import { useState } from 'react'

function TrendConclusion({ trendAnalysis }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const { conclusion, conclusionColor, evidence, firstHalfAvg, secondHalfAvg, avgChange, periodComparison } = trendAnalysis

  const colorClasses = {
    red: 'from-red-600 to-red-700 border-red-500',
    green: 'from-green-600 to-green-700 border-green-500',
    blue: 'from-blue-600 to-blue-700 border-blue-500'
  }

  const iconColors = {
    red: 'text-red-100',
    green: 'text-green-100',
    blue: 'text-blue-100'
  }

  return (
    <div className={`bg-gradient-to-r ${colorClasses[conclusionColor]} rounded-xl shadow-lg text-white border-2 border-opacity-50 overflow-hidden transition-all duration-300`}>
      {/* Collapsible Header - Always Visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-6 flex items-center justify-between hover:bg-white hover:bg-opacity-10 transition-colors"
      >
        <div className="flex items-center space-x-4 flex-1">
          <div className={`${iconColors[conclusionColor]} bg-white bg-opacity-20 p-3 rounded-full`}>
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="text-left flex-1">
            <h2 className="text-2xl font-bold mb-1">
              Research Conclusion: Has Typhoon Activity Changed?
            </h2>
            <div className="flex items-center space-x-4">
              <p className="text-xl font-semibold">
                Activity Has <span className="text-2xl">{conclusion}</span>
              </p>
              <span className="text-sm opacity-90 bg-white bg-opacity-20 px-3 py-1 rounded-full">
                {avgChange > 0 ? '+' : ''}{avgChange}%
              </span>
            </div>
            <p className="text-sm opacity-75 mt-1">
              Click to {isExpanded ? 'hide' : 'view'} detailed analysis
            </p>
          </div>
        </div>
        <div className="ml-4">
          <svg
            className={`w-6 h-6 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {/* Expandable Content */}
      {isExpanded && (
        <div className="px-6 pb-6 pt-2 border-t border-white border-opacity-20 animate-fadeIn">

          {/* Detailed Summary */}
          <div className="bg-white bg-opacity-20 rounded-lg p-4 mt-4 mb-6">
            <p className="text-2xl font-bold mb-2">
              Activity Has <span className="text-4xl">{conclusion}</span>
            </p>
            <p className="text-sm opacity-90 mt-2">
              Based on analysis of 10 years of data (2014-2024)
            </p>
          </div>

          {/* Key Evidence */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <p className="text-sm opacity-90 mb-1">Early Period (2014-2018)</p>
              <p className="text-2xl font-bold">{firstHalfAvg} typhoons/year avg</p>
              <p className="text-xs opacity-75 mt-1">Total: {periodComparison.early.total} typhoons</p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <p className="text-sm opacity-90 mb-1">Recent Period (2019-2024)</p>
              <p className="text-2xl font-bold">{secondHalfAvg} typhoons/year avg</p>
              <p className="text-xs opacity-75 mt-1">Total: {periodComparison.recent.total} typhoons</p>
            </div>
          </div>

          {/* Change Percentage */}
          <div className="bg-white bg-opacity-20 rounded-lg p-4 mb-6">
            <p className="text-sm opacity-90 mb-2">Overall Change</p>
            <p className="text-4xl font-bold">
              {parseFloat(avgChange) > 0 ? '+' : ''}{avgChange}%
            </p>
            <p className="text-sm opacity-75 mt-1">
              Average monthly typhoon frequency change between periods
            </p>
          </div>

          {/* Supporting Evidence */}
          <div className="bg-white bg-opacity-10 rounded-lg p-6">
            <h3 className="text-xl font-bold mb-4">Supporting Evidence</h3>
            <ul className="space-y-2">
              {evidence.map((item, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <span className="text-lg">•</span>
                  <span className="flex-1">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Interpretation Note */}
          <div className="mt-6 p-4 bg-white bg-opacity-10 rounded-lg border-l-4 border-white border-opacity-50">
            <p className="text-sm leading-relaxed">
              <strong>Interpretation:</strong> This conclusion is based on comparing two 5-year periods 
              (2014-2018 vs 2019-2024). While this analysis provides insights, it's important to note that 
              natural variability, multi-year climate cycles (like ENSO), and other factors may also influence 
              typhoon activity. Further statistical analysis would help confirm the significance of these trends.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default TrendConclusion

