import React, { useState, useRef } from 'react';
import DrawingCanvas from './components/DrawingCanvas';
import Toolbar from './components/Toolbar';
import ResultModal from './components/ResultModal';
import StatusMessage from './components/StatusMessage';
import './App.css';

function App() {
  const [currentColor, setCurrentColor] = useState('#007aff');
  const [brushSize, setBrushSize] = useState(3);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState('');
  const [isCalculating, setIsCalculating] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState('');
  const [drawingMode, setDrawingMode] = useState('pen'); // 'pen' or 'eraser'
  const [canUndo, setCanUndo] = useState(false);
  const canvasRef = useRef(null);

  const colors = [
    '#007aff', // Blue
    '#ff3b30', // Red
    '#34c759', // Green
    '#ff9500', // Orange
    '#af52de', // Purple
    '#ffffff', // White
    '#8e8e93', // Gray
    '#000000'  // Black
  ];

  const handleClear = () => {
    if (canvasRef.current) {
      canvasRef.current.clearCanvas();
      setResult('');
      setShowResult(false);
      setCanUndo(false);
      clearStatus();
    }
  };

  const handleUndo = () => {
    if (canvasRef.current && canUndo) {
      canvasRef.current.undo();
    }
  };

  const toggleDrawingMode = () => {
    setDrawingMode(drawingMode === 'pen' ? 'eraser' : 'pen');
  };

  const onHistoryChange = (hasHistory) => {
    setCanUndo(hasHistory);
  };

  const handleExplain = async (solution) => {
    if (!canvasRef.current) return;

    try {
      const imageData = canvasRef.current.getImageData();
      
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imageData, solution }),
      });

      const data = await response.json();

      if (data.success) {
        return data.explanation;
      } else {
        throw new Error(data.error || 'Failed to generate explanation');
      }
    } catch (error) {
      console.error('Error getting explanation:', error);
      throw error;
    }
  };

  const handleCalculate = async () => {
    if (!canvasRef.current) return;

    const hasContent = canvasRef.current.hasContent();
    if (!hasContent) {
      showStatus('Please draw a mathematical expression first.', 'error');
      return;
    }

    setIsCalculating(true);
    showStatus('Analyzing your drawing...', 'loading');

    try {
      const imageData = canvasRef.current.getImageData();
      
      const response = await fetch('/api/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imageData }),
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.result);
        setShowResult(true);
        clearStatus();
      } else {
        showStatus(data.error || 'Could not interpret the expression. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Error:', error);
      showStatus('Error processing the image. Please try again.', 'error');
    } finally {
      setIsCalculating(false);
    }
  };

  const showStatus = (message, type) => {
    setStatusMessage(message);
    setStatusType(type);
    
    if (type !== 'loading') {
      setTimeout(() => clearStatus(), 5000);
    }
  };

  const clearStatus = () => {
    setStatusMessage('');
    setStatusType('');
  };

  const closeResult = () => {
    setShowResult(false);
  };

  return (
    <div className="app">
      <Toolbar
        colors={colors}
        currentColor={currentColor}
        onColorChange={setCurrentColor}
        brushSize={brushSize}
        onBrushSizeChange={setBrushSize}
        onClear={handleClear}
        onCalculate={handleCalculate}
        isCalculating={isCalculating}
        drawingMode={drawingMode}
        onToggleDrawingMode={toggleDrawingMode}
        canUndo={canUndo}
        onUndo={handleUndo}
      />
      
      <DrawingCanvas
        ref={canvasRef}
        color={currentColor}
        brushSize={brushSize}
        drawingMode={drawingMode}
        onHistoryChange={onHistoryChange}
      />

      {showResult && (
        <ResultModal
          result={result}
          onClose={closeResult}
          onClear={handleClear}
          onExplain={handleExplain}
        />
      )}

      {statusMessage && (
        <StatusMessage
          message={statusMessage}
          type={statusType}
        />
      )}
    </div>
  );
}

export default App;