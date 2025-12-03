const { Storage } = require('@google-cloud/storage');
const vision = require('@google-cloud/vision');
const path = require('path');

// Initialize GCP clients
// Ensure GOOGLE_APPLICATION_CREDENTIALS env var is set or default auth is configured
const storage = new Storage();
const visionClient = new vision.ImageAnnotatorClient();

const bucketName = process.env.GCS_BUCKET_NAME || 'medigenie-uploads';

const uploadFileToGCS = async (file) => {
    try {
        const bucket = storage.bucket(bucketName);
        const blob = bucket.file(`${Date.now()}-${file.originalname}`);
        const blobStream = blob.createWriteStream({
            resumable: false,
        });

        return new Promise((resolve, reject) => {
            blobStream.on('error', (err) => {
                reject(err);
            });

            blobStream.on('finish', () => {
                const publicUrl = `https://storage.googleapis.com/${bucket.name}/${blob.name}`;
                resolve({
                    filename: blob.name,
                    path: publicUrl,
                    gcsUri: `gs://${bucket.name}/${blob.name}`
                });
            });

            blobStream.end(file.buffer);
        });
    } catch (error) {
        console.error('GCS Upload Error:', error);
        throw error;
    }
};

const extractTextFromImage = async (gcsUri) => {
    try {
        const [result] = await visionClient.textDetection(gcsUri);
        const detections = result.textAnnotations;
        if (!detections || detections.length === 0) {
            return '';
        }
        return detections[0].description;
    } catch (error) {
        console.error('Vision API Error:', error);
        throw error;
    }
};

// For PDFs, we would need to use asyncBatchAnnotateFiles, but for simplicity/MVP 
// we'll assume images or single-page processing for now, or handle PDF text extraction 
// via a different flow if needed. Vision API handles PDFs but it's async operation.
// We will stick to images for the "MVP" flow or simple text detection.

module.exports = {
    uploadFileToGCS,
    extractTextFromImage,
};
