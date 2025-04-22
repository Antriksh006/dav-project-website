import React, { useState } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { UploadCloud, AlertCircle, CheckCircle2, Loader2, Brain, ChevronLeft, Clock, BarChart } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { Progress } from "../components/ui/progress";

export function Home() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [visualizationUrls, setVisualizationUrls] = useState(null);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentView, setCurrentView] = useState("about"); // "about", "upload", "results"

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setError(null);
    setPredictionResult(null);
    setVisualizationUrls(null);
    
    if (selectedFile) {
      // Check if file is a valid DICOM file
      if (
        selectedFile.type === "application/dicom" ||
        selectedFile.name.endsWith('.dcm')
      ) {
        // Valid file
      } else {
        setError("Please upload a valid DICOM (.dcm) file");
        setFile(null);
      }
    }
  };

  const handlePrediction = async () => {
    if (!file) return;
    setLoading(true);
    setPredictionResult(null);
    setError(null);
    setUploadProgress(0);

    // Create FormData
    const formData = new FormData();
    formData.append("file", file);
    
    try {
      // Simulate upload progress for prediction
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 45) {
            clearInterval(progressInterval);
            return 45;
          }
          return prev + 5;
        });
      }, 300);

      const response = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);
      setUploadProgress(50);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setPredictionResult(data);
      
      // Now call the visualization endpoint
      await fetchVisualizations();
    } catch (error) {
      console.error("Error processing file:", error);
      setError("Failed to process the image. Please try again.");
      setLoading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  const fetchVisualizations = async () => {
    try {
      // Simulate continued upload progress for visualization
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 5;
        });
      }, 300);

      // Create new FormData for visualization request
      const visualizeFormData = new FormData();
      visualizeFormData.append("file", file);
      
      // Use the prediction label for the new_label parameter if available
      if (predictionResult && predictionResult.prediction && predictionResult.prediction.class_name) {
        visualizeFormData.append("new_label", predictionResult.prediction.class_name);
      } else {
        visualizeFormData.append("new_label", "Unknown");
      }

      const response = await fetch("http://127.0.0.1:8000/visualize/", {
        method: "POST",
        body: visualizeFormData,
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setVisualizationUrls(data); // This should be an array of Cloudinary URLs
      setCurrentView("results");
    } catch (error) {
      console.error("Error fetching visualizations:", error);
      setError((prevError) => prevError 
        ? `${prevError} Also failed to retrieve visualizations.` 
        : "Failed to retrieve visualizations. Please try again.");
    } finally {
      setLoading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  // Get class name with correct styling
  const getClassNameDisplay = () => {
    if (!predictionResult || !predictionResult.prediction) return "N/A";
    
    const className = predictionResult.prediction.class_name;
    let color = "text-foreground";
    
    // Color code based on diagnosis
    if (className === "PD") {
      color = "text-red-600"; // Parkinson's Disease - red
    } else if (className === "SWEDD") {
      color = "text-amber-600"; // SWEDD - amber/orange
    } else if (className === "Control") {
      color = "text-green-600"; // Control - green
    }
    
    return (
      <span className={color}>
        {className === "PD" ? "Parkinson's Disease" : 
         className === "SWEDD" ? "SWEDD" : 
         className === "Control" ? "No Parkinson's (Control)" : className}
      </span>
    );
  };

  // Format confidence value for display
  const formatConfidence = (value) => {
    if (!value && value !== 0) return "N/A";
    return `${(parseFloat(value) * 100).toFixed(2)}%`;
  };

  // Navigation buttons
  const renderNavigation = () => {
    return (
      <div className="flex justify-center gap-4 mb-6">
        <Button 
          variant={currentView === "about" ? "default" : "outline"}
          onClick={() => setCurrentView("about")}
          className="flex-1"
        >
          About Project
        </Button>
        <Button 
          variant={currentView === "upload" ? "default" : "outline"}
          onClick={() => setCurrentView("upload")}
          className="flex-1"
        >
          Upload DICOM
        </Button>
        <Button 
          variant={currentView === "results" ? "default" : "outline"}
          onClick={() => setCurrentView("results")}
          disabled={!predictionResult}
          className="flex-1"
        >
          Results
        </Button>
      </div>
    );
  };

  // Render the About view
  const renderAboutView = () => {
    return (
      <Card className="shadow-xl border-primary/10">
        <CardHeader className="bg-primary/5 border-b border-primary/10">
          <CardTitle className="text-2xl">Parkinson's Disease Detection System</CardTitle>
          <CardDescription className="text-base">
            Using deep learning to analyze 3D SPECT brain images
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 p-6">
          <div className="prose prose-sm max-w-none">
            <h3 className="text-xl font-medium">About This Project</h3>
            <p>
              Our system uses advanced deep learning algorithms to analyze 3D SPECT (Single Photon Emission Computed Tomography) 
              images of the brain to assist in the diagnosis of Parkinson's Disease. The neural network has been trained on 
              thousands of brain scans and can distinguish between:
            </p>
            <ul className="mt-2 space-y-1">
              <li><span className="text-red-600 font-medium">Parkinson's Disease (PD)</span> - Showing characteristic patterns of reduced dopamine activity</li>
              <li><span className="text-amber-600 font-medium">SWEDD</span> - Scans Without Evidence of Dopaminergic Deficit</li>
              <li><span className="text-green-600 font-medium">Control</span> - Normal brain scans with no signs of Parkinson's</li>
            </ul>
            
            <h3 className="text-xl font-medium mt-6">How It Works</h3>
            <ol className="mt-2 space-y-2">
              <li><strong>Upload:</strong> Submit your DICOM (.dcm) format SPECT scan</li>
              <li><strong>Analysis:</strong> Our AI processes the scan to identify dopaminergic patterns</li>
              <li><strong>Results:</strong> Receive a detailed diagnosis with confidence scores</li>
              <li><strong>Visualization:</strong> View enhanced visualizations comparing your scan with our dataset</li>
            </ol>
            
            <div className="bg-primary/5 p-4 rounded-lg mt-6">
              <h3 className="text-lg font-medium">Important Note</h3>
              <p className="text-sm">
                This tool is designed to assist medical professionals and should not replace clinical judgment.
                Always consult with a healthcare provider for proper diagnosis and treatment.
              </p>
            </div>
          </div>
          
          <Button 
            onClick={() => setCurrentView("upload")}
            className="w-full flex items-center justify-center gap-2 h-12 text-base font-medium"
          >
            <UploadCloud className="w-5 h-5" />
            Start Analysis
          </Button>
        </CardContent>
      </Card>
    );
  };

  // Render the Upload view
  const renderUploadView = () => {
    return (
      <Card className="shadow-xl border-primary/10">
        <CardHeader className="bg-primary/5 border-b border-primary/10">
          <CardTitle className="text-2xl">Upload DICOM Image</CardTitle>
          <CardDescription className="text-base">
            Select your 3D SPECT DICOM file (.dcm) for analysis
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 p-6">
          <div className="space-y-2">
            <Label htmlFor="file" className="text-lg font-medium">Select DICOM File</Label>
            <div className="border-2 border-dashed border-primary/20 rounded-lg p-8 text-center hover:border-primary/40 transition-all duration-300 bg-primary/5">
              <Input
                id="file"
                type="file"
                accept=".dcm"
                onChange={handleFileChange}
                className="hidden"
              />
              <label
                htmlFor="file"
                className="cursor-pointer flex flex-col items-center gap-3"
              >
                <div className="bg-primary/10 p-4 rounded-full">
                  <UploadCloud className="w-10 h-10 text-primary" />
                </div>
                <span className="text-foreground font-medium">
                  {file ? file.name : "Click to upload or drag and drop"}
                </span>
                <span className="text-sm text-muted-foreground">DICOM (.dcm) files only</span>
              </label>
            </div>
          </div>

          {loading && (
            <div className="space-y-3">
              <Progress value={uploadProgress} className="w-full h-2" />
              <p className="text-sm text-muted-foreground text-center">
                {uploadProgress <= 50 
                  ? `Processing your image... ${uploadProgress.toFixed(0)}%`
                  : `Generating visualizations... ${uploadProgress.toFixed(0)}%`}
              </p>
            </div>
          )}

          {error && (
            <Alert variant="destructive" className="border-destructive/50">
              <AlertCircle className="h-5 w-5" />
              <AlertTitle className="text-lg">Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button
            onClick={handlePrediction}
            disabled={loading || !file}
            className="w-full flex items-center justify-center gap-2 h-12 text-base font-medium"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Brain className="w-5 h-5" />
                Analyze Brain Scan
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  };

  // Render the Results view
  const renderResultsView = () => {
    return (
      <Card className="shadow-xl border-primary/10">
        <CardHeader className="bg-primary/5 border-b border-primary/10">
          <CardTitle className="text-2xl">Analysis Results</CardTitle>
          <CardDescription className="text-base">
            Diagnostic prediction and statistical visualizations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 p-6">
          {predictionResult && !error && (
            <Alert className="bg-primary/5 border-primary/20">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <AlertTitle className="text-lg">Analysis Complete</AlertTitle>
              <AlertDescription className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                  <div className="bg-background p-5 rounded-lg shadow-sm border border-primary/10">
                    <p className="text-sm text-muted-foreground">Diagnosis</p>
                    <p className="text-xl font-semibold mt-1">
                      {getClassNameDisplay()}
                    </p>
                  </div>
                  <div className="bg-background p-5 rounded-lg shadow-sm border border-primary/10">
                    <p className="text-sm text-muted-foreground">Confidence</p>
                    <p className="text-xl font-semibold text-foreground mt-1">
                      {predictionResult.prediction ? formatConfidence(predictionResult.prediction.confidence) : "N/A"}
                    </p>
                  </div>
                </div>
                
                {/* Probabilities Section */}
                {predictionResult.prediction && predictionResult.prediction.probabilities && (
                  <div className="mt-4 p-4 bg-background rounded-lg shadow-sm border border-primary/10">
                    <h3 className="text-lg font-medium mb-3">Classification Probabilities</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {Object.entries(predictionResult.prediction.probabilities).map(([key, value]) => (
                        <div key={key} className="flex flex-col">
                          <span className="text-sm text-muted-foreground">
                            {key === "PD" ? "Parkinson's Disease" : 
                             key === "SWEDD" ? "SWEDD" : 
                             key === "Control" ? "No Parkinson's (Control)" : key}
                          </span>
                          <div className="flex items-center gap-2">
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${
                                  key === "PD" ? "bg-red-500" : 
                                  key === "SWEDD" ? "bg-amber-500" : 
                                  "bg-green-500"
                                }`}
                                style={{width: `${value * 100}%`}}
                              ></div>
                            </div>
                            <span className="font-medium">
                              {(value * 100).toFixed(2)}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Processing Time */}
                {predictionResult.processing_time_ms && (
                  <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>Processing time: {predictionResult.processing_time_ms.toFixed(0)} ms</span>
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* Visualization Images from Cloudinary */}
          {visualizationUrls && visualizationUrls.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <BarChart className="h-5 w-5 text-primary" />
                <h3 className="text-xl font-medium">Feature Visualizations</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                These visualizations compare your scan with our dataset of Parkinson's, SWEDD, and control samples.
              </p>
              <div className="grid grid-cols-1 gap-6">
                {visualizationUrls.map((imageUrl, index) => (
                  <div key={index} className="border border-primary/10 rounded-lg overflow-hidden bg-background">
                    <img 
                      src={imageUrl} 
                      alt={`Feature visualization ${index + 1}`} 
                      className="w-full h-auto"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <Button
            onClick={() => {
              setCurrentView("upload");
              setFile(null);
              setPredictionResult(null);
              setVisualizationUrls(null);
            }}
            className="w-full flex items-center justify-center gap-2 h-12 text-base font-medium"
          >
            <UploadCloud className="w-5 h-5" />
            Upload Another Image
          </Button>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="container py-10">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <div className="flex justify-center mb-2">
            <div className="bg-primary/10 p-3 rounded-full">
              <Brain className="w-10 h-10 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/70">
            Parkinson's Disease Detection
          </h1>
          <p className="text-muted-foreground text-lg">
            AI-powered 3D SPECT image analysis for early detection and diagnosis
          </p>
        </div>

        {renderNavigation()}

        {currentView === "about" && renderAboutView()}
        {currentView === "upload" && renderUploadView()}
        {currentView === "results" && renderResultsView()}
      </div>
    </div>
  );
}