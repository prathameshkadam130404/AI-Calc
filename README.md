# AI Calculator - Multi-Agent AI System

An advanced AI-powered calculator that reads and solves handwritten mathematical expressions using a multi-agent Google Gemini AI pipeline. Features intelligent answer extraction, robust error handling, and step-by-step explanations.

## 🚀 Features

### **Core Functionality**
- **Full-Page Canvas**: Draw mathematical expressions across the entire screen with proper scaling
- **Multi-Agent AI Pipeline**: Solver agent + AI answer extraction agent for maximum accuracy
- **Intelligent Answer Extraction**: AI-powered extraction with regex fallback patterns
- **Step-by-Step Explanations**: Clear, formatted mathematical explanations
- **Robust Error Handling**: Rate limiting with exponential backoff for 429/503 errors

### **User Experience**
- **Color Picker**: Choose from 8 different colors for drawing
- **Brush Size Control**: Adjustable brush size from 1-20px with live preview
- **Fixed Canvas Undo**: Proper undo functionality that preserves canvas dimensions
- **Result Modal**: Clean modal display with formatted mathematical results
- **Real-time Status**: Loading indicators and comprehensive error messages

### **Production-Ready Backend**
- **Multi-Model Fallback**: Primary and fallback Gemini models for reliability
- **Rate Limiting**: 100 requests per 15 minutes with intelligent retry logic
- **Security**: Helmet, CORS protection, input validation
- **Health Monitoring**: API health checks and comprehensive logging

## 📁 Project Structure

```
AI-Calc/
├── frontend/                 # React application
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── DrawingCanvas.js    # Full-page canvas component
│   │   │   ├── Toolbar.js          # Color picker & controls
│   │   │   ├── ResultModal.js      # Result display modal
│   │   │   └── StatusMessage.js    # Status notifications
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
├── backend/                  # Node.js Express server
│   ├── services/
│   │   └── geminiService.js        # Multi-agent Gemini AI system
│   ├── server.js                   # Express server with security middleware
│   ├── .env                        # Environment variables
│   ├── .env.example
│   └── package.json
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Google Gemini API key

### 1. Clone or Download
Download the project files to your local machine.

### 2. Backend Setup

```bash
cd backend
npm install
```

### 3. Environment Configuration
Copy the example environment file and add your API key:

```bash
cp .env.example .env
```

Edit `.env` and add your Gemini API key:
```env
GEMINI_API_KEY=your_actual_api_key_here
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 4. Frontend Setup

```bash
cd ../frontend
npm install
```

### 5. Get Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the key to your backend `.env` file

## 🚀 Running the Application

### Start Backend Server
```bash
cd backend
npm run dev        # Development with auto-reload
# or
npm start         # Production mode
```

The backend will run on http://localhost:5000

### Start Frontend Development Server
```bash
cd frontend
npm start
```

The frontend will run on http://localhost:3000

### Production Build
```bash
cd frontend
npm run build
```

## 🎨 How to Use

1. **Open the App**: Navigate to http://localhost:3000
2. **Choose Color**: Click any color in the toolbar to select drawing color
3. **Adjust Brush Size**: Use the slider to change brush thickness
4. **Draw Expression**: Write or draw your mathematical expression on the canvas
5. **Calculate**: Click "Calculate" to get AI-powered results
6. **View Result**: The answer appears in a beautiful modal
7. **Continue or Clear**: Choose to continue drawing or start fresh

## 🧮 Supported Mathematical Operations

### **Basic Arithmetic**
- **Operations**: `+`, `-`, `×`, `÷`
- **Powers**: `x²`, `x³`, `x^n`
- **Roots**: `√x`, `∛x`
- **Fractions**: `a/b`
- **Parentheses**: `(5 + 3) × 2`

### **Calculus**
- **Derivatives**: `d/dx(f(x))`, `∂f/∂x`, `f'(x)`
- **Integrals**: `∫f(x)dx`, `∫₀¹ f(x)dx`
- **Limits**: `lim x→0 f(x)`
- **Series**: `∑ₙ₌₁^∞ 1/n²`
- **Multivariable**: `∇f`, `∇²f`, `∂²f/∂x∂y`

### **Linear Algebra**
- **Matrices**: `[1,2;3,4]`, `det(A)`, `A⁻¹`
- **Eigenvalues**: `λ`, characteristic polynomial
- **Vector Operations**: `a·b`, `a×b`, `||v||`
- **Systems**: `Ax = b`

### **Differential Equations**
- **ODEs**: `y'' + py' + qy = 0`
- **PDEs**: `∂u/∂t = k∇²u`
- **Boundary Value Problems**
- **Initial Value Problems**

### **Complex Analysis**
- **Complex Numbers**: `z = a + bi`, `|z|`, `arg(z)`
- **Complex Functions**: `f(z) = z²`
- **Contour Integrals**: `∮ f(z)dz`
- **Residues**: `Res(f,z₀)`

### **Physics & Engineering**
- **Classical Mechanics**: `F = ma`, `L = T - V`
- **Electromagnetism**: `∇·E = ρ/ε₀`, `∇×B = μ₀J`
- **Quantum Mechanics**: `Ĥψ = Eψ`, `[x̂,p̂] = iℏ`
- **Thermodynamics**: `dU = TdS - PdV`
- **Wave Equations**: `∂²u/∂t² = c²∇²u`

### **Advanced Mathematics**
- **Abstract Algebra**: Groups, rings, fields
- **Number Theory**: Modular arithmetic, primes
- **Topology**: Continuous functions, homeomorphisms
- **Functional Analysis**: Banach spaces, operators
- **Differential Geometry**: Manifolds, curvature

## 🎨 Example Problems to Try

### **Calculus Examples**
- `d/dx(x³sin(x))` → `3x²sin(x) + x³cos(x)`
- `∫₀^π sin²(x)dx` → `π/2`
- `lim x→0 (sin x)/x` → `1`
- `∂/∂x(x²y + xy²)` → `2xy + y²`

### **Linear Algebra Examples**
- `det([1,2;3,4])` → `-2`
- `eigenvalues of [3,1;0,2]` → `λ₁=3, λ₂=2`
- `[1,2]·[3,4]` → `11`

### **Physics Examples**
- `E = mc²` → Energy-mass equivalence
- `F = qE + q(v×B)` → Lorentz force
- `∇²φ = 0` → Laplace equation
- `iℏ∂ψ/∂t = Ĥψ` → Schrödinger equation

### **Advanced Examples**
- `∮ z dz` around unit circle → `2πi`
- `∑ₙ₌₁^∞ 1/n²` → `π²/6`
- `Fourier transform of e^(-x²)` → Gaussian
- `solve y'' + y = 0` → `y = A cos(x) + B sin(x)`

### **Complex Numbers**
- `(3+4i)(1-2i)` → `11-2i`
- `|2+3i|` → `√13`
- `e^(iπ)` → `-1`

## 🔧 Technical Architecture

### Multi-Agent AI System
The application uses a sophisticated multi-agent pipeline powered by Google Gemini:

1. **Solver Agent** (`solverAgent`)
   - Primary: `gemini-1.5-flash` for fast, accurate solving
   - Fallback: `gemini-1.5-pro` for complex expressions
   - Handles image analysis and mathematical problem solving
   - Provides detailed step-by-step solutions

2. **Answer Extraction Agent** (`answerExtractionAgent`)
   - AI-powered intelligent answer extraction using `gemini-1.5-flash`
   - Processes solver output to extract clean final answers
   - Handles decimal precision and variable consistency
   - Fallback to simplified regex patterns when AI extraction fails

3. **Rate Limiting & Resilience**
   - Exponential backoff for 429/503 errors (1s → 2s → 4s → 8s)
   - Model fallback system for high availability
   - Comprehensive error handling and logging
   - Request timeout and retry mechanisms

### Frontend (React)
- **Canvas System**: HTML5 Canvas with device pixel ratio handling
- **Fixed Undo Functionality**: Preserves canvas dimensions during undo operations
- **State Management**: React hooks with optimized re-rendering
- **Responsive Design**: Mobile-first approach with touch support
- **API Communication**: Axios with proper error handling

### Backend (Node.js)
- **Framework**: Express.js with production-ready middleware
- **Security**: Helmet, CORS, rate limiting, input validation
- **AI Integration**: Multi-agent Gemini system with intelligent routing
- **Error Handling**: Comprehensive error management with user-friendly messages
- **Environment Config**: Secure configuration management

### API Endpoints

#### GET /api/health
Health check endpoint
```json
{
  "status": "OK",
  "message": "AI Calculator Backend is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### POST /api/calculate
Calculate mathematical expression from image using multi-agent AI system
```json
// Request
{
  "imageData": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
}

// Success Response
{
  "success": true,
  "result": "x³/3 + 2x²/2 + C",
  "explanation": "This integral uses the power rule. We increase the exponent by 1 and divide by the new exponent.\nFor x²: increase to x³, divide by 3 → x³/3\nFor 2x: increase to 2x², divide by 2 → x²\nAdd constant of integration C",
  "timestamp": "2024-01-01T00:00:00.000Z"
}

