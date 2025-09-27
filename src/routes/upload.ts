import express from 'express';
import { uploadAvatar, uploadEventImage, uploadMultipleEventImages, uploadEventImageAny, getAvatarUrl, getEventImageUrl, uploadIdDoc, getIdDocUrl } from '../utils/upload';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// Загрузка аватарки пользователя
router.post('/avatar', (req, res) => {
  uploadAvatar(req as any, res as any, function (err: any) {
    if (err) {
      if (err.message === 'Only image files are allowed!') {
        return res.status(400).json({ error: 'Only image files are allowed!' });
      }
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File too large. Max 5MB.' });
      }
      return res.status(500).json({ error: 'Upload failed', details: err.message });
    }
    if (!(req as any).file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const url = getAvatarUrl((req as any).file.filename);
    res.json({ success: true, url, filename: (req as any).file.filename });
  });
});

// Загрузка картинки события
router.post('/event-image', (req, res) => {
  uploadEventImage(req as any, res as any, function (err: any) {
    if (err) {
      if (err.message === 'Only image files are allowed!') {
        return res.status(400).json({ error: 'Only image files are allowed!' });
      }
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File too large. Max 5MB.' });
      }
      return res.status(500).json({ error: 'Upload failed', details: err.message });
    }
    if (!(req as any).file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const url = getEventImageUrl((req as any).file.filename);
    res.json({ success: true, url, filename: (req as any).file.filename });
  });
});

// Загрузка документа, удостоверяющего личность (паспорт/свидетельство о рождении)
router.post('/id-doc', (req, res) => {
  uploadIdDoc(req as any, res as any, function (err: any) {
    if (err) {
      if ((err as any).message === 'Only image files are allowed!') {
        return res.status(400).json({ error: 'Only image files are allowed!' });
      }
      if ((err as any).code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File too large. Max 5MB.' });
      }
      return res.status(500).json({ error: 'Upload failed', details: (err as Error).message });
    }
    if (!(req as any).file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const url = getIdDocUrl(((req as any).file as any).filename);
    res.json({ success: true, url, filename: ((req as any).file as any).filename });
  });
});

// Загрузка множественных изображений событий (для совместимости с фронтендом)
router.post('/images/event', (req, res) => {
  uploadEventImageAny(req as any, res as any, function (err: any) {
    if (err) {
      if (err.message === 'Only image files are allowed!') {
        return res.status(400).json({ error: 'Only image files are allowed!' });
      }
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File too large. Max 5MB.' });
      }
      return res.status(500).json({ error: 'Upload failed', details: err.message });
    }
    
    if (!(req as any).files || ((req as any).files as any[]).length === 0) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const urls = ((req as any).files as any[]).map((file: any) => getEventImageUrl(file.filename));
    res.json({ urls });
  });
});

// Загрузка множественных изображений событий за один запрос
router.post('/images/events', (req, res) => {
  uploadMultipleEventImages(req as any, res as any, function (err: any) {
    if (err) {
      if (err.message === 'Only image files are allowed!') {
        return res.status(400).json({ error: 'Only image files are allowed!' });
      }
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File too large. Max 5MB.' });
      }
      return res.status(500).json({ error: 'Upload failed', details: err.message });
    }
    if (!(req as any).files || ((req as any).files as any[]).length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }
    const urls = ((req as any).files as any[]).map((file: any) => getEventImageUrl(file.filename));
    res.json({ urls });
  });
});

// Карусель изображений события
router.get('/event/:eventId/carousel', async (req, res) => {
  try {
    const { eventId } = req.params;
    
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        images: true,
      },
    });

    if (!event) {
      return res.status(404).send(`
        <html>
          <head><title>Событие не найдено</title></head>
          <body>
            <h1>Событие не найдено</h1>
            <p>Событие с ID ${eventId} не существует.</p>
          </body>
        </html>
      `);
    }

    if (!event.images || event.images.length === 0) {
      return res.status(404).send(`
        <html>
          <head><title>Нет изображений</title></head>
          <body>
            <h1>Нет изображений</h1>
            <p>У события "${event.title}" нет загруженных изображений.</p>
          </body>
        </html>
      `);
    }

    const carouselHTML = `
      <!DOCTYPE html>
      <html lang="ru">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Карусель изображений - ${event.title}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: Arial, sans-serif;
            background: #f5f5f5;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            padding: 20px;
          }
          
          .carousel-container {
            max-width: 800px;
            width: 100%;
            background: white;
            border-radius: 10px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
            overflow: hidden;
          }
          
          .carousel-header {
            background: #2c3e50;
            color: white;
            padding: 20px;
            text-align: center;
          }
          
          .carousel-header h1 {
            font-size: 24px;
            margin-bottom: 5px;
          }
          
          .carousel-header p {
            opacity: 0.8;
            font-size: 14px;
          }
          
          .carousel {
            position: relative;
            height: 400px;
            overflow: hidden;
          }
          
          .carousel-inner {
            display: flex;
            transition: transform 0.5s ease-in-out;
            height: 100%;
          }
          
          .carousel-item {
            min-width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f8f9fa;
          }
          
          .carousel-item img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
            border-radius: 5px;
          }
          
          .carousel-controls {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 20px;
            background: #f8f9fa;
          }
          
          .carousel-btn {
            background: #3498db;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            transition: background 0.3s;
          }
          
          .carousel-btn:hover {
            background: #2980b9;
          }
          
          .carousel-btn:disabled {
            background: #bdc3c7;
            cursor: not-allowed;
          }
          
          .carousel-indicators {
            display: flex;
            gap: 10px;
            justify-content: center;
            flex: 1;
          }
          
          .indicator {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background: #bdc3c7;
            cursor: pointer;
            transition: background 0.3s;
          }
          
          .indicator.active {
            background: #3498db;
          }
          
          .carousel-counter {
            color: #7f8c8d;
            font-size: 14px;
          }
          
          @media (max-width: 600px) {
            .carousel {
              height: 300px;
            }
            
            .carousel-header h1 {
              font-size: 20px;
            }
            
            .carousel-controls {
              flex-direction: column;
              gap: 15px;
            }
          }
        </style>
      </head>
      <body>
        <div class="carousel-container">
          <div class="carousel-header">
            <h1>${event.title}</h1>
            <p>Просмотр изображений события</p>
          </div>
          
          <div class="carousel">
            <div class="carousel-inner" id="carouselInner">
              ${event.images.map((image, index) => `
                <div class="carousel-item">
                  <img src="${image.imageUrl}" alt="Изображение ${index + 1}" loading="lazy">
                </div>
              `).join('')}
            </div>
          </div>
          
          <div class="carousel-controls">
            <button class="carousel-btn" id="prevBtn" onclick="prevSlide()">← Назад</button>
            
            <div class="carousel-indicators" id="indicators">
              ${event.images.map((_, index) => `
                <div class="indicator ${index === 0 ? 'active' : ''}" onclick="goToSlide(${index})"></div>
              `).join('')}
            </div>
            
            <div class="carousel-counter">
              <span id="currentSlide">1</span> / <span id="totalSlides">${event.images.length}</span>
            </div>
            
            <button class="carousel-btn" id="nextBtn" onclick="nextSlide()">Вперед →</button>
          </div>
        </div>

        <script>
          let currentSlide = 0;
          const totalSlides = ${event.images.length};
          const carouselInner = document.getElementById('carouselInner');
          const indicators = document.querySelectorAll('.indicator');
          const currentSlideSpan = document.getElementById('currentSlide');
          const prevBtn = document.getElementById('prevBtn');
          const nextBtn = document.getElementById('nextBtn');

          function updateCarousel() {
            carouselInner.style.transform = \`translateX(-\${currentSlide * 100}%)\`;
            
            // Обновляем индикаторы
            indicators.forEach((indicator, index) => {
              indicator.classList.toggle('active', index === currentSlide);
            });
            
            // Обновляем счетчик
            currentSlideSpan.textContent = currentSlide + 1;
            
            // Обновляем кнопки
            prevBtn.disabled = currentSlide === 0;
            nextBtn.disabled = currentSlide === totalSlides - 1;
          }

          function nextSlide() {
            if (currentSlide < totalSlides - 1) {
              currentSlide++;
              updateCarousel();
            }
          }

          function prevSlide() {
            if (currentSlide > 0) {
              currentSlide--;
              updateCarousel();
            }
          }

          function goToSlide(index) {
            currentSlide = index;
            updateCarousel();
          }

          // Клавиатурное управление
          document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
              prevSlide();
            } else if (e.key === 'ArrowRight') {
              nextSlide();
            }
          });

          // Инициализация
          updateCarousel();
        </script>
      </body>
      </html>
    `;

    res.send(carouselHTML);
  } catch (error) {
    console.error('Error loading carousel:', error);
    res.status(500).send(`
      <html>
        <head><title>Ошибка</title></head>
        <body>
          <h1>Произошла ошибка</h1>
          <p>Не удалось загрузить карусель изображений.</p>
        </body>
      </html>
    `);
  }
});

export default router;
