# Ветклиника — API питомцев

Тема №19: **Ветклиника**. 
API для ведения карточек питомцев: добавление, просмотр, редактирование и удаление записей. Помогает клинике вести учёт пациентов и их записей к врачу.

| | |
| --- | --- |
| Главная сущность | Питомец |
| Связанная сущность (1:N) | Визит |
| Стек | Python 3, Flask |

## Как запустить

```bash
git clone https://github.com/Moigh/backend-isaeva-vet
Скопировать `.env.example` в `.env` и заполнить
docker compose up --build -d
docker compose exec backend flask db upgrade
docker compose exec backend python seed.py
```

Сервис работает на `http://localhost:8000`. Запросы для демонстрации лежат в `requests.http`.
Фронт работает на `http://localhost:5500`.

## Эндпоинты

| Метод | Путь | Что делает | Ответ |
| --- | --- | --- | --- |
| GET | `/health` | Проверка, что сервис жив | 200 `{"status":"ok"}` |
| POST | `/auth/register` | Регистрация | 201; 409 если логин занят |
| POST | `/auth/login` | Получить JWT | 200 `{"access_token":"..."}`; 401 |
| GET | `/auth/me` | Текущий пользователь | 200; 401 |
| POST | `/api/pets` | Создать питомца | 201; 400; 401 |
| GET | `/api/pets` | Список питомцев | 200 |
| GET | `/api/pets/{id}` | Получить одного | 200; 404 |
| PATCH | `/api/pets/{id}` | Изменить | 200; 400; 401; 403; 404 |
| DELETE | `/api/pets/{id}` | Удалить | 204; 401; 403; 404 |
| GET | `/api/pets/{id}/visits` | Визиты питомца | 200; 404 |
| POST | `/api/pets/{id}/visits` | Создать визит | 201; 400; 401; 403; 409 |
| GET | `/api/pets/stats` | Визиты по месяцам | 200 |

## ER-диаграмма

<!-- С лабы 2. Блок mermaid GitHub рисует сам. -->

```mermaid
erDiagram
    USER ||--o{ PET : "owns"
    PET ||--o{ VISIT : "has"
    USER {
        int id PK
        string login
        string name
        string password_hash
        string role
    }
    PET {
        int id PK
        string name
        string kind
        int age
        int owner_id FK
    }
    VISIT {
        int id PK
        int pet_id FK
        datetime date
        string reason
        string diagnosis
    }
```

## Индекс

Индекс `ix_visit_pet_id` на `visit.pet_id` (создан миграцией).

Запрос:
```sql
SET enable_seqscan = off;
EXPLAIN SELECT * FROM visit WHERE pet_id = 1;
\\для маленького кол-ва данных
```

## Интерфейс

![Скриншот интерфейса ветклиники](screenshot.png)
