document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("login-form");
    const errorBox = document.getElementById("error-message");

    const API_URL = "http://localhost:8000";

    form.addEventListener("submit", async (event) => {
        // 1. Отменяем стандартную отправку формы
        event.preventDefault();

        // 2. Очищаем старые ошибки
        errorBox.classList.add("d-none");
        errorBox.textContent = "";

        // 3. Забираем значения из полей
        const login = document.getElementById("username").value;
        const password = document.getElementById("password").value;

        try {
            // 4. Отправляем POST-запрос на бэкенд
            const response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ login, password })
            });

            // 5. Читаем ответ
            const data = await response.json();

            // 6. Проверяем статус
            if (!response.ok) {
                const message = data.message || data.error || "Ошибка входа";
                throw new Error(message);
            }

            // 7. Сохраняем токен
            localStorage.setItem("access_token", data.access_token);

            // 8. Переходим на главную страницу
            window.location.href = "index.html";

        } catch (error) {
            // 9. Показываем ошибку пользователю
            errorBox.textContent = error.message;
            errorBox.classList.remove("d-none");
        }
    });
});