const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const geminiService = require('./services/geminiService');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'AI Calculator Backend is running',
    timestamp: new Date().toISOString()
  });
});

// Calculate endpoint
app.post('/api/calculate', async (req, res) => {
  try {
    const { imageData } = req.body;

    if (!imageData) {
      return res.status(400).json({
        success: false,
        error: 'No image data provided'
      });
    }

    // Validate image data format
    if (!imageData.startsWith('data:image/')) {
      return res.status(400).json({
        success: false,
        error: 'Invalid image data format'
      });
    }

    console.log('Processing calculation request...');
    
    const result = await geminiService.analyzeImage(imageData);
    
    if (result) {
      res.json({
        success: true,
        result: result,
        timestamp: new Date().toISOString()
      });
    } else {
      res.status(422).json({
        success: false,
        error: 'Could not interpret the mathematical expression'
      });
    }

  } catch (error) {
    console.error('Calculation error:', error);
    
    if (error.message.includes('API key')) {
      res.status(401).json({
        success: false,
        error: 'Invalid or missing API key'
      });
    } else if (error.message.includes('rate limit')) {
      res.status(429).json({
        success: false,
        error: 'Rate limit exceeded. Please try again later.'
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Internal server error while processing the image'
      });
    }
  }
});

// Explain endpoint
app.post('/api/explain', async (req, res) => {
  try {
    const { imageData, solution } = req.body;

    if (!imageData || !solution) {
      return res.status(400).json({
        success: false,
        error: 'Image data and solution are required'
      });
    }

    // Validate image data format
    if (!imageData.startsWith('data:image/')) {
      return res.status(400).json({
        success: false,
        error: 'Invalid image data format'
      });
    }

    console.log('Processing explanation request for solution:', solution);
    
    const explanation = await geminiService.explainSolution(imageData, solution);
    
    if (explanation) {
      res.json({
        success: true,
        explanation: explanation,
        timestamp: new Date().toISOString()
      });
    } else {
      res.status(422).json({
        success: false,
        error: 'Could not generate explanation'
      });
    }

  } catch (error) {
    console.error('Explanation error:', error);
    
    if (error.message.includes('API key')) {
      res.status(401).json({
        success: false,
        error: 'Invalid or missing API key'
      });
    } else if (error.message.includes('rate limit')) {
      res.status(429).json({
        success: false,
        error: 'Rate limit exceeded. Please try again later.'
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Internal server error while generating explanation'
      });
    }
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`AI Calculator Backend running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  
  // Check if Gemini API key is configured
  if (!process.env.GEMINI_API_KEY) {
    console.warn('⚠️  Warning: GEMINI_API_KEY not found in environment variables');
    console.warn('   Please add your Gemini API key to the .env file');
  } else {
    console.log('✅ Gemini API key configured');
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

module.exports = app;