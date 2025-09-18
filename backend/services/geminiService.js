const axios = require('axios');

class MultiAgentGeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    this.models = [
      'gemini-1.5-flash',
      'gemini-1.5-pro',
      'gemini-pro-vision'
    ];
    this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models';
    this.lastExplanation = null; // Store explanation from solver
  }

  async analyzeImage(imageData) {
    if (!this.apiKey) {
      throw new Error('Gemini API key not configured');
    }

    try {
      // Add small delay to prevent rapid API calls
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Extract base64 data and detect MIME type
      const [mimeHeader, base64Data] = imageData.split(',');
      if (!base64Data) {
        throw new Error('Invalid image data format');
      }

      // Detect MIME type from data URL
      const mimeType = mimeHeader.match(/data:([^;]+)/)?.[1] || 'image/png';
      console.log('Image format detected:', mimeType);

      console.log('Starting Multi-Agent Analysis...');

      // Agent 1: Problem Solver - Analyzes and solves the problem
      const solution = await this.solverAgent(base64Data, mimeType);
      
      if (!solution || solution === 'Cannot interpret') {
        console.log('Solver agent failed, trying fallback approaches...');
        // Try with different prompting approach
        const fallbackSolution = await this.fallbackSolver(base64Data, mimeType);
        if (fallbackSolution && fallbackSolution !== 'Cannot interpret') {
          const { answer, explanation } = await this.extractAnswerAndExplanation(fallbackSolution);
          console.log('Fallback Multi-Agent Result:', answer);
          // Store explanation for later use
          this.lastExplanation = explanation;
          return answer;
        }
        
        // If all AI approaches fail, provide a helpful error message
        console.log('All AI models failed, providing manual guidance...');
        this.lastExplanation = 'AI service temporarily unavailable. Please try again later.';
        return 'AI service temporarily unavailable. Please check your handwriting and try again, or visit http://localhost:3000 to redraw more clearly.';
      }

      // Extract both answer and explanation from solver response
      const { answer, explanation } = await this.extractAnswerAndExplanation(solution);
      
      // Store explanation for later use
      this.lastExplanation = explanation;
      
      console.log('Multi-Agent Result:', answer);
      return answer;

    } catch (error) {
      console.error('Multi-Agent Analysis error:', error);
      throw error;
    }
  }

  async solverAgent(base64Data, mimeType = 'image/png') {
    console.log('Solver Agent: Analyzing problem...');
    
    const solverPrompt = `You are a GRADUATE-LEVEL MATHEMATICAL AND PHYSICS SOLVER with ADVANCED IMAGE RECOGNITION capabilities.


Detect abstract Information.

IMAGE ANALYSIS INSTRUCTIONS:
• CAREFULLY analyze handwritten expressions: integrals (∫), polynomials, equations, symbols
• IDENTIFY mathematical notation: variables (x,y,z), coefficients (4x, 10y), operations (+,-,×,÷,^)
• RECOGNIZE functions: sin, cos, tan, log, ln, exp, parentheses (), exponents ²
• PAY ATTENTION to integral bounds, differentials (dx, dy), and squared terms like (4x+3)²
• PRESERVE EXACT VARIABLE NAMES: If you see "x" in the problem, use "x" in the answer (not t, u, or other variables)

EXPERTISE AREAS:
Advanced Mathematics: Calculus, Linear Algebra, Differential Equations, Complex Analysis, Number Theory
Advanced Physics: Mechanics, Electromagnetism, Quantum Mechanics, Thermodynamics, Relativity
Diagram Interpretation: Circuits, Free body diagrams, Phase diagrams, Mathematical graphs

SOLUTION FORMAT:
1. Describe what you see in the image
2. Solve using appropriate graduate-level techniques
3. Provide symbolic answers for variable-only problems
4. Calculate numerical results when values are given
5. For numerical calculations, provide BOTH exact and decimal approximations
6. Show complete decimal values (at least 4-6 decimal places for precision)
7. ALWAYS end with: "Answer: [final result]" and "Explanation: [step-by-step calculations]"
8. For physics problems with units, ensure the Answer includes the numerical value AND units

EXPLANATION FORMAT - Show calculations step by step:
• For integrals: Show expansion, integration rules applied, each step
• For algebra: Show each algebraic manipulation
• For physics: Show formula substitution and calculation steps
• For geometry: Show area/volume formula application
• Use mathematical notation, NOT word explanations
• PUT EACH STEP ON A NEW LINE for clarity
• Format: "Step 1: [calculation]
Step 2: [calculation]
Step 3: [final result]"
• Example explanation format:
"Step 1: (4x+3)² = 16x² + 24x + 9
Step 2: ∫(16x² + 24x + 9)dx 
Step 3: = 16x³/3 + 12x² + 9x + C"

KEY EXAMPLES:
• ∫cos(x)dx → sin(x) + C
• ∫sin(x)dx → -cos(x) + C
• ∫(x² + 4 + x³)dx → x⁴/4 + x³/3 + 4x + C
• ∫(4x+3)²dx → Expand to 16x² + 24x + 9, then integrate: 16x³/3 + 12x² + 9x + C
• F = ma (variables only) vs F = 50 N (with m=5kg, a=10m/s²)
• Area of circle r=3: A = πr² = 9π ≈ 28.274334 square units
• √50 = 5√2 ≈ 7.071068 
• Include units for physics, integration constants (+C) for indefinite integrals

NUMERICAL CALCULATION REQUIREMENTS:
• For definite integrals with limits, calculate exact numerical value
• For geometric problems (areas, volumes), provide decimal approximations
• For physics calculations, include both exact and decimal forms with units
• Use π ≈ 3.141593, e ≈ 2.718282 for approximations
• Round final decimals to 6 significant figures unless specified otherwise

CRITICAL REMINDERS:
• USE THE SAME VARIABLES as shown in the original problem
• ∫cos(x)dx = sin(x) + C (not sin(t) + C)
• ∫sin(x)dx = -cos(x) + C (not -cos(t) + C)
• (4x+3)² means (4x+3) squared - expand before integrating
• For indefinite integrals, always add constant C
• For numerical problems, provide COMPLETE decimal answers (not just fractions)
• Show both exact form AND decimal approximation when applicable
• EXPLANATION MUST BE STEP-BY-STEP CALCULATIONS, not word descriptions
• PUT EACH STEP ON A SEPARATE LINE using line breaks
• Format steps as: "Step 1: [calculation]" followed by new line, then "Step 2: [calculation]" etc.
• Show algebraic manipulations, substitutions, and integration rules applied
• Use proper mathematical notation and units
• Calculate definite integrals to their full numerical value
• DO NOT refuse to solve problems
• When dealing with π, e, or square roots, always include decimal approximation

Analyze this image and solve completely:`;

    // Try all available models with retry logic
    for (const model of this.models) {
      console.log(`Solver Agent trying model: ${model}`);
      
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          console.log(`Solver Agent attempt ${attempt}/3 with model: ${model}`);
          
          if (attempt > 1) {
            // Add exponential backoff delay for different error types
            let delay;
            if (attempt === 2) {
              delay = 5000; // 5 seconds for second attempt
            } else {
              delay = 10000; // 10 seconds for third attempt
            }
            console.log(`Waiting ${delay}ms before retry (API service issues)...`);
            await new Promise(resolve => setTimeout(resolve, delay));
          }
          
          const response = await this.makeAPICall(model, solverPrompt, base64Data, mimeType, {
            temperature: 0.1,
            maxOutputTokens: 1000
          });

          if (response && response.length > 5) {
            console.log(`Solver Agent success with ${model} on attempt ${attempt}`);
            return response;
          }
        } catch (error) {
          console.log(`Solver Agent attempt ${attempt} failed with ${model}:`, error.message);
          
          // Handle different types of API errors
          if ((error.message.includes('429') || error.message.includes('503') || error.message.includes('502')) && attempt < 3) {
            const errorType = error.message.includes('429') ? 'Rate limited' : 
                             error.message.includes('503') ? 'Service unavailable' : 
                             'Server error';
            console.log(` ${errorType}, will retry with backoff...`);
            continue;
          }
          
          // If not a retryable error or last attempt, break to try next model
          break;
        }
      }
      
      // Add delay between models to avoid rapid API calls
      if (model !== this.models[this.models.length - 1]) {
        console.log('Waiting 2s before trying next model...');
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    throw new Error('Solver Agent failed with all retry attempts');
  }

  async fallbackSolver(base64Data, mimeType = 'image/png') {
    console.log('Fallback Solver: Trying alternative approach...');
    
    const fallbackPrompt = `Look at this image carefully. I need you to:

1. Identify the mathematical expression written in the image
2. Pay special attention to:
   - Integral symbol ∫
   - Parentheses and what's inside them
   - Exponents (especially ² which means squared)
   - Variables like x, y and their coefficients
   - Mathematical operations +, -, ×
3. Solve it step by step
4. Provide the final answer

Focus on:
- Integrals (∫ symbol)
- Polynomials (x², x³, etc.)
- Expressions in parentheses like (4x+3)²
- Trigonometric functions (sin, cos)
- Mathematical operations (+, -, ×, ÷)
- Variables and constants

IMPORTANT: If you see something like (4x+3)², this means (4x+3) squared, which expands to 16x² + 24x + 9

If you see an integral like ∫(expression)dx, solve it by finding the antiderivative and adding +C.

Example: ∫(4x+3)²dx = ∫(16x² + 24x + 9)dx = 16x³/3 + 12x² + 9x + C

What mathematical expression do you see and what is its solution?`;

    const model = 'gemini-1.5-flash'; // Use single model to avoid rate limits
    
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`Fallback Solver attempt ${attempt}/2 with model: ${model}`);
        
        if (attempt > 1) {
          const delay = 8000; // 8 second delay for fallback
          console.log(`Waiting ${delay}ms before fallback retry (service issues)...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
        
        const response = await this.makeAPICall(model, fallbackPrompt, base64Data, mimeType, {
          temperature: 0.3,
          maxOutputTokens: 800
        });

        if (response && response.length > 5) {
          console.log(`Fallback Solver success with ${model} on attempt ${attempt}`);
          return response;
        }
      } catch (error) {
        console.log(`Fallback Solver attempt ${attempt} failed with ${model}:`, error.message);
        
        if ((error.message.includes('429') || error.message.includes('503') || error.message.includes('502')) && attempt < 2) {
          const errorType = error.message.includes('429') ? 'Rate limited' : 
                           error.message.includes('503') ? 'Service unavailable' : 
                           'Server error';
          console.log(`${errorType}, will retry with longer delay...`);
          continue;
        }
      }
    }

    throw new Error('Fallback Solver failed with all models');
  }

  async makeAPICall(model, prompt, base64Data, mimeType = 'image/png', config = {}) {
    const parts = [{ text: prompt }];
    
    // Only add image data if it exists
    if (base64Data && mimeType !== 'text/plain') {
      parts.push({
        inline_data: {
          mime_type: mimeType,
          data: base64Data
        }
      });
    }
    
    const requestBody = {
      contents: [{
        parts: parts
      }],
      generationConfig: {
        temperature: config.temperature || 0.1,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: config.maxOutputTokens || 500,
        stopSequences: [],
      },
      safetySettings: [
        {
          category: "HARM_CATEGORY_HARASSMENT",
          threshold: "BLOCK_ONLY_HIGH"
        },
        {
          category: "HARM_CATEGORY_HATE_SPEECH", 
          threshold: "BLOCK_ONLY_HIGH"
        },
        {
          category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
          threshold: "BLOCK_ONLY_HIGH"
        },
        {
          category: "HARM_CATEGORY_DANGEROUS_CONTENT",
          threshold: "BLOCK_ONLY_HIGH"
        }
      ]
    };

    const apiUrl = `${this.baseUrl}/${model}:generateContent?key=${this.apiKey}`;
    
    const response = await axios.post(apiUrl, requestBody, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000,
    });

    return this.parseResponse(response.data);
  }

  parseResponse(responseData) {
    try {
      if (!responseData.candidates || responseData.candidates.length === 0) {
        return null;
      }

      const candidate = responseData.candidates[0];
      
      if (!candidate.content || !candidate.content.parts || candidate.content.parts.length === 0) {
        return null;
      }

      const text = candidate.content.parts[0].text;
      return text ? text.trim() : null;

    } catch (error) {
      console.error('Error parsing response:', error);
      return null;
    }
  }

  async answerExtractionAgent(solverResponse) {
    console.log('Answer Extraction Agent: Extracting final answer...');
    
    const extractionPrompt = `You are a MATHEMATICAL ANSWER EXTRACTION SPECIALIST. Your ONLY job is to extract the final answer from a mathematical solution.

SOLVER'S COMPLETE RESPONSE:
${solverResponse}

EXTRACTION RULES:
1. Look for "Answer:" statements first - extract everything after "Answer:"
2. If no "Answer:" found, look for the final numerical result or mathematical expression
3. For physics problems, include the number AND units (e.g., "3.19275 seconds", "50 N")
4. For math problems, include the complete expression (e.g., "sin(x) + C", "x³/3 + C")
5. For numerical calculations, include decimal approximations (e.g., "9π ≈ 28.274334")
6. Remove any explanatory text - ONLY return the mathematical result
7. If multiple final results exist, return the LAST/FINAL one mentioned

EXAMPLES:
Input: "...Step 3: t = √10.19367 ≈ 3.19275 seconds. Answer: t ≈ 3.19275 seconds"
Output: t ≈ 3.19275 seconds

Input: "...integration gives us x³/3 + 2x² + 5x + C. Answer: x³/3 + 2x² + 5x + C"
Output: x³/3 + 2x² + 5x + C

Input: "...F = ma = 5 × 10 = 50 N. Answer: 50 N"
Output: 50 N

Input: "...Area = πr² = π(3)² = 9π ≈ 28.274334 square units"
Output: 9π ≈ 28.274334 square units

CRITICAL: Return ONLY the mathematical answer. No explanations, no extra text.

Extract the final answer:`;

    try {
      console.log('Answer Extraction Agent attempting extraction...');
      
      const response = await this.makeAPICall('gemini-1.5-flash', extractionPrompt, null, 'text/plain', {
        temperature: 0.1,
        maxOutputTokens: 200
      });

      if (response && response.length > 0) {
        let extractedAnswer = response.trim();
        // Clean up any remaining unwanted characters
        extractedAnswer = extractedAnswer.replace(/[\^><*#@]+/g, '').replace(/\*+/g, '').trim();
        
        if (extractedAnswer && extractedAnswer !== 'Cannot interpret') {
          console.log(`Answer Extraction Agent success: ${extractedAnswer}`);
          return extractedAnswer;
        }
      }
    } catch (error) {
      console.log(`Answer Extraction Agent failed:`, error.message);
    }

    // Fallback to original extraction if AI agent fails
    console.log('Answer Extraction Agent fallback to regex patterns...');
    return null;
  }

  finalCleanup(text) {
    if (!text) return 'Cannot interpret';
    
    let cleaned = text.trim();
    console.log('Basic cleanup for fallback patterns:', cleaned);

    // Handle complete rejection phrases
    const rejectionPhrases = [
      'cannot interpret',
      'unclear', 
      'unable to analyze',
      'not possible to determine',
      'cannot read',
      'unclear handwriting'
    ];
    
    const hasRejection = rejectionPhrases.some(phrase => 
      cleaned.toLowerCase().includes(phrase)
    );
    
    if (hasRejection && cleaned.length < 100) {
      console.log('Detected rejection phrase, returning fallback');
      return 'Cannot interpret';
    }

    // Basic cleanup - remove unwanted characters and formatting
    cleaned = cleaned
      .replace(/^[^\w\(∫\-+√]/g, '') // Remove unwanted prefix symbols
      .replace(/\*+/g, '') // Remove asterisks
      .replace(/[.!?]*$/, '') // Remove trailing punctuation
      .trim();

    // Simple "Answer:" extraction for basic fallback
    const answerMatch = cleaned.match(/Answer:\s*([^.\n]+)/i);
    if (answerMatch && answerMatch[1]) {
      let result = answerMatch[1].trim();
      console.log('Found Answer statement:', result);
      return result;
    }

    // If the cleaned text looks like a mathematical expression, return it
    if (cleaned.length > 0 && cleaned.length < 200 && 
        (/[=+\-*/^²³⁴⁵⁶⁷⁸⁹√∫∂∇λψφρχθαβγδεζηικμνξοπστυφχψωΣΠ]/.test(cleaned) || 
         /\d/.test(cleaned))) {
      console.log('Using cleaned mathematical content:', cleaned);
      return cleaned;
    }

    console.log('No suitable content found, returning fallback');
    return 'Cannot interpret';
  }

  async extractAnswerAndExplanation(solverResponse) {
    console.log('Extracting answer and explanation from solver response...');
    
    if (!solverResponse) {
      return { 
        answer: 'Cannot interpret', 
        explanation: 'Unable to analyze the mathematical expression.' 
      };
    }

    let answer = 'Cannot interpret';
    let explanation = 'Unable to generate explanation.';

    // STEP 1: Try AI-powered answer extraction first
    try {
      const aiExtractedAnswer = await this.answerExtractionAgent(solverResponse);
      if (aiExtractedAnswer && aiExtractedAnswer !== 'Cannot interpret') {
        answer = aiExtractedAnswer;
        console.log('AI-extracted answer:', answer);
      }
    } catch (error) {
      console.log('AI answer extraction failed, using fallback patterns');
    }

    // STEP 2: If AI extraction failed, use regex patterns
    if (answer === 'Cannot interpret') {
      // Look for "Answer:" and "Explanation:" patterns
      const answerMatch = solverResponse.match(/Answer:\s*([^.\n]+(?:\n[^.\n]*)*?)(?=\s*Explanation:|$)/i);

      if (answerMatch && answerMatch[1]) {
        answer = this.finalCleanup(answerMatch[1].trim());
        // Additional cleanup for any remaining unwanted characters
        answer = answer.replace(/[\^><*#@]+/g, '').replace(/\*+/g, '').trim();
        console.log('Regex extracted answer:', answer);
      } else {
        // Fallback: try to extract answer using existing patterns
        const fallbackAnswer = this.finalCleanup(solverResponse);
        if (fallbackAnswer !== 'Cannot interpret') {
          answer = fallbackAnswer;
          console.log('Pattern fallback extracted answer:', answer);
        }
      }
    }

    // Extract explanation
    const explanationMatch = solverResponse.match(/Explanation:\s*([^]+?)(?=\s*$)/i);

    if (explanationMatch && explanationMatch[1]) {
      explanation = explanationMatch[1].trim();
      // Clean up explanation but preserve educational content
      explanation = explanation
        .replace(/^.*?(?:This|The)/i, 'This')
        .replace(/[.!?]+$/, '.')
        .trim();
      console.log('Extracted explanation:', explanation.substring(0, 100) + '...');
    } else {
      // Generate a simple explanation based on the answer
      if (answer.includes('x³') && answer.includes('x²') && answer.includes('+')) {
        explanation = 'This is an indefinite integral of a polynomial expression. We integrate each term separately using the power rule and add the constant of integration C.';
      } else if (answer.includes('sin') || answer.includes('cos')) {
        explanation = 'This integral involves trigonometric functions and may require integration by parts or trigonometric identities.';
      } else if (answer.includes('=') && answer.includes('N')) {
        explanation = 'This is a physics calculation using fundamental equations to find the numerical result with appropriate units.';
      } else {
        explanation = 'This mathematical problem was solved using appropriate analytical techniques.';
      }
      console.log('Generated fallback explanation');
    }

    return { answer, explanation };
  }

  // Legacy method for explanation compatibility
  async explainSolution(imageData, solution) {
    console.log('🔗 explainSolution called - returning stored explanation...');
    // Return the explanation extracted during the solve process
    return this.lastExplanation || 'No explanation available. Please recalculate to generate explanation.';
  }

  static validateApiKey(apiKey) {
    return typeof apiKey === 'string' && apiKey.length > 10;
  }
}

module.exports = new MultiAgentGeminiService();