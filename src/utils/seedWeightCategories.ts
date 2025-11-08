import { prisma } from '../db';
import * as fs from 'fs';
import * as path from 'path';

interface WeightCategoryData {
  id: string;
  weight: number;
  is_open: boolean;
  label: string;
}

interface DisciplineData {
  male: WeightCategoryData[];
  female: WeightCategoryData[];
}

interface AgeGroupData {
  id: string;
  name: string;
  min_age: number;
  max_age: number | null;
  disciplines: {
    traditional: DisciplineData;
    classical: DisciplineData;
  };
}

interface WeightCategoriesData {
  age_groups: AgeGroupData[];
}

// Загружаем данные из JSON файла
function loadWeightCategoriesData(): WeightCategoriesData {
  const jsonPath = path.join(process.cwd(), 'weighCategories.json');
  
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`Файл weighCategories.json не найден по пути: ${jsonPath}`);
  }

  const fileContent = fs.readFileSync(jsonPath, 'utf-8');
  const data = JSON.parse(fileContent) as WeightCategoriesData;
  
  return data;
}

export async function seedWeightCategories() {
  console.log('Starting to seed weight categories...');

  try {
    // Загружаем данные из JSON файла
    const weightCategoriesData = loadWeightCategoriesData();
    console.log(`Загружено ${weightCategoriesData.age_groups.length} возрастных групп из JSON файла`);

    // Очищаем существующие данные
    await prisma.weightCategory.deleteMany();
    await prisma.ageGroup.deleteMany();
    await prisma.discipline.deleteMany();

    // Создаем дисциплины
    const traditionalDiscipline = await prisma.discipline.create({
      data: {
        name: 'traditional',
        displayName: 'Traditional Pankration'
      }
    });

    const classicalDiscipline = await prisma.discipline.create({
      data: {
        name: 'classical',
        displayName: 'Classical Pankration'
      }
    });

    console.log('Created disciplines:', { traditionalDiscipline, classicalDiscipline });

    // Создаем возрастные группы и весовые категории
    for (const ageGroupData of weightCategoriesData.age_groups) {
      // Обрабатываем случай, когда max_age может быть null (для группы "Adults (18+)")
      // Если max_age null, устанавливаем большое число (999) для поиска
      const maxAge = ageGroupData.max_age ?? 999;

      const ageGroup = await prisma.ageGroup.create({
        data: {
          name: ageGroupData.name,
          minAge: ageGroupData.min_age,
          maxAge: maxAge
        }
      });

      console.log(`Created age group: ${ageGroup.name} (${ageGroupData.min_age}-${ageGroupData.max_age ?? '∞'})`);

      // Создаем весовые категории для Traditional дисциплины
      for (const maleCategory of ageGroupData.disciplines.traditional.male) {
        await prisma.weightCategory.create({
          data: {
            externalId: maleCategory.id,
            weight: maleCategory.weight,
            isOpen: maleCategory.is_open,
            label: maleCategory.label,
            gender: 'MALE',
            ageGroupId: ageGroup.id,
            disciplineId: traditionalDiscipline.id
          }
        });
      }

      for (const femaleCategory of ageGroupData.disciplines.traditional.female) {
        await prisma.weightCategory.create({
          data: {
            externalId: femaleCategory.id,
            weight: femaleCategory.weight,
            isOpen: femaleCategory.is_open,
            label: femaleCategory.label,
            gender: 'FEMALE',
            ageGroupId: ageGroup.id,
            disciplineId: traditionalDiscipline.id
          }
        });
      }

      // Создаем весовые категории для Classical дисциплины
      for (const maleCategory of ageGroupData.disciplines.classical.male) {
        await prisma.weightCategory.create({
          data: {
            externalId: maleCategory.id,
            weight: maleCategory.weight,
            isOpen: maleCategory.is_open,
            label: maleCategory.label,
            gender: 'MALE',
            ageGroupId: ageGroup.id,
            disciplineId: classicalDiscipline.id
          }
        });
      }

      for (const femaleCategory of ageGroupData.disciplines.classical.female) {
        await prisma.weightCategory.create({
          data: {
            externalId: femaleCategory.id,
            weight: femaleCategory.weight,
            isOpen: femaleCategory.is_open,
            label: femaleCategory.label,
            gender: 'FEMALE',
            ageGroupId: ageGroup.id,
            disciplineId: classicalDiscipline.id
          }
        });
      }

      console.log(`Created weight categories for age group: ${ageGroup.name}`);
    }

    console.log('Successfully seeded weight categories!');
  } catch (error) {
    console.error('Error seeding weight categories:', error);
    throw error;
  }
}

// Функция для поиска подходящей весовой категории
export async function findWeightCategory(age: number, weight: number, gender: 'MALE' | 'FEMALE', disciplineId: string) {
  // Находим подходящую возрастную группу
  // Обрабатываем случай, когда maxAge может быть 999 (для группы "Adults (18+)")
  const ageGroup = await prisma.ageGroup.findFirst({
    where: {
      minAge: { lte: age },
      OR: [
        { maxAge: { gte: age } },
        { maxAge: 999 } // Для группы "Adults (18+)" где max_age = null в JSON
      ]
    }
  });

  if (!ageGroup) {
    throw new Error(`No age group found for age ${age}`);
  }

  // Находим весовые категории для данной возрастной группы, дисциплины и пола
  const weightCategories = await prisma.weightCategory.findMany({
    where: {
      ageGroupId: ageGroup.id,
      disciplineId: disciplineId,
      gender: gender
    },
    orderBy: {
      weight: 'asc'
    }
  });

  if (weightCategories.length === 0) {
    throw new Error(`No weight categories found for age group ${ageGroup.name}, discipline ${disciplineId}, gender ${gender}`);
  }

  // Ищем подходящую категорию
  let suitableCategory = null;

  // Сначала ищем точное совпадение веса
  suitableCategory = weightCategories.find(cat => cat.weight === weight && !cat.isOpen);

  // Если не найдено, ищем открытую категорию с таким же весом
  if (!suitableCategory) {
    suitableCategory = weightCategories.find(cat => cat.weight === weight && cat.isOpen);
  }

  // Если не найдено, ищем ближайшую категорию по весу
  if (!suitableCategory) {
    // Для обычных категорий ищем ту, где вес участника не превышает лимит
    const regularCategories = weightCategories.filter(cat => !cat.isOpen);
    suitableCategory = regularCategories.find(cat => weight <= cat.weight);

    // Если не найдено в обычных категориях, берем самую тяжелую открытую категорию
    if (!suitableCategory) {
      const openCategories = weightCategories.filter(cat => cat.isOpen);
      suitableCategory = openCategories[openCategories.length - 1]; // самая тяжелая открытая
    }
  }

  if (!suitableCategory) {
    throw new Error(`No suitable weight category found for weight ${weight}kg`);
  }

  return suitableCategory;
}

if (require.main === module) {
  seedWeightCategories()
    .then(() => {
      console.log('Seeding completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}
