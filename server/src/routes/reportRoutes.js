const express = require('express');
const multer = require('multer');
const { uploadReport, getReports, getReportById } = require('../controllers/reportController');
const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/upload', authenticateToken, upload.single('file'), uploadReport);
router.get('/', authenticateToken, getReports);
router.get('/:id', authenticateToken, getReportById);

module.exports = router;
