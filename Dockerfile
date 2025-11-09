# Используем официальный образ Node.js для сборки
FROM node:20-alpine AS builder

# Устанавливаем рабочую директорию внутри контейнера
WORKDIR /app

# Копируем package*.json и сначала устанавливаем зависимости
# Это позволяет использовать кэш слоёв Docker, если файлы не менялись
COPY package*.json ./
# Устанавливаем ВСЕ зависимости, включая devDependencies, необходимые для сборки
RUN npm ci

# Копируем остальные исходные файлы
COPY . .

# Собираем проект (npm run build)
RUN npm run build


# Используем легковесный веб-сервер Nginx для отдачи статических файлов
FROM nginx:alpine AS production

# Копируем результат сборки из первого этапа (builder) в папку Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Открываем порт 80 (по умолчанию для Nginx)
EXPOSE 80

# Запускаем Nginx
CMD ["nginx", "-g", "daemon off;"]