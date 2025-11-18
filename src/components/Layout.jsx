import { Link, useLocation } from 'react-router-dom'

function Layout({ children }) {
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="bg-climate-blue text-white p-2 rounded-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Typhoon Analysis</h1>
                <p className="text-sm text-gray-600">Philippines 2014-2024</p>
              </div>
            </div>
            <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
              SDG 13: Climate Action
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="bg-climate-blue">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex space-x-1">
              <Link
                to="/"
                className={`px-4 py-3 text-sm font-medium transition-colors ${
                  isActive('/')
                    ? 'bg-white text-climate-blue border-b-2 border-climate-cyan'
                    : 'text-white hover:bg-blue-700'
                }`}
              >
                Dashboard
              </Link>
              <Link
                to="/trend-analysis"
                className={`px-4 py-3 text-sm font-medium transition-colors ${
                  isActive('/trend-analysis')
                    ? 'bg-white text-climate-blue border-b-2 border-climate-cyan'
                    : 'text-white hover:bg-blue-700'
                }`}
              >
                Trend Analysis
              </Link>
              <Link
                to="/climate-correlation"
                className={`px-4 py-3 text-sm font-medium transition-colors ${
                  isActive('/climate-correlation')
                    ? 'bg-white text-climate-blue border-b-2 border-climate-cyan'
                    : 'text-white hover:bg-blue-700'
                }`}
              >
                Climate Correlation
              </Link>
              <Link
                to="/predictions"
                className={`px-4 py-3 text-sm font-medium transition-colors ${
                  isActive('/predictions')
                    ? 'bg-white text-climate-blue border-b-2 border-climate-cyan'
                    : 'text-white hover:bg-blue-700'
                }`}
              >
                Predictions
              </Link>
              <Link
                to="/educational"
                className={`px-4 py-3 text-sm font-medium transition-colors ${
                  isActive('/educational')
                    ? 'bg-white text-climate-blue border-b-2 border-climate-cyan'
                    : 'text-white hover:bg-blue-700'
                }`}
              >
                Learn More
              </Link>
            </div>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center">
            <p className="text-sm">
              Philippines Typhoon Trend Analysis (2014-2024) | 
              Dataset by Denver Magtibay | 
              SDG 13: Climate Action
            </p>
            <p className="text-xs text-gray-400 mt-2">
              Ethos (Group 11) - Allianne Cris Amodia, Gabriel Gregorio, Andrew Galano
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Layout

