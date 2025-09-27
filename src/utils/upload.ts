import multer from 'multer';
import path from 'path';
import fs from 'fs';
import type { Request } from 'express';

// Создать папки для файлов, если не существуют
const avatarDir = path.join(process.cwd(), 'uploads', 'avatars');
const eventDir = path.join(process.cwd(), 'uploads', 'events');
const idDocDir = path.join(process.cwd(), 'uploads', 'id_docs');

if (!fs.existsSync(avatarDir)) {
  fs.mkdirSync(avatarDir, { recursive: true });
}
if (!fs.existsSync(eventDir)) {
  fs.mkdirSync(eventDir, { recursive: true });
}
if (!fs.existsSync(idDocDir)) {
  fs.mkdirSync(idDocDir, { recursive: true });
}

// Storage для аватарок
const avatarStorage = multer.diskStorage({
  destination: (_req: any, _file: any, cb: any) => {
    cb(null, avatarDir);
  },
  filename: (_req: any, file: any, cb: any) => {
    const ext = path.extname(file.originalname);
    const name = Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    cb(null, name);
  }
});

// Storage для картинок событий
const eventStorage = multer.diskStorage({
  destination: (_req: any, _file: any, cb: any) => {
    cb(null, eventDir);
  },
  filename: (_req: any, file: any, cb: any) => {
    const ext = path.extname(file.originalname);
    const name = Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    cb(null, name);
  }
});

// Storage для документов, удостоверяющих личность
const idDocStorage = multer.diskStorage({
  destination: (_req: any, _file: any, cb: any) => {
    cb(null, idDocDir);
  },
  filename: (_req: any, file: any, cb: any) => {
    const ext = path.extname(file.originalname);
    const name = Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    cb(null, name);
  }
});

const fileFilter = (
  _req: Request,
  file: any,
  cb: any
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

export function getIdDocUrl(filename: string): string {
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
  return `${baseUrl}/uploads/id_docs/${filename}`;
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

export const uploadIdDoc = multer({
  storage: idDocStorage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
}).single('idDoc');

export function deleteIdDocFile(idDocUrl: string): boolean {
  try {
    const filename = idDocUrl.split('/').pop();
    if (!filename) {
      return false;
    }

    const filePath = path.join(idDocDir, filename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }

    return false;
  } catch (error) {
    console.error('Error deleting idDoc file:', error);
    return false;
  }
}