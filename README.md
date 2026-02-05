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

## Окружения: локально vs прод

Бэкенд сначала читает `.env.local`, а затем `.env`.

- Локальная разработка: используйте `.env.local` (например, `PORT=5001`, `BASE_URL=http://localhost:5001`).
- Прод на ВМ: используйте только `.env` (например, `PORT=5000`, `BASE_URL=https://api.pankrationrostovregion.ru`).

Так локальный запуск не конфликтует с продом по порту и URL.

## API

GraphQL endpoint: `http://localhost:5000/graphql`

### Upload endpoints:
- `POST /upload/avatar` - загрузка аватара пользователя
- `POST /upload/event-image` - загрузка одного изображения события
- `POST /upload/images/event` - загрузка одного изображения события (совместимость с фронтендом)
- `POST /upload/images/events` - загрузка множественных изображений событий (до 5 файлов)
- `GET /upload/event/:eventId/carousel` - карусель изображений события

### Основные операции:

- **Аутентификация**: signup, signin
- **Пользователи**: получение профиля, обновление аватара, удаление аватара
- **События**: создание, обновление, удаление, просмотр
- **Регистрации**: регистрация/отмена на события

### Примеры GraphQL запросов:

#### Создание события с множественными изображениями:
```graphql
mutation CreateEvent($title: String!, $description: String!, $date: DateTime!, $location: String!, $imageUrls: [String!]) {
  createEvent(
    title: $title
    description: $description
    date: $date
    location: $location
    imageUrls: $imageUrls
  ) {
    id
    title
    imageUrl
    imageUrls
    images {
      id
      imageUrl
    }
  }
}
```

#### Обновление события с множественными изображениями:
```graphql
mutation UpdateEvent($id: ID!, $title: String, $description: String, $date: DateTime, $location: String, $imageUrls: [String!]) {
  updateEvent(
    id: $id
    title: $title
    description: $description
    date: $date
    location: $location
    imageUrls: $imageUrls
  ) {
    id
    title
    imageUrl
    imageUrls
    images {
      id
      imageUrl
    }
  }
}
```

#### Получение событий с изображениями:
```graphql
query GetEvents {
  events {
    id
    title
    description
    imageUrl
    imageUrls
    images {
      id
      imageUrl
    }
  }
}
```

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

