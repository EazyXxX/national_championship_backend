import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { config } from 'dotenv';

// Загружаем переменные окружения
config();

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set');
}

// Используем адаптер для Prisma 7
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
});

/**
 * Скрипт для создания мокового соревнования с участниками и регистрациями
 * Запуск: npx ts-node scripts/createMockEvent.ts
 */
async function createMockEvent() {
  try {
    console.log('🚀 Начинаем создание мокового соревнования...');

    // 1. Создаем событие
    const event = await prisma.event.create({
      data: {
        title: 'Чемпионат России по панкратиону 2026',
        description: 'Ежегодный чемпионат России по панкратиону. Принимают участие спортсмены всех возрастных категорий.',
        date: new Date('2026-12-15T10:00:00Z'),
        location: 'Москва, Спортивный комплекс "Олимпийский"',
        userId: (await prisma.user.findFirst())?.id || '', // Берем первого пользователя или создаем
      },
    });
    console.log(`✅ Событие создано: ${event.title} (ID: ${event.id})`);

    // 2. Создаем ковры (3 ковра)
    const mats = [];
    for (let i = 1; i <= 3; i++) {
      const mat = await prisma.mat.create({
        data: {
          eventId: event.id,
          name: `Ковёр ${i}`,
          number: i,
        },
      });
      mats.push(mat);
    }
    console.log(`✅ Создано ${mats.length} ковров`);

    // 3. Получаем возрастные группы и дисциплины
    const ageGroups = await prisma.ageGroup.findMany();
    const disciplines = await prisma.discipline.findMany();

    if (ageGroups.length === 0 || disciplines.length === 0) {
      console.log('⚠️  Нет возрастных групп или дисциплин. Создаем базовые...');
      
      // Создаем возрастные группы
      const createdAgeGroups = [];
      for (let age = 6; age <= 18; age += 2) {
        const ageGroup = await prisma.ageGroup.create({
          data: {
            name: `${age}-${age + 1} лет`,
            minAge: age,
            maxAge: age + 1,
          },
        });
        createdAgeGroups.push(ageGroup);
      }
      ageGroups.push(...createdAgeGroups);
      
      // Создаем дисциплины
      if (disciplines.length === 0) {
        const traditional = await prisma.discipline.create({
          data: {
            name: 'traditional',
            displayName: 'Traditional Pankration',
          },
        });
        const classical = await prisma.discipline.create({
          data: {
            name: 'classical',
            displayName: 'Classical Pankration',
          },
        });
        disciplines.push(traditional, classical);
      }
    }

    // 4. Выбираем самые популярные мужские категории (4-5 категорий)
    // Популярные: юниоры 14-15 и 16-17 лет, веса 60-85 кг, Traditional Pankration
    const traditionalDiscipline = disciplines.find(d => d.name === 'traditional') || disciplines[0];
    const popularCategories = [];
    
    // Ищем категории: 14-15 лет и 16-17 лет, веса 60, 65, 70, 75, 80 кг
    const targetAgeGroups = ageGroups.filter(ag => 
      (ag.minAge === 14 && ag.maxAge === 15) || 
      (ag.minAge === 16 && ag.maxAge === 17)
    );
    const targetWeights = [60, 65, 70, 75, 80];

    for (const ageGroup of targetAgeGroups) {
      for (const weight of targetWeights) {
        let category = await prisma.weightCategory.findFirst({
          where: {
            ageGroupId: ageGroup.id,
            disciplineId: traditionalDiscipline.id,
            gender: 'MALE',
            weight: weight,
          },
        });

        if (!category) {
          const externalId = `cat_age_${ageGroup.minAge}_${ageGroup.maxAge}_${traditionalDiscipline.name}_male_${weight}`;
          category = await prisma.weightCategory.create({
            data: {
              externalId,
              weight,
              isOpen: false,
              label: weight.toString(),
              gender: 'MALE',
              ageGroupId: ageGroup.id,
              disciplineId: traditionalDiscipline.id,
            },
          });
        }
        popularCategories.push(category);
      }
    }

    // Ограничиваем до 5 категорий (берем первые 5)
    const selectedCategories = popularCategories.slice(0, 5);
    console.log(`✅ Выбрано ${selectedCategories.length} популярных категорий`);

    // 5. Создаем участников с правильными мужскими именами и фамилиями
    const maleFirstNames = [
      'Александр', 'Дмитрий', 'Максим', 'Сергей', 'Андрей', 'Алексей', 'Артем', 
      'Иван', 'Кирилл', 'Михаил', 'Никита', 'Роман', 'Владимир', 'Павел', 'Егор',
      'Денис', 'Антон', 'Игорь', 'Олег', 'Юрий', 'Василий', 'Виктор', 'Григорий',
      'Константин', 'Леонид', 'Николай', 'Станислав', 'Тимур', 'Федор', 'Ярослав'
    ];
    const maleLastNames = [
      'Иванов', 'Петров', 'Смирнов', 'Козлов', 'Новиков', 'Морозов', 'Волков', 
      'Лебедев', 'Соколов', 'Попов', 'Васильев', 'Семенов', 'Голубев', 'Виноградов', 
      'Борисов', 'Орлов', 'Соловьев', 'Медведев', 'Федоров', 'Степанов', 'Николаев',
      'Орлов', 'Андреев', 'Макаров', 'Некрасов', 'Захаров', 'Зайцев', 'Сорокин', 'Тихонов'
    ];
    const maleMiddleNames = [
      'Александрович', 'Дмитриевич', 'Сергеевич', 'Андреевич', 'Алексеевич', 
      'Иванович', 'Михайлович', 'Владимирович', 'Николаевич', 'Викторович',
      'Олегович', 'Романович', 'Максимович', 'Артемович', 'Кириллович'
    ];
    const organizations = [
      'Клуб "Боец"', 'Спортклуб "Панкратион"', 'Академия боевых искусств', 
      'Центр "Победа"', 'Клуб "Титан"', 'Спортшкола "Чемпион"', 'Клуб "Воин"'
    ];

    const participants: any[] = [];
    let participantCounter = 0;
    
    // Создаем по 10-15 участников в каждой категории
    for (const category of selectedCategories) {
      const ageGroup = ageGroups.find(ag => ag.id === category.ageGroupId);
      if (!ageGroup) continue;

      const participantsCount = 10 + Math.floor(Math.random() * 6); // 10-15 участников
      
      for (let i = 0; i < participantsCount; i++) {
        const firstName = maleFirstNames[Math.floor(Math.random() * maleFirstNames.length)];
        const lastName = maleLastNames[Math.floor(Math.random() * maleLastNames.length)];
        const middleName = maleMiddleNames[Math.floor(Math.random() * maleMiddleNames.length)];
        
        // Вычисляем возраст и дату рождения на основе возрастной группы
        const age = ageGroup.minAge + Math.floor(Math.random() * (ageGroup.maxAge - ageGroup.minAge + 1));
        const dateOfBirth = new Date();
        dateOfBirth.setFullYear(dateOfBirth.getFullYear() - age);
        
        // Вес должен соответствовать категории (±2 кг)
        const weight = category.weight - 2 + Math.floor(Math.random() * 5);

        const participant = await prisma.participant.create({
          data: {
            firstName,
            lastName,
            middleName,
            dateOfBirth,
            gender: 'MALE',
            weight,
            organization: organizations[Math.floor(Math.random() * organizations.length)],
            email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${participantCounter}@example.com`,
            phone: `+7${Math.floor(9000000000 + Math.random() * 999999999)}`,
          },
        });
        participants.push(participant);
        participantCounter++;

        // Регистрируем участника на соревнование (все одобренные)
        await prisma.competitionRegistration.create({
          data: {
            participantId: participant.id,
            eventId: event.id,
            weightCategoryId: category.id,
            status: 'APPROVED',
          },
        });
      }
      
      console.log(`✅ Создано ${participantsCount} участников для категории ${ageGroup.name}, ${category.weight} кг`);
    }

    console.log(`✅ Всего создано ${participants.length} участников`);
    console.log(`✅ Всего одобренных регистраций: ${participants.length}`);

    console.log('\n🎉 Моковое соревнование успешно создано!');
    console.log(`📋 ID события: ${event.id}`);
    console.log(`🏟️  Ковры: ${mats.length}`);
    console.log(`🥊 Участники: ${participants.length}`);
    console.log(`📊 Категорий: ${selectedCategories.length}`);
    console.log(`✅ Одобренных регистраций: ${participants.length}`);

  } catch (error) {
    console.error('❌ Ошибка при создании мокового соревнования:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

createMockEvent();
