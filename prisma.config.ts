import { defineConfig } from "prisma/config";
import { config } from "dotenv";

// Загружаем переменные окружения
config();

// В Prisma 7 provider все еще указывается в schema.prisma,
// но можно использовать разные схемы для разных окружений
// или генерировать schema.prisma из шаблона
export default defineConfig({
  datasource: {
    url: process.env.DATABASE_URL || "",
    // provider определяется в schema.prisma, но можно использовать
    // DATABASE_PROVIDER для генерации схемы через скрипт при необходимости
  },
});

