function Educational() {
  return (
    <div className="space-y-8 fade-in">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Climate Action & Typhoon Education
        </h1>
        <p className="text-xl text-gray-600">
          Understanding typhoons, climate change, and their impacts
        </p>
      </div>

      {/* SDG 13 Section */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg shadow-lg p-8 text-white">
        <div className="flex items-center mb-4">
          <div className="bg-white bg-opacity-20 p-3 rounded-lg mr-4">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 002 2h2.945M3.055 11A9 9 0 0012 2a9 9 0 009 9m-8.945-1H9a2 2 0 002-2v-1a2 2 0 012-2h3.945M18.945 11A9 9 0 0112 20a9 9 0 01-9-9m8.945 9H15a2 2 0 002-2v-1a2 2 0 012-2h2.945" />
            </svg>
          </div>
          <div>
            <h2 className="text-3xl font-bold">SDG 13: Climate Action</h2>
            <p className="text-lg opacity-90">United Nations Sustainable Development Goal</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="bg-white bg-opacity-20 p-6 rounded-lg">
            <h3 className="font-bold text-xl mb-3">Goal 13 Targets</h3>
            <ul className="space-y-2 text-sm">
              <li>• Strengthen resilience and adaptive capacity to climate-related hazards</li>
              <li>• Integrate climate change measures into national policies</li>
              <li>• Improve education and awareness on climate change</li>
              <li>• Implement commitments to climate finance</li>
            </ul>
          </div>
          <div className="bg-white bg-opacity-20 p-6 rounded-lg">
            <h3 className="font-bold text-xl mb-3">Why It Matters</h3>
            <p className="text-sm">
              Climate change affects every country on every continent. It disrupts national economies 
              and affects lives, costing people, communities and countries dearly today and even more tomorrow. 
              Weather patterns are changing, sea levels are rising, and weather events are becoming more extreme.
            </p>
          </div>
        </div>
      </div>

      {/* Typhoon Classification */}
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">Typhoon Classification System</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="border-l-4 border-gray-400 p-4 bg-gray-50 rounded">
            <h3 className="font-bold text-lg text-gray-800 mb-2">Tropical Depression</h3>
            <p className="text-sm text-gray-600 mb-2">
              <strong>Wind Speed:</strong> 39-61 km/h
            </p>
            <p className="text-sm text-gray-700">
              A low-pressure area with organized thunderstorm activity but no eye.
            </p>
          </div>
          <div className="border-l-4 border-blue-400 p-4 bg-blue-50 rounded">
            <h3 className="font-bold text-lg text-blue-800 mb-2">Tropical Storm</h3>
            <p className="text-sm text-blue-600 mb-2">
              <strong>Wind Speed:</strong> 62-88 km/h
            </p>
            <p className="text-sm text-blue-700">
              Named storm with organized circulation and stronger winds.
            </p>
          </div>
          <div className="border-l-4 border-orange-400 p-4 bg-orange-50 rounded">
            <h3 className="font-bold text-lg text-orange-800 mb-2">Typhoon</h3>
            <p className="text-sm text-orange-600 mb-2">
              <strong>Wind Speed:</strong> 118-220 km/h
            </p>
            <p className="text-sm text-orange-700">
              Mature tropical cyclone with a well-defined eye and intense winds.
            </p>
          </div>
          <div className="border-l-4 border-red-600 p-4 bg-red-50 rounded">
            <h3 className="font-bold text-lg text-red-800 mb-2">Super Typhoon</h3>
            <p className="text-sm text-red-600 mb-2">
              <strong>Wind Speed:</strong> 220+ km/h
            </p>
            <p className="text-sm text-red-700">
              Extremely intense typhoon capable of catastrophic damage.
            </p>
          </div>
        </div>
      </div>

      {/* Climate Change Connection */}
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">Climate Change & Typhoons</h2>
        <div className="space-y-6">
          <div className="border-l-4 border-climate-blue p-4">
            <h3 className="font-bold text-xl text-gray-800 mb-2">How Climate Change Affects Typhoons</h3>
            <ul className="space-y-2 text-gray-700">
              <li>• <strong>Warmer Oceans:</strong> Higher sea surface temperatures provide more energy for typhoon formation and intensification</li>
              <li>• <strong>Increased Intensity:</strong> Warmer air can hold more moisture, leading to more intense rainfall and stronger storms</li>
              <li>• <strong>Sea Level Rise:</strong> Higher sea levels increase storm surge impacts and coastal flooding</li>
              <li>• <strong>Altered Patterns:</strong> Climate change may shift typhoon tracks and timing</li>
            </ul>
          </div>
          <div className="border-l-4 border-green-500 p-4 bg-green-50">
            <h3 className="font-bold text-xl text-gray-800 mb-2">Scientific Evidence</h3>
            <p className="text-gray-700 mb-2">
              Research suggests that while the total number of tropical cyclones may not significantly increase globally, 
              the proportion of intense storms (Category 4 and 5) is likely to increase. The Philippines, located in the 
              Western Pacific typhoon basin, is particularly vulnerable to these changes.
            </p>
          </div>
        </div>
      </div>

      {/* About the Dataset */}
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">About the Dataset</h2>
        <div className="space-y-4 text-gray-700">
          <p>
            <strong>Dataset Name:</strong> Philippines Monthly Typhoon Trend 2014-2024
          </p>
          <p>
            <strong>Author:</strong> Denver Magtibay
          </p>
          <p>
            <strong>Source:</strong> <a href="https://www.kaggle.com/datasets/denvermagtibay/philippines-monthly-typhoon-trend-2014-2024" 
            className="text-climate-blue hover:underline" target="_blank" rel="noopener noreferrer">Kaggle Dataset</a>
          </p>
          <div className="mt-4">
            <p className="font-semibold mb-2">Dataset Includes:</p>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>Monthly typhoon counts in the Philippine Area of Responsibility (PAR)</li>
              <li>Climate variables: Oceanic Nino Index (ONI), Nino 3.4 SST Anomaly</li>
              <li>Environmental factors: Vertical wind shear, mid-level humidity, sea-level pressure</li>
              <li>Madden-Julian Oscillation (MJO) phase data</li>
              <li>Temporal features for trend analysis</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Research Team */}
      <div className="bg-gradient-to-r from-climate-blue to-climate-cyan rounded-lg shadow-lg p-8 text-white">
        <h2 className="text-3xl font-bold mb-6">Research Team</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white bg-opacity-20 p-4 rounded-lg">
            <h3 className="font-bold text-lg mb-2">Group: Ethos (Group 11)</h3>
            <p className="text-sm opacity-90">SDG 13: Climate Action</p>
          </div>
          <div className="bg-white bg-opacity-20 p-4 rounded-lg">
            <p className="font-semibold mb-2">Group Representative:</p>
            <p className="text-sm">Allianne Cris Amodia (401I)</p>
          </div>
          <div className="bg-white bg-opacity-20 p-4 rounded-lg">
            <p className="font-semibold mb-2">Group Members:</p>
            <p className="text-sm">Gabriel Gregorio (401I)</p>
            <p className="text-sm">Andrew Galano (402I)</p>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-lg">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">
              Take Action
            </h3>
            <div className="mt-2 text-sm text-yellow-700">
              <p>
                Understanding typhoon trends and climate change impacts is the first step toward building resilience. 
                Support climate action initiatives, reduce carbon footprint, and advocate for sustainable policies 
                to protect vulnerable communities like the Philippines from worsening typhoon impacts.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Educational

