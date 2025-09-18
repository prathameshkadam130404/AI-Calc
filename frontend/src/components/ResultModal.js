import React, { useState } from 'react';

const ResultModal = ({ result, onClose, onClear, onExplain }) => {
  const [explanation, setExplanation] = useState('');
  const [isExplaining, setIsExplaining] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const handleNewCalculation = () => {
    onClear();
    onClose();
  };

  const handleExplain = async () => {
    if (showExplanation) {
      setShowExplanation(false);
      return;
    }

    setIsExplaining(true);
    try {
      const explanationText = await onExplain(result);
      setExplanation(explanationText);
      setShowExplanation(true);
    } catch (error) {
      console.error('Error getting explanation:', error);
      setExplanation('Sorry, I couldn\'t generate an explanation for this problem.');
      setShowExplanation(true);
    } finally {
      setIsExplaining(false);
    }
  };

  // Format mathematical expressions for better display
  const formatMathResult = (result) => {
    if (!result) return result;
    
    // Replace common mathematical symbols with Unicode equivalents for better display
    return result
      .replace(/\*\*/g, '^')  // Replace ** with ^
      .replace(/\bpi\b/g, 'π')
      .replace(/\btheta\b/g, 'θ')
      .replace(/\balpha\b/g, 'α')
      .replace(/\bbeta\b/g, 'β')
      .replace(/\bgamma\b/g, 'γ')
      .replace(/\bdelta\b/g, 'δ')
      .replace(/\bepsilon\b/g, 'ε')
      .replace(/\blambda\b/g, 'λ')
      .replace(/\bmu\b/g, 'μ')
      .replace(/\bnu\b/g, 'ν')
      .replace(/\bomega\b/g, 'ω')
      .replace(/\bphi\b/g, 'φ')
      .replace(/\bpsi\b/g, 'ψ')
      .replace(/\bsigma\b/g, 'σ')
      .replace(/\btau\b/g, 'τ')
      .replace(/\binfinity\b/g, '∞')
      .replace(/\bintegral\b/g, '∫')
      .replace(/\bpartial\b/g, '∂')
      .replace(/\bnabla\b/g, '∇')
      .replace(/\bsum\b/g, '∑')
      .replace(/\bproduct\b/g, '∏')
      .replace(/\bsqrt\(/g, '√(')
      .replace(/\+\/-/g, '±')
      .replace(/-\/\+/g, '∓');
  };

  const isComplexResult = result && (
    result.length > 5 || // Lowered from 15 to 5
    /[∫∂∇∑∏αβγδεζηθικλμνξοπρστυφχψω]/.test(result) ||
    /[²³⁴⁵⁶⁷⁸⁹]/.test(result) || // Added superscript detection
    result.includes('sin') || result.includes('cos') || result.includes('tan') ||
    result.includes('log') || result.includes('ln') || result.includes('exp') ||
    result.includes('dx') || result.includes('dy') || result.includes('dz') ||
    result.includes('=') || result.includes('^') ||
    result.includes('/') || result.includes('√') || // Added fraction and square root
    /[a-zA-Z]/.test(result) // Any result containing variables
  );

  return (
    <div className="result-modal" onClick={onClose}>
      <div className={`result-content ${isComplexResult ? 'complex-result' : ''}`} onClick={(e) => e.stopPropagation()}>
        <h2 className="result-title">
          Result
        </h2>
        <div className={`result-value ${isComplexResult ? 'complex-math' : ''}`}>
          {formatMathResult(result)}
        </div>
        {showExplanation && (
          <div className="explanation-section">
            <h3 className="explanation-title">Step-by-Step Explanation:</h3>
            <div className="explanation-content">
              {explanation}
            </div>
          </div>
        )}
        <div className="result-actions">
          {onExplain && (
            <button 
              className={`btn btn-explain ${showExplanation ? 'active' : ''}`} 
              onClick={handleExplain}
              disabled={isExplaining}
            >
              {isExplaining ? 'Explaining...' : showExplanation ? 'Hide Explanation' : '💡 Explain'}
            </button>
          )}
          <button className="btn btn-clear" onClick={handleNewCalculation}>
            New Problem
          </button>
          <button className="btn btn-calculate" onClick={onClose}>
            Continue Drawing
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultModal;