import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Скрипт для создания мокового соревнования с судьями, участниками и регистрациями
 * Запуск: npx ts-node scripts/createMockEvent.ts
 */
async function createMockEvent() {
  try {
    console.log('🚀 Начинаем создание мокового соревнования...');

    // 1. Создаем событие
    const event = await prisma.event.create({
      data: {
        title: 'Чемпионат России по панкратиону 2025',
        description: 'Ежегодный чемпионат России по панкратиону. Принимают участие спортсмены всех возрастных категорий.',
        date: new Date('2025-12-15T10:00:00Z'),
        location: 'Москва, Спортивный комплекс "Олимпийский"',
        userId: (await prisma.user.findFirst())?.id || '', // Берем первого пользователя или создаем
      },
    });
    console.log(`✅ Событие создано: ${event.title} (ID: ${event.id})`);

    // 2. Создаем судей (10 судей)
    const judgeNames = [
      { firstName: 'Иван', lastName: 'Петров', middleName: 'Сергеевич' },
      { firstName: 'Мария', lastName: 'Иванова', middleName: 'Александровна' },
      { firstName: 'Алексей', lastName: 'Смирнов', middleName: 'Владимирович' },
      { firstName: 'Елена', lastName: 'Козлова', middleName: 'Дмитриевна' },
      { firstName: 'Дмитрий', lastName: 'Новиков', middleName: 'Игоревич' },
      { firstName: 'Ольга', lastName: 'Морозова', middleName: 'Викторовна' },
      { firstName: 'Сергей', lastName: 'Волков', middleName: 'Анатольевич' },
      { firstName: 'Анна', lastName: 'Лебедева', middleName: 'Сергеевна' },
      { firstName: 'Павел', lastName: 'Соколов', middleName: 'Николаевич' },
      { firstName: 'Татьяна', lastName: 'Попова', middleName: 'Андреевна' },
    ];

    const judges = [];
    for (const name of judgeNames) {
      const judge = await prisma.judge.create({
        data: {
          ...name,
          email: `${name.firstName.toLowerCase()}.${name.lastName.toLowerCase()}@judge.ru`,
          phone: `+7${Math.floor(9000000000 + Math.random() * 999999999)}`,
          isActive: true,
        },
      });
      judges.push(judge);
    }
    console.log(`✅ Создано ${judges.length} судей`);

    // 3. Назначаем судей на событие
    for (const judge of judges) {
      await prisma.eventJudge.create({
        data: {
          eventId: event.id,
          judgeId: judge.id,
        },
      });
    }
    console.log(`✅ Судьи назначены на событие`);

    // 4. Создаем ковры (3 ковра)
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

    // 5. Назначаем судей на ковры (по 3 судьи на каждый ковер)
    for (let i = 0; i < mats.length; i++) {
      const mat = mats[i];
      const matJudges = judges.slice(i * 3, (i + 1) * 3);
      for (let j = 0; j < matJudges.length; j++) {
        await prisma.matJudge.create({
          data: {
            matId: mat.id,
            judgeId: matJudges[j].id,
            role: j === 0 ? 'Главный судья' : 'Боковой судья',
          },
        });
      }
    }
    console.log(`✅ Судьи назначены на ковры`);

    // 6. Получаем возрастные группы и дисциплины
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

    // 7. Получаем существующие весовые категории или создаем новые
    const existingCategories = await prisma.weightCategory.findMany();
    const weightCategories = [...existingCategories];
    const weights = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100];
    
    let createdCount = 0;
    for (const ageGroup of ageGroups) {
      for (const discipline of disciplines) {
        for (const gender of ['MALE', 'FEMALE'] as const) {
          for (const weight of weights) {
            const externalId = `cat_age_${ageGroup.minAge}_${ageGroup.maxAge}_${discipline.name}_${gender.toLowerCase()}_${weight}`;
            
            // Проверяем, существует ли уже такая категория
            const exists = existingCategories.some(
              (wc) =>
                wc.ageGroupId === ageGroup.id &&
                wc.disciplineId === discipline.id &&
                wc.gender === gender &&
                wc.weight === weight &&
                wc.isOpen === false
            );

            if (!exists) {
              try {
                const weightCategory = await prisma.weightCategory.create({
                  data: {
                    externalId,
                    weight,
                    isOpen: false,
                    label: weight.toString(),
                    gender,
                    ageGroupId: ageGroup.id,
                    disciplineId: discipline.id,
                  },
                });
                weightCategories.push(weightCategory);
                createdCount++;
              } catch (error: any) {
                // Игнорируем ошибки уникальности - категория уже существует
                if (error.code !== 'P2002') {
                  throw error;
                }
              }
            }
          }
        }
      }
    }
    console.log(`✅ Использовано ${weightCategories.length} весовых категорий (создано новых: ${createdCount})`);

    // 8. Создаем участников (около 100)
    const participants = [];
    const firstNames = {
      MALE: ['Александр', 'Дмитрий', 'Максим', 'Сергей', 'Андрей', 'Алексей', 'Артем', 'Иван', 'Кирилл', 'Михаил', 'Никита', 'Роман', 'Владимир', 'Павел', 'Егор'],
      FEMALE: ['Анна', 'Мария', 'Елена', 'Ольга', 'Татьяна', 'Наталья', 'Ирина', 'Светлана', 'Екатерина', 'Юлия', 'Анастасия', 'Дарья', 'Виктория', 'Полина', 'София'],
    };
    const lastNames = ['Иванов', 'Петров', 'Смирнов', 'Козлов', 'Новиков', 'Морозов', 'Волков', 'Лебедев', 'Соколов', 'Попов', 'Васильев', 'Семенов', 'Голубев', 'Виноградов', 'Борисов'];
    const organizations = ['Клуб "Боец"', 'Спортклуб "Панкратион"', 'Академия боевых искусств', 'Центр "Победа"', 'Клуб "Титан"', 'Спортшкола "Чемпион"', 'Клуб "Воин"'];

    for (let i = 0; i < 100; i++) {
      const gender = Math.random() > 0.5 ? 'MALE' : 'FEMALE';
      const firstName = firstNames[gender][Math.floor(Math.random() * firstNames[gender].length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const middleName = Math.random() > 0.7 ? 'Сергеевич' : null;
      const age = 6 + Math.floor(Math.random() * 13); // 6-18 лет
      const weight = 20 + Math.floor(Math.random() * 80); // 20-100 кг
      const dateOfBirth = new Date();
      dateOfBirth.setFullYear(dateOfBirth.getFullYear() - age);

      const participant = await prisma.participant.create({
        data: {
          firstName,
          lastName,
          middleName,
          dateOfBirth,
          gender: gender as 'MALE' | 'FEMALE',
          weight,
          organization: organizations[Math.floor(Math.random() * organizations.length)],
          email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`,
          phone: `+7${Math.floor(9000000000 + Math.random() * 999999999)}`,
        },
      });
      participants.push(participant);
    }
    console.log(`✅ Создано ${participants.length} участников`);

    // 9. Регистрируем участников на соревнование
    let approvedCount = 0;
    for (const participant of participants) {
      // Находим подходящую весовую категорию
      const age = new Date().getFullYear() - participant.dateOfBirth.getFullYear();
      const suitableCategory = weightCategories.find((wc) => {
        const ageGroup = ageGroups.find((ag) => ag.id === wc.ageGroupId);
        if (!ageGroup) return false;
        return (
          age >= ageGroup.minAge &&
          age <= ageGroup.maxAge &&
          wc.gender === participant.gender &&
          Math.abs(wc.weight - participant.weight) <= 5 // Примерное соответствие весу
        );
      });

      if (suitableCategory) {
        const status = Math.random() > 0.2 ? 'APPROVED' : 'PENDING'; // 80% одобренных
        await prisma.competitionRegistration.create({
          data: {
            participantId: participant.id,
            eventId: event.id,
            weightCategoryId: suitableCategory.id,
            status: status as 'APPROVED' | 'PENDING',
          },
        });
        if (status === 'APPROVED') approvedCount++;
      }
    }
    console.log(`✅ Зарегистрировано ${approvedCount} одобренных участников`);

    console.log('\n🎉 Моковое соревнование успешно создано!');
    console.log(`📋 ID события: ${event.id}`);
    console.log(`👥 Судьи: ${judges.length}`);
    console.log(`🏟️  Ковры: ${mats.length}`);
    console.log(`🥊 Участники: ${participants.length}`);
    console.log(`✅ Одобренных регистраций: ${approvedCount}`);

  } catch (error) {
    console.error('❌ Ошибка при создании мокового соревнования:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

createMockEvent();