// Error Response
{
  "success": false,
  "error": "Could not interpret the mathematical expression",
  "details": "AI models unable to process the handwritten content"
}
```

## 🔒 Security & Performance Features

### **Security**
- **Rate Limiting**: 100 requests per 15 minutes per IP with exponential backoff
- **CORS Protection**: Configured for frontend domain only
- **Input Validation**: Comprehensive image data validation and sanitization
- **Error Handling**: No sensitive information leaked in error responses
- **API Key Security**: Environment-based configuration with validation
- **Security Headers**: Helmet middleware for HTTP security headers

### **Performance & Reliability**
- **Multi-Model Fallback**: Automatic failover between Gemini models
- **Intelligent Retries**: Exponential backoff for transient failures (429/503 errors)
- **Request Optimization**: Optimized payload sizes and timeout handling
- **Caching Strategy**: Efficient AI response processing
- **Memory Management**: Proper cleanup of large image data
- **Monitoring**: Health checks and comprehensive logging

## 📱 Mobile Support

- **Touch Drawing**: Full touch support for drawing on mobile devices
- **Responsive UI**: Toolbar adapts to screen size
- **Touch Events**: Proper touch event handling with preventDefault
- **Mobile Optimization**: Optimized canvas rendering for mobile

## 🚨 Troubleshooting

### Common Issues

1. **API Key Error**
   - Ensure your Gemini API key is valid and active
   - Check the `.env` file has the correct key format
   - Verify the key has access to both `gemini-1.5-flash` and `gemini-1.5-pro` models
   - Check API quotas and billing status

2. **Canvas Drawing Issues**
   - Check browser console for JavaScript errors
   - Ensure canvas has proper dimensions after undo operations
   - Try refreshing the page and clearing browser cache
   - Verify touch events work on mobile devices

3. **Backend Connection Error**
   - Verify backend is running on port 5000
   - Check CORS configuration for your frontend URL
   - Ensure all required dependencies are installed
   - Monitor backend logs for detailed error information

4. **AI Recognition Issues**
   - Write expressions clearly and at adequate size
   - Use standard mathematical notation and symbols
   - Try different colors if using light colors on light background
   - For complex expressions, break them into simpler parts

5. **Rate Limiting**
   - Wait for the exponential backoff period to complete
   - Check if you're hitting the 100 requests per 15 minutes limit
   - Monitor the retry attempts in browser network tab
   - Consider upgrading your Gemini API quota if needed

### Development Tips

- Use browser developer tools to debug canvas issues
- Check network tab for API request/response details
- Monitor backend console for detailed error logs
- Test with simple expressions first (like "2+2")

## 🌟 Advanced Features & Customization

### Multi-Agent Configuration
Modify the AI agent behavior in `backend/services/geminiService.js`:

```javascript
// Primary and fallback models
const PRIMARY_MODEL = 'gemini-1.5-flash';
const FALLBACK_MODEL = 'gemini-1.5-pro';

// Rate limiting configuration
const RATE_LIMIT_DELAYS = [1000, 2000, 4000, 8000]; // Exponential backoff

// Answer extraction prompt customization
answerExtractionAgent(solverResponse) {
  const prompt = `Your custom extraction prompt...`;
  // Customize extraction logic
}
```

### Canvas Optimization
Fine-tune canvas behavior in `frontend/src/components/DrawingCanvas.js`:

```javascript
// Device pixel ratio handling
const devicePixelRatio = window.devicePixelRatio || 1;

// Undo functionality with dimension preservation
undo() {
  // Custom undo logic that maintains canvas scaling
}
```

### Custom Color Addition
Add more colors in `App.js`:

```javascript
const colors = [
  '#007aff', '#ff3b30', '#34c759', '#ff9500',
  '#af52de', '#ffffff', '#8e8e93', '#000000',
  '#your_new_color_here'  // Add custom colors
];
```

### Enhanced Error Handling
Customize error messages and retry logic:

```javascript
// In geminiService.js
handleRateLimit(error, attempt) {
  // Custom rate limiting logic
  // Implement custom backoff strategies
}
```

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

1. Fork the project
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## 📞 Support & Troubleshooting

### **Getting Help**
If you encounter issues:

1. **Check the troubleshooting section** above for common solutions
2. **Review browser console** for frontend errors and network requests
3. **Monitor backend logs** for detailed AI processing information
4. **Verify API configuration** - ensure Gemini API key is valid with sufficient quota
5. **Test with simple expressions** like "2+2" before trying complex mathematics

### **Performance Monitoring**
- Monitor network requests in browser dev tools
- Check response times for AI processing
- Watch for rate limiting messages in console
- Verify proper fallback behavior during model switching

### **Development Debug Tips**
- Use `console.log` statements in components for state debugging
- Monitor Canvas element dimensions and drawing events
- Check AI agent responses in backend logs
- Test edge cases like very large or very small expressions