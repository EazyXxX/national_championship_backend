# National Championship Backend

Backend для системы управления национальными чемпионатами, построенный на GraphQL API.

## Технологии

- Node.js + TypeScript
- Apollo Server (GraphQL)
- Prisma (ORM)
- PostgreSQL
- JWT аутентификация

## Установка и запуск

1. Установите зависимости:
```bash
npm install
```

2. Запустите PostgreSQL:
```bash
npm run start-postgres
```

3. Выполните миграции:
```bash
npm run migrate
```

4. Запустите сервер разработки:
```bash
npm run dev
```

## API

GraphQL endpoint: `http://localhost:5000/graphql`

### Основные операции:

- **Аутентификация**: signup, signin
- **Пользователи**: получение профиля, обновление аватара, удаление аватара
- **События**: создание, обновление, удаление, просмотр
- **Регистрации**: регистрация/отмена на события

### Примеры GraphQL запросов:

#### Удаление аватара пользователя:
```graphql
mutation DeleteUserAvatar {
  deleteUserAvatar {
    id
    email
    name
    avatar
    createdAt
    updatedAt
  }
}
```

#### Обновление аватара:
```graphql
mutation UpdateAvatar($avatar: String!) {
  updateAvatar(avatar: $avatar) {
    id
    email
    name
    avatar
    createdAt
    updatedAt
  }
}
```

#### Получение профиля пользователя:
```graphql
query GetMe {
  me {
    id
    email
    name
    avatar
    createdAt
    updatedAt
  }
}
```

## Структура проекта

```
src/
├── index.ts          # Точка входа приложения
├── schema.ts         # GraphQL схема
├── resolvers.ts      # GraphQL резолверы
├── context.ts        # Контекст GraphQL
├── db.ts            # Подключение к базе данных
├── validators.ts     # Валидация данных
└── utils/
    └── logger.ts     # Логирование
```

## Переменные окружения

Создайте файл `.env` со следующими переменными:

```
DATABASE_URL="postgresql://username:password@localhost:5432/database_name"
JWT_SECRET="your-secret-key"
PORT=5000
```

