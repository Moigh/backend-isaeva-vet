document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("login-form");
    const errorBox = document.getElementById("error-message");

    const API_URL = "http://localhost:8000";

    form.addEventListener("submit", async (event) => {
        // Отменяем стандартную отправку формы
        event.preventDefault();

        // Очищаем старые ошибки
        errorBox.classList.add("d-none");
        errorBox.textContent = "";

        // Забираем значения из полей
        const login = document.getElementById("username").value;
        const password = document.getElementById("password").value;

        try {
            // Отправляем POST-запрос на бэкенд
            const response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ login, password })
            });

            // Читаем ответ
            const data = await response.json();

            // Проверяем статус
            if (!response.ok) {
                const message = data.message || data.error || "Ошибка входа";
                throw new Error(message);
            }

            // Сохраняем токен
            localStorage.setItem("access_token", data.access_token);

            // Переходим на главную страницу
            window.location.href = "index.html";

        } catch (error) {
            // Показываем ошибку пользователю
            errorBox.textContent = error.message;
            errorBox.classList.remove("d-none");
        }
    });
});