import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import TrendAnalysis from './pages/TrendAnalysis'
import ClimateCorrelation from './pages/ClimateCorrelation'
import Educational from './pages/Educational'
import Predictions from './pages/Predictions'
import './App.css'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/trend-analysis" element={<TrendAnalysis />} />
          <Route path="/climate-correlation" element={<ClimateCorrelation />} />
          <Route path="/predictions" element={<Predictions />} />
          <Route path="/educational" element={<Educational />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App

