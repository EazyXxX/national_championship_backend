import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "path";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { typeDefs } from "./schema";
import { resolvers } from "./resolvers";
import { createLogger } from "./utils/logger";
import { context } from "./context";
import uploadRoutes from "./routes/upload";
import { seedWeightCategories } from "./utils/seedWeightCategories";
import { prisma } from "./db";

const logger = createLogger();
const app = express();

async function startServer() {
  // Проверяем и инициализируем дисциплины и весовые категории, если их нет
  try {
    const disciplinesCount = await prisma.discipline.count();
    if (disciplinesCount === 0) {
      logger.info("Дисциплины не найдены в БД. Запускаем автоматическую инициализацию...");
      await seedWeightCategories();
      logger.info("✅ Дисциплины и весовые категории успешно инициализированы");
    } else {
      logger.info(`✅ Найдено ${disciplinesCount} дисциплин в БД`);
    }
  } catch (error) {
    logger.error("Ошибка при проверке/инициализации дисциплин:", error);
    // Не останавливаем сервер, если seed не удался - возможно данные уже есть
  }

  const server = new ApolloServer({
    typeDefs,
    resolvers,
  });

  const corsOptions = {
    origin: "*", // TODO: заменить на домен моего приложения
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    preflightContinue: false,
    optionsSuccessStatus: 204,
  };

  await server.start();

  app.use(cors(corsOptions));
  app.use(morgan("dev"));
  app.use(express.json());

  // Раздача статических файлов
  app.use('/uploads/avatars', express.static(path.join(process.cwd(), 'uploads', 'avatars')));
  app.use('/uploads/events', express.static(path.join(process.cwd(), 'uploads', 'events')));
  
  // Роуты для загрузки
  app.use('/upload', uploadRoutes);

  app.use(
    "/graphql",
    expressMiddleware(server, {
      context,
    })
  );

  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    logger.info(`🚀 Server ready at http://localhost:${PORT}/graphql`);
    logger.info(`📁 Avatars upload at http://localhost:${PORT}/upload/avatar`);
    logger.info(`📁 Events upload at http://localhost:${PORT}/upload/event-image`);
    logger.info(`🖼️  Avatars static at http://localhost:${PORT}/uploads/avatars/`);
    logger.info(`🖼️  Events static at http://localhost:${PORT}/uploads/events/`);
  });
}

startServer().catch((error) => {
  logger.error("Failed to start server:", error);
});

//TODO Нужно доделать функционал связанный с access и refresh токенами
