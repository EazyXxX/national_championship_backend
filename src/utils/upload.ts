import multer, { FileFilterCallback } from 'multer';
import path from 'path';
import fs from 'fs';
import type { Request } from 'express';

// Создать папки для файлов, если не существуют
const avatarDir = path.join(process.cwd(), 'uploads', 'avatars');
const eventDir = path.join(process.cwd(), 'uploads', 'events');

if (!fs.existsSync(avatarDir)) {
  fs.mkdirSync(avatarDir, { recursive: true });
}
if (!fs.existsSync(eventDir)) {
  fs.mkdirSync(eventDir, { recursive: true });
}

// Storage для аватарок
const avatarStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, avatarDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    cb(null, name);
  }
});

// Storage для картинок событий
const eventStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, eventDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    cb(null, name);
  }
});

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'));
  }
};

export const uploadAvatar = multer({
  storage: avatarStorage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
}).single('avatar');

export const uploadEventImage = multer({
  storage: eventStorage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
}).single('eventImage');

export const uploadMultipleEventImages = multer({
  storage: eventStorage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
}).array('eventImages', 5); // Максимум 5 файлов

// Универсальная загрузка изображений событий (принимает любое имя поля)
export const uploadEventImageAny = multer({
  storage: eventStorage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
}).any();

export function getAvatarUrl(filename: string): string {
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
  return `${baseUrl}/uploads/avatars/${filename}`;
}

export function getEventImageUrl(filename: string): string {
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
  return `${baseUrl}/uploads/events/${filename}`;
}

export function deleteAvatarFile(avatarUrl: string): boolean {
  try {
    // Извлекаем имя файла из URL
    const filename = avatarUrl.split('/').pop();
    if (!filename) {
      return false;
    }
    
    const filePath = path.join(avatarDir, filename);
    
    // Проверяем, существует ли файл
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Error deleting avatar file:', error);
    return false;
  }
} 