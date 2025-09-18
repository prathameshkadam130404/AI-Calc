import React from 'react';

const Toolbar = ({
  colors,
  currentColor,
  onColorChange,
  brushSize,
  onBrushSizeChange,
  onClear,
  onCalculate,
  isCalculating,
  drawingMode,
  onToggleDrawingMode,
  canUndo,
  onUndo
}) => {
  return (
    <div className="toolbar">
      <div className="toolbar-group">
        <div className="color-picker">
          {colors.map((color) => (
            <button
              key={color}
              className={`color-option ${currentColor === color ? 'active' : ''}`}
              style={{ backgroundColor: color }}
              onClick={() => onColorChange(color)}
              aria-label={`Select ${color} color`}
            />
          ))}
        </div>
      </div>

      <div className="toolbar-group">
        <div className="brush-size-control">
          <span style={{ fontSize: '12px', color: '#999' }}>Size</span>
          <input
            type="range"
            min="1"
            max="20"
            value={brushSize}
            onChange={(e) => onBrushSizeChange(parseInt(e.target.value))}
            className="brush-size-slider"
          />
          <div className="brush-preview">
            <div
              className="brush-preview-dot"
              style={{
                width: `${Math.max(4, brushSize)}px`,
                height: `${Math.max(4, brushSize)}px`,
                backgroundColor: currentColor
              }}
            />
          </div>
        </div>
      </div>

      <div className="toolbar-group">
        <div className="drawing-mode-control">
          <button
            className={`btn btn-mode ${drawingMode === 'pen' ? 'active' : ''}`}
            onClick={onToggleDrawingMode}
            disabled={isCalculating}
            title={drawingMode === 'pen' ? 'Switch to Eraser' : 'Switch to Pen'}
          >
            {drawingMode === 'pen' ? '✏️' : '🧹'}
            <span>{drawingMode === 'pen' ? 'Pen' : 'Eraser'}</span>
          </button>
        </div>
      </div>

      <div className="toolbar-group">
        <div className="action-buttons">
          <button
            className="btn btn-undo"
            onClick={onUndo}
            disabled={!canUndo || isCalculating}
            title="Undo last action"
          >
            ↶ Undo
          </button>
          <button
            className="btn btn-clear"
            onClick={onClear}
            disabled={isCalculating}
          >
            Clear
          </button>
          <button
            className="btn btn-calculate"
            onClick={onCalculate}
            disabled={isCalculating}
          >
            {isCalculating ? 'Calculating...' : 'Calculate'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Toolbar;