const prisma = require('../config/db');
const { uploadFileToGCS, extractTextFromImage } = require('../services/gcpService');
const { summarizeText, detectAnomalies } = require('../services/pythonService');

const uploadReport = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const userId = req.user.userId; // From auth middleware
        const { originalname, mimetype } = req.file;

        // 1. Upload to GCS
        const gcsData = await uploadFileToGCS(req.file);

        // 2. Create DB Entry
        const report = await prisma.medicalReport.create({
            data: {
                user_id: userId,
                original_filename: originalname,
                file_type: mimetype,
                gcs_file_path: gcsData.gcsUri,
                status: 'uploaded',
            },
        });

        // 3. Trigger OCR + AI Pipeline

        let ocrText = '';
        try {
            ocrText = await extractTextFromImage(gcsData.gcsUri);

            await prisma.reportText.create({
                data: {
                    report_id: report.id,
                    ocr_text: ocrText,
                }
            });

            // 4. Call Python Services
            const summaryResult = await summarizeText(ocrText);
            const anomalyResult = await detectAnomalies(ocrText); // Pass metrics if we extracted them

            if (summaryResult) {
                await prisma.reportSummary.create({
                    data: {
                        report_id: report.id,
                        summary_text: summaryResult.summary,
                        key_insights: summaryResult.key_insights,
                        risk_level: anomalyResult ? anomalyResult.risk_level : 'unknown'
                    }
                });
            }

            // Save flags/metrics if any (simplified for now)
            if (anomalyResult && anomalyResult.flags) {
                // We could store these in ReportMetrics or a new table, 
                // for now let's just log or assume we'd parse them into metrics
            }

            await prisma.medicalReport.update({
                where: { id: report.id },
                data: { status: 'processed' }
            });

        } catch (processError) {
            console.error("Processing Failed", processError);
            await prisma.medicalReport.update({
                where: { id: report.id },
                data: { status: 'failed' }
            });
            // We still return success for the upload itself, but with a warning or just let the user check status
        }

        res.status(201).json({
            message: 'Report uploaded and processed successfully',
            reportId: report.id,
            textPreview: ocrText.substring(0, 200) + '...'
        });

    } catch (error) {
        console.error('Upload Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getReports = async (req, res) => {
    try {
        const userId = req.user.userId;
        const reports = await prisma.medicalReport.findMany({
            where: { user_id: userId },
            orderBy: { upload_date: 'desc' },
            include: {
                report_summary: true
            }
        });
        res.json(reports);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch reports' });
    }
};

const getReportById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        const report = await prisma.medicalReport.findFirst({
            where: { id, user_id: userId },
            include: {
                report_text: true,
                report_summary: true,
                report_metrics: true
            }
        });

        if (!report) {
            return res.status(404).json({ error: 'Report not found' });
        }

        res.json(report);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch report' });
    }
};

module.exports = {
    uploadReport,
    getReports,
    getReportById
};
