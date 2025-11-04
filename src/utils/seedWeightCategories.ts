import { prisma } from '../db';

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
  max_age: number;
  disciplines: {
    traditional: DisciplineData;
    classical: DisciplineData;
  };
}

const weightCategoriesData: { age_groups: AgeGroupData[] } = {
  "age_groups": [
    {
      "id": "age_6_7",
      "name": "6-7 years",
      "min_age": 6,
      "max_age": 7,
      "disciplines": {
        "traditional": {
          "male": [
            { "id": "cat_age_6_7_traditional_m_20", "weight": 20, "is_open": false, "label": "20" },
            { "id": "cat_age_6_7_traditional_m_23", "weight": 23, "is_open": false, "label": "23" },
            { "id": "cat_age_6_7_traditional_m_26", "weight": 26, "is_open": false, "label": "26" },
            { "id": "cat_age_6_7_traditional_m_29", "weight": 29, "is_open": false, "label": "29" },
            { "id": "cat_age_6_7_traditional_m_32", "weight": 32, "is_open": false, "label": "32" },
            { "id": "cat_age_6_7_traditional_m_35", "weight": 35, "is_open": false, "label": "35" },
            { "id": "cat_age_6_7_traditional_m_plus35", "weight": 35, "is_open": true, "label": "+35" }
          ],
          "female": [
            { "id": "cat_age_6_7_traditional_f_20", "weight": 20, "is_open": false, "label": "20" },
            { "id": "cat_age_6_7_traditional_f_23", "weight": 23, "is_open": false, "label": "23" },
            { "id": "cat_age_6_7_traditional_f_26", "weight": 26, "is_open": false, "label": "26" },
            { "id": "cat_age_6_7_traditional_f_29", "weight": 29, "is_open": false, "label": "29" },
            { "id": "cat_age_6_7_traditional_f_32", "weight": 32, "is_open": false, "label": "32" },
            { "id": "cat_age_6_7_traditional_f_plus32", "weight": 32, "is_open": true, "label": "+32" }
          ]
        },
        "classical": {
          "male": [
            { "id": "cat_age_6_7_classical_m_21", "weight": 21, "is_open": false, "label": "21" },
            { "id": "cat_age_6_7_classical_m_24", "weight": 24, "is_open": false, "label": "24" },
            { "id": "cat_age_6_7_classical_m_27", "weight": 27, "is_open": false, "label": "27" },
            { "id": "cat_age_6_7_classical_m_30", "weight": 30, "is_open": false, "label": "30" },
            { "id": "cat_age_6_7_classical_m_33", "weight": 33, "is_open": false, "label": "33" },
            { "id": "cat_age_6_7_classical_m_plus33", "weight": 33, "is_open": true, "label": "+33" }
          ],
          "female": [
            { "id": "cat_age_6_7_classical_f_21", "weight": 21, "is_open": false, "label": "21" },
            { "id": "cat_age_6_7_classical_f_24", "weight": 24, "is_open": false, "label": "24" },
            { "id": "cat_age_6_7_classical_f_27", "weight": 27, "is_open": false, "label": "27" },
            { "id": "cat_age_6_7_classical_f_30", "weight": 30, "is_open": false, "label": "30" },
            { "id": "cat_age_6_7_classical_f_plus30", "weight": 30, "is_open": true, "label": "+30" }
          ]
        }
      }
    },
    {
      "id": "age_8_9",
      "name": "8-9 years",
      "min_age": 8,
      "max_age": 9,
      "disciplines": {
        "traditional": {
          "male": [
            { "id": "cat_age_8_9_traditional_m_23", "weight": 23, "is_open": false, "label": "23" },
            { "id": "cat_age_8_9_traditional_m_26", "weight": 26, "is_open": false, "label": "26" },
            { "id": "cat_age_8_9_traditional_m_29", "weight": 29, "is_open": false, "label": "29" },
            { "id": "cat_age_8_9_traditional_m_32", "weight": 32, "is_open": false, "label": "32" },
            { "id": "cat_age_8_9_traditional_m_35", "weight": 35, "is_open": false, "label": "35" },
            { "id": "cat_age_8_9_traditional_m_38", "weight": 38, "is_open": false, "label": "38" },
            { "id": "cat_age_8_9_traditional_m_42", "weight": 42, "is_open": false, "label": "42" },
            { "id": "cat_age_8_9_traditional_m_46", "weight": 46, "is_open": false, "label": "46" },
            { "id": "cat_age_8_9_traditional_m_plus46", "weight": 46, "is_open": true, "label": "+46" }
          ],
          "female": [
            { "id": "cat_age_8_9_traditional_f_23", "weight": 23, "is_open": false, "label": "23" },
            { "id": "cat_age_8_9_traditional_f_26", "weight": 26, "is_open": false, "label": "26" },
            { "id": "cat_age_8_9_traditional_f_29", "weight": 29, "is_open": false, "label": "29" },
            { "id": "cat_age_8_9_traditional_f_32", "weight": 32, "is_open": false, "label": "32" },
            { "id": "cat_age_8_9_traditional_f_35", "weight": 35, "is_open": false, "label": "35" },
            { "id": "cat_age_8_9_traditional_f_38", "weight": 38, "is_open": false, "label": "38" },
            { "id": "cat_age_8_9_traditional_f_plus38", "weight": 38, "is_open": true, "label": "+38" }
          ]
        },
        "classical": {
          "male": [
            { "id": "cat_age_8_9_classical_m_24", "weight": 24, "is_open": false, "label": "24" },
            { "id": "cat_age_8_9_classical_m_27", "weight": 27, "is_open": false, "label": "27" },
            { "id": "cat_age_8_9_classical_m_30", "weight": 30, "is_open": false, "label": "30" },
            { "id": "cat_age_8_9_classical_m_33", "weight": 33, "is_open": false, "label": "33" },
            { "id": "cat_age_8_9_classical_m_36", "weight": 36, "is_open": false, "label": "36" },
            { "id": "cat_age_8_9_classical_m_39", "weight": 39, "is_open": false, "label": "39" },
            { "id": "cat_age_8_9_classical_m_42", "weight": 42, "is_open": false, "label": "42" },
            { "id": "cat_age_8_9_classical_m_plus42", "weight": 42, "is_open": true, "label": "+42" }
          ],
          "female": [
            { "id": "cat_age_8_9_classical_f_24", "weight": 24, "is_open": false, "label": "24" },
            { "id": "cat_age_8_9_classical_f_27", "weight": 27, "is_open": false, "label": "27" },
            { "id": "cat_age_8_9_classical_f_30", "weight": 30, "is_open": false, "label": "30" },
            { "id": "cat_age_8_9_classical_f_33", "weight": 33, "is_open": false, "label": "33" },
            { "id": "cat_age_8_9_classical_f_36", "weight": 36, "is_open": false, "label": "36" },
            { "id": "cat_age_8_9_classical_f_plus36", "weight": 36, "is_open": true, "label": "+36" }
          ]
        }
      }
    }
  ]
};

export async function seedWeightCategories() {
  console.log('Starting to seed weight categories...');

  try {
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
      const ageGroup = await prisma.ageGroup.create({
        data: {
          name: ageGroupData.name,
          minAge: ageGroupData.min_age,
          maxAge: ageGroupData.max_age
        }
      });

      console.log(`Created age group: ${ageGroup.name}`);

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
  const ageGroup = await prisma.ageGroup.findFirst({
    where: {
      minAge: { lte: age },
      maxAge: { gte: age }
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

