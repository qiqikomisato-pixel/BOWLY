# 🥗 BOWLY

**BOWLY** — онлайн-конструктор здорового питания. Собирай сбалансированные обеды (боулы) в пошаговом конструкторе из 5 шагов или выбирай готовые сеты от шеф-повара.

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React">
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker">
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Redux-764ABC?style=for-the-badge&logo=redux&logoColor=white" alt="Redux">
</p>

---

## ✨ Возможности

| Функция | Описание |
|---------|----------|
| 🧩 **Конструктор боула** | 5 шагов (Основа → Белок → Овощи → Соус → Посыпка) с подсчётом БЖУ в реальном времени |
| 🥗 **Каталог готовых сетов** | Фильтры по категориям, пагинация, детальная страница с составом |
| 🛒 **Корзина и заказ** | Оформление заказа с выбором даты/времени доставки |
| 👤 **Профиль пользователя** | История заказов, сохранённые рецепты, редактирование данных |
| 👑 **Админ-панель** | Управление заказами, товарами и пользователями |
| 🌍 **Два языка** | Русский и английский с сохранением выбора |
| 🌙 **Тёмная тема** | Переключение в один клик с сохранением предпочтений |
| 📱 **Адаптивность** | Корректная работа на мобильных устройствах |

---

## 🛠 Стек технологий

| Слой | Технологии |
|------|-----------|
| **Frontend** | React 18, Vite, Redux Toolkit + RTK Query, React Router v6, CSS Modules, react-i18next |
| **Backend** | FastAPI, SQLAlchemy 2.0, Alembic, JWT-аутентификация |
| **База данных** | PostgreSQL 16 |
| **Инфраструктура** | Docker Compose |

---

## 🚀 Быстрый запуск

### 📋 Требования

- [Docker](https://www.docker.com/) и Docker Compose
- [Node.js 18+](https://nodejs.org/)
- Git

### ⚡ Установка

#### Windows

```cmd
install.bat
```
#### macOS / Linux

```cmd
chmod +x install.sh
./install.sh
```

### Скрипт автоматически:
- Скопирует .env.dev → .env
- Установит зависимости фронтенда (npm install)
- Применит миграции базы данных (Alembic)
- Заполнит БД тестовыми данными (сиды)
- Запустит все контейнеры
### После запуска открой в браузере:
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- Swagger-документация: http://localhost:8000/docs