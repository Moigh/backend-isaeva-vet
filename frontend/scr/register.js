document.addEventListener("DOMContentLoaded", () => {
    const API_URL = "http://localhost:8000";
    const form = document.getElementById("register-form");
    const errorBox = document.getElementById("error-message");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        errorBox.classList.add("d-none");

        const login = document.getElementById("username").value;
        const password = document.getElementById("password").value;

        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ login, password }) // Проверь, как называются поля в твоем бэке!
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || data.error || "Ошибка регистрации");
            }

            // Успех! Можно сразу перенаправить на логин или сразу залогинить.
            // Для простоты перенаправим на логин:
            window.location.href = "login.html";

        } catch (error) {
            errorBox.textContent = error.message;
            errorBox.classList.remove("d-none");
        }
    });
});