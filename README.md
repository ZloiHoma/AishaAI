##  Как запустить локально
1. Клонируйте репозиторий.
2. Установите зависимости: `npm install` (в папках `frontend` и `backend`).
3. Поднимите базу данных через Docker: `docker compose up -d db`.
4. Примените схему БД: `docker exec -i <db_container> psql -U user -d construction < backend/src/schema.sql`.
5. Создайте `.env` файл по примеру (см. ниже).
6. Запустите бэкенд: `npm start` (в папке `backend`).
7. Запустите фронтенд: `npm run dev` (в папке `frontend`).

##  Пример .env файла (НЕ КОММИТИТЬ)
```env
PORT=4000
DATABASE_URL=postgres://user:pass@127.0.0.1:5432/construction
JWT_SECRET=your_super_secret_key
BASE_URL=http://localhost:4000
VK_COMMUNITY_TOKEN=your_vk_token
VK_GROUP_ID=your_group_id
YANDEX_API_KEY=your_yandex_key
YANDEX_FOLDER_ID=your_folder_id