import express from 'express';
import { uploadAvatar, uploadEventImage, getAvatarUrl, getEventImageUrl } from '../utils/upload';

const router = express.Router();

// Загрузка аватарки пользователя
router.post('/avatar', (req, res) => {
  uploadAvatar(req, res, function (err) {
    if (err) {
      if (err.message === 'Only image files are allowed!') {
        return res.status(400).json({ error: 'Only image files are allowed!' });
      }
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File too large. Max 5MB.' });
      }
      return res.status(500).json({ error: 'Upload failed', details: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const url = getAvatarUrl(req.file.filename);
    res.json({ success: true, url, filename: req.file.filename });
  });
});

// Загрузка картинки события
router.post('/event-image', (req, res) => {
  uploadEventImage(req, res, function (err) {
    if (err) {
      if (err.message === 'Only image files are allowed!') {
        return res.status(400).json({ error: 'Only image files are allowed!' });
      }
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File too large. Max 5MB.' });
      }
      return res.status(500).json({ error: 'Upload failed', details: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const url = getEventImageUrl(req.file.filename);
    res.json({ success: true, url, filename: req.file.filename });
  });
});

export default router;
