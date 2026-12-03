document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("login-form");
    const errorBox = document.getElementById("error-message");

    const API_URL = "http://localhost:8000";

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        errorBox.classList.add("d-none");
        errorBox.textContent = "";

        const login = document.getElementById("username").value;
        const password = document.getElementById("password").value;

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ login, password })
            });

            const data = await response.json();

            if (!response.ok) {
                const message = data.message || data.error || "Ошибка входа";
                throw new Error(message);
            }

            localStorage.setItem("access_token", data.access_token);

            window.location.href = "index.html";

        } catch (error) {
            if (error.message == 'unauthorized')
                errorBox.textContent = "Неверный логин или пароль";
            else
                errorBox.textContent = error.message;
            errorBox.classList.remove("d-none");
        }
    });
});