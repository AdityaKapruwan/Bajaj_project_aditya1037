require('dotenv').config();
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const OFFICIAL_EMAIL = process.env.OFFICIAL_EMAIL || 'your.name@chitkara.edu.in';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

const app = express();
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use(express.json({ limit: '10kb' }));
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      is_success: false,
      official_email: OFFICIAL_EMAIL,
      error: 'Invalid JSON body',
    });
  }
  next(err);
});

const VALID_KEYS = ['fibonacci', 'prime', 'lcm', 'hcf', 'AI'];

// --- Helpers ---
function isInteger(x) {
  return Number.isInteger(x) && !Number.isNaN(x);
}

function fibonacci(n) {
  if (n <= 0) return [];
  const out = [0];
  if (n === 1) return out;
  out.push(1);
  for (let i = 2; i < n; i++) {
    out.push(out[i - 1] + out[i - 2]);
  }
  return out;
}

function isPrime(num) {
  if (num < 2 || !Number.isInteger(num)) return false;
  if (num === 2) return true;
  if (num % 2 === 0) return false;
  for (let d = 3; d * d <= num; d += 2) {
    if (num % d === 0) return false;
  }
  return true;
}

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  if (b === 0) return a;
  return gcd(b, a % b);
}

function lcmOfTwo(a, b) {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a * b) / gcd(a, b);
}

function lcmOfArray(arr) {
  if (arr.length === 0) return 0;
  let result = arr[0];
  for (let i = 1; i < arr.length; i++) {
    result = lcmOfTwo(result, arr[i]);
  }
  return result;
}

function hcfOfArray(arr) {
  if (arr.length === 0) return 0;
  let result = arr[0];
  for (let i = 1; i < arr.length; i++) {
    result = gcd(result, arr[i]);
  }
  return result;
}

async function getSingleWordAIAnswer(question) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
    throw new Error('GEMINI_API_KEY is not configured');
  }
  const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  const prompt = `Answer the following question with exactly ONE word (or a short proper noun if needed, e.g. a city name). No explanation. Only the answer.\n\nQuestion: ${question}`;
  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = (response.text() || '').trim();
  const singleWord = text.split(/\s+/)[0] || text;
  return singleWord;
}

// --- GET /health ---
app.get('/health', (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL,
  });
});

// --- POST /bfhl ---
app.post('/bfhl', async (req, res) => {
  try {
    const body = req.body;
    if (!body || typeof body !== 'object') {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: 'Invalid request body',
      });
    }

    const presentKeys = VALID_KEYS.filter((k) => body[k] !== undefined && body[k] !== null);
    if (presentKeys.length === 0) {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: 'Exactly one of fibonacci, prime, lcm, hcf, AI is required',
      });
    }
    if (presentKeys.length > 1) {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: 'Only one of fibonacci, prime, lcm, hcf, AI is allowed per request',
      });
    }

    const key = presentKeys[0];
    let data;

    if (key === 'fibonacci') {
      const val = body.fibonacci;
      if (!isInteger(val) || val < 1 || val > 100) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'fibonacci must be an integer between 1 and 100',
        });
      }
      data = fibonacci(val);
    } else if (key === 'prime') {
      const val = body.prime;
      if (!Array.isArray(val)) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'prime must be an array of integers',
        });
      }
      const nums = val.filter((x) => isInteger(x) && x >= 0);
      if (nums.length !== val.length) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'prime array must contain only non-negative integers',
        });
      }
      if (val.length > 100) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'prime array size must be at most 100',
        });
      }
      data = val.filter((n) => isPrime(n));
    } else if (key === 'lcm') {
      const val = body.lcm;
      if (!Array.isArray(val) || val.length < 2) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'lcm must be an array of at least 2 integers',
        });
      }
      const nums = val.filter((x) => isInteger(x) && x > 0);
      if (nums.length !== val.length) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'lcm array must contain only positive integers',
        });
      }
      if (val.length > 50) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'lcm array size must be at most 50',
        });
      }
      data = lcmOfArray(val);
    } else if (key === 'hcf') {
      const val = body.hcf;
      if (!Array.isArray(val) || val.length < 2) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'hcf must be an array of at least 2 integers',
        });
      }
      const nums = val.filter((x) => isInteger(x) && x !== 0);
      if (nums.length !== val.length) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'hcf array must contain only non-zero integers',
        });
      }
      if (val.length > 50) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'hcf array size must be at most 50',
        });
      }
      data = hcfOfArray(val);
    } else if (key === 'AI') {
      const question = body.AI;
      if (typeof question !== 'string') {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'AI must be a string (question)',
        });
      }
      const trimmed = question.trim();
      if (trimmed.length === 0) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'AI question cannot be empty',
        });
      }
      if (trimmed.length > 500) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'AI question length must be at most 500 characters',
        });
      }
      try {
        data = await getSingleWordAIAnswer(trimmed);
      } catch (aiErr) {
        return res.status(503).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'AI service unavailable. Check GEMINI_API_KEY.',
        });
      }
    }

    return res.status(200).json({
      is_success: true,
      official_email: OFFICIAL_EMAIL,
      data,
    });
  } catch (err) {
    return res.status(500).json({
      is_success: false,
      official_email: OFFICIAL_EMAIL,
      error: 'Internal server error',
    });
  }
});

app.use((req, res) => {
  res.status(404).json({
    is_success: false,
    official_email: OFFICIAL_EMAIL,
    error: 'Not found',
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
