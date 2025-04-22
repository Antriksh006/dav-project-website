import { useState, useEffect } from "react";

// Main Statistics Dashboard Component
export default function StatisticsDashboard() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);

  // Fetch images from your backend
  useEffect(() => {
    const fetchImages = async () => {
      try {
        setLoading(true);
        // Replace with your actual API endpoint that returns Cloudinary URLs
        // For now, we'll use our sample data directly
        
        // Uncomment this when your API is ready:
        // const response = await fetch('/api/cloudinary-images');
        // if (!response.ok) {
        //   throw new Error('Failed to fetch images');
        // }
        // const data = await response.json();
        // setImages(data);
        
        // Sample data for development
        const sampleImages = [
          {
            id: 1,
            url: "https://res.cloudinary.com/doxwboepa/image/upload/v1650123456/visualizations/histogram.png",
            title: "Data Distribution Histogram",
            description: "Shows the distribution of values across the dataset",
            date: "2025-04-01"
          },
          {
            id: 2,
            url: "https://res.cloudinary.com/doxwboepa/image/upload/v1650123457/visualizations/scatter_plot.png",
            title: "Correlation Scatter Plot",
            description: "Displays relationship between two variables",
            date: "2025-04-05"
          },
          {
            id: 3,
            url: "https://res.cloudinary.com/doxwboepa/image/upload/v1650123458/visualizations/time_series.png",
            title: "Time Series Analysis",
            description: "Shows data trends over time",
            date: "2025-04-12"
          },
          {
            id: 4,
            url: "https://res.cloudinary.com/doxwboepa/image/upload/v1650123459/visualizations/box_plot.png",
            title: "Box Plot Comparison",
            description: "Comparing distributions across different categories",
            date: "2025-04-15"
          }
        ];
        
        setImages(sampleImages);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching images:", err);
      } finally {
        setLoading(false);
      }
    };

    // Call the fetch function
    fetchImages();
  }, []);

  const handleImageClick = (image) => {
    setSelectedImage(image);
  };

  const closeModal = () => {
    setSelectedImage(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-lg">Loading statistical visualizations...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p className="font-bold">Error loading visualizations</p>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-blue-50 rounded-lg p-6 shadow">
          <h2 className="text-xl font-bold text-blue-800">Total Visualizations</h2>
          <p className="text-3xl font-bold text-blue-800">{images.length}</p>
        </div>
        <div className="bg-green-50 rounded-lg p-6 shadow">
          <h2 className="text-xl font-bold text-green-800">Latest Update</h2>
          <p className="text-lg text-green-800">
            {images.length > 0 
              ? new Date(Math.max(...images.map(img => new Date(img.date)))).toLocaleDateString() 
              : "No data"}
          </p>
        </div>
        <div className="bg-purple-50 rounded-lg p-6 shadow">
          <h2 className="text-xl font-bold text-purple-800">Storage Used</h2>
          <p className="text-lg text-purple-800">~{images.length * 2.5} MB</p>
        </div>
      </div>

      {/* Image Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {images.map((image) => (
          <div 
            key={image.id} 
            className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300"
            onClick={() => handleImageClick(image)}
          >
            <div className="h-48 overflow-hidden">
              <img 
                src={image.url || "/api/placeholder/400/300"} 
                alt={image.title || "Statistical visualization"} 
                className="w-full h-full object-cover cursor-pointer"
              />
            </div>
            <div className="p-4">
              <h3 className="text-lg font-bold text-gray-800 mb-1">{image.title || "Untitled Visualization"}</h3>
              <p className="text-sm text-gray-600 mb-2">{image.description || "No description available"}</p>
              <p className="text-xs text-gray-500">
                Generated: {image.date ? new Date(image.date).toLocaleDateString() : "Unknown date"}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* No images message */}
      {images.length === 0 && (
        <div className="text-center py-12">
          <p className="text-xl text-gray-500">No statistical visualizations available.</p>
          <p className="text-gray-500 mt-2">Upload some images to get started.</p>
        </div>
      )}

      {/* Modal for enlarged view */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" onClick={closeModal}>
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-screen overflow-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-xl font-bold">{selectedImage.title || "Visualization Details"}</h3>
              <button 
                className="text-gray-500 hover:text-gray-800" 
                onClick={closeModal}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4">
              <img 
                src={selectedImage.url || "/api/placeholder/800/600"} 
                alt={selectedImage.title || "Statistical visualization"} 
                className="w-full max-h-96 object-contain mb-4"
              />
              <div className="bg-gray-50 p-4 rounded">
                <h4 className="font-bold mb-2">Description</h4>
                <p>{selectedImage.description || "No description available."}</p>
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    <strong>Generated:</strong> {selectedImage.date ? new Date(selectedImage.date).toLocaleDateString() : "Unknown date"}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    <strong>URL:</strong> <a href={selectedImage.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline truncate block">{selectedImage.url}</a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}