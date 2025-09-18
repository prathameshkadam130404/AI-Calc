import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';

const DrawingCanvas = forwardRef(({ color, brushSize, drawingMode, onHistoryChange }, ref) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = width * window.devicePixelRatio;
      canvas.height = height * window.devicePixelRatio;
      
      const ctx = canvas.getContext('2d');
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      
      // Set drawing properties
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.imageSmoothingEnabled = true;

      // Save initial blank state to history
      saveToHistory();
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  // Notify parent about history changes
  useEffect(() => {
    if (onHistoryChange) {
      onHistoryChange(historyIndex > 0);
    }
  }, [historyIndex, onHistoryChange]);

  const saveToHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const imageData = canvas.toDataURL();
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(imageData);
      return newHistory;
    });
    setHistoryIndex(prev => prev + 1);
  };

  useImperativeHandle(ref, () => ({
    clearCanvas: () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setHasDrawn(false);
        setHistory([]);
        setHistoryIndex(-1);
        saveToHistory();
      }
    },
    undo: () => {
      if (historyIndex > 0) {
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          
          // Store current canvas state
          const rect = canvas.getBoundingClientRect();
          const pixelRatio = window.devicePixelRatio;
          
          const img = new Image();
          img.onload = () => {
            // Ensure canvas maintains its size
            canvas.width = rect.width * pixelRatio;
            canvas.height = rect.height * pixelRatio;
            
            // Reset scaling
            ctx.scale(pixelRatio, pixelRatio);
            
            // Set drawing properties again
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.imageSmoothingEnabled = true;
            
            // Clear and draw the restored image
            ctx.clearRect(0, 0, rect.width, rect.height);
            ctx.drawImage(img, 0, 0, rect.width, rect.height);
            setHasDrawn(historyIndex > 1);
          };
          img.src = history[historyIndex - 1];
          setHistoryIndex(prev => prev - 1);
        }
      }
    },
    hasContent: () => hasDrawn,
    getImageData: () => {
      const canvas = canvasRef.current;
      if (canvas) {
        // Create a larger, high-contrast version for better AI recognition
        const scale = 2; // Increase resolution
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        
        tempCanvas.width = canvas.width * scale;
        tempCanvas.height = canvas.height * scale;
        
        // Fill with white background
        tempCtx.fillStyle = 'white';
        tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        
        // Scale and draw the original content
        tempCtx.scale(scale, scale);
        tempCtx.drawImage(canvas, 0, 0);
        
        // Get image data for processing
        const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
        const data = imageData.data;
        
        // Convert to high-contrast black on white
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const alpha = data[i + 3];
          
          // Calculate luminance
          const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
          
          // If pixel has some color (not background) and reasonable opacity
          if (alpha > 50 && luminance < 200) {
            // Make it black (ink)
            data[i] = 0;
            data[i + 1] = 0;
            data[i + 2] = 0;
            data[i + 3] = 255;
          } else {
            // Make it white (background)
            data[i] = 255;
            data[i + 1] = 255;
            data[i + 2] = 255;
            data[i + 3] = 255;
          }
        }
        
        // Apply the processed image data
        tempCtx.putImageData(imageData, 0, 0);
        
        // Return as PNG with maximum quality
        return tempCanvas.toDataURL('image/png', 1.0);
      }
      return null;
    }
  }));

  const getPosition = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    
    const clientX = e.clientX || (e.touches && e.touches[0]?.clientX);
    const clientY = e.clientY || (e.touches && e.touches[0]?.clientY);
    
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e) => {
    e.preventDefault();
    setIsDrawing(true);
    setHasDrawn(true);
    
    const position = getPosition(e);
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(position.x, position.y);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const position = getPosition(e);
    
    if (drawingMode === 'eraser') {
      // Eraser mode - use destination-out composite operation
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.lineWidth = brushSize * 2; // Make eraser bigger
    } else {
      // Pen mode - normal drawing
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
    }
    
    ctx.lineTo(position.x, position.y);
    ctx.stroke();
  };

  const stopDrawing = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    
    setIsDrawing(false);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    
    // Reset composite operation
    ctx.globalCompositeOperation = 'source-over';
    
    // Save state to history after drawing is complete
    saveToHistory();
  };

  return (
    <div className="canvas-container">
      <canvas
        ref={canvasRef}
        className={`drawing-canvas ${drawingMode === 'eraser' ? 'eraser-mode' : ''}`}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
        style={{ touchAction: 'none' }}
      />
      {!hasDrawn && (
        <div className="instruction-overlay">
          <div className="main-instruction">Draw your mathematical or physics expression here</div>
          <div className="advanced-examples">
            <div className="examples-title">Examples of supported problems:</div>
            <div className="examples-grid">
              <div className="example-category">
                <strong>Physics:</strong>
                <span>F=ma, v²=u²+2as, E=mc²</span>
              </div>
              <div className="example-category">
                <strong>Calculus:</strong>
                <span>∫x²dx, d/dx(sin x), lim x→0</span>
              </div>
              <div className="example-category">
                <strong>Linear Algebra:</strong>
                <span>det(A), eigenvalues, Ax=b</span>
              </div>
              <div className="example-category">
                <strong>Complex Math:</strong>
                <span>Fourier transform, residues</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

DrawingCanvas.displayName = 'DrawingCanvas';

export default DrawingCanvas;