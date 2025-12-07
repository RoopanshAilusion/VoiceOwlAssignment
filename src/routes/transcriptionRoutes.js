const { Router } = require('express');
const { TranscriptionController } = require('../controllers/transcriptionController');

const router = Router();

router.post('/transcription', TranscriptionController.createTranscription);
router.post('/azure-transcription', TranscriptionController.createAzureTranscription);
router.get('/transcriptions', TranscriptionController.getTranscriptions);

module.exports = router;


