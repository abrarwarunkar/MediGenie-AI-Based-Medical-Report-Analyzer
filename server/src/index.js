const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'MediGenie Server is running' });
});

// Try to load routes one by one to see which one fails
try {
  const authRoutes = require('./routes/authRoutes');
  app.use('/api/auth', authRoutes);
  console.log('✓ Auth routes loaded');
} catch (error) {
  console.error('✗ Failed to load auth routes:', error.message);
}

try {
  const reportRoutes = require('./routes/reportRoutes');
  app.use('/api/reports', reportRoutes);
  console.log('✓ Report routes loaded');
} catch (error) {
  console.error('✗ Failed to load report routes:', error.message);
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
