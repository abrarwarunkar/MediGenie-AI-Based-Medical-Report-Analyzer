const axios = require('axios');

// URLs for the Python services (assuming running via Docker Compose or locally)
// If running via Docker Compose, use service names: http://summarization-service:8000
// If running locally (Node on host, Python in Docker mapped to localhost), use localhost
const SUMMARIZATION_SERVICE_URL = process.env.SUMMARIZATION_SERVICE_URL || 'http://localhost:8000';
const ANOMALY_DETECTION_SERVICE_URL = process.env.ANOMALY_DETECTION_SERVICE_URL || 'http://localhost:8001';

const summarizeText = async (text) => {
    try {
        const response = await axios.post(`${SUMMARIZATION_SERVICE_URL}/summarize`, { text });
        return response.data;
    } catch (error) {
        console.error('Summarization Service Error:', error.message);
        // Return null or throw depending on how we want to handle partial failures
        return null;
    }
};

const detectAnomalies = async (text, metrics = []) => {
    try {
        const response = await axios.post(`${ANOMALY_DETECTION_SERVICE_URL}/detect`, { text, metrics });
        return response.data;
    } catch (error) {
        console.error('Anomaly Detection Service Error:', error.message);
        return null;
    }
};

module.exports = {
    summarizeText,
    detectAnomalies,
};
