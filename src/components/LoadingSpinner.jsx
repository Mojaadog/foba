function LoadingSpinner() {
  return (
    <div className="flex justify-center items-center min-h-[400px]">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-climate-blue mb-4"></div>
        <p className="text-gray-600 text-lg">Loading typhoon data...</p>
      </div>
    </div>
  )
}

export default LoadingSpinner

