document.addEventListener("DOMContentLoaded", () => {
    
    const API_URL = "http://localhost:8000";

    const petsList = document.getElementById("pets-list");
    const addForm = document.getElementById("add-pet-form");
    const errorBox = document.getElementById("error-message");
    const logoutBtn = document.getElementById("logout-btn");

    // Проверка токена
    const token = localStorage.getItem("access_token");
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    // Функция для показа ошибок
    function showError(message) {
        errorBox.textContent = message;
        errorBox.classList.remove("d-none");
    }

    // Функция для скрытия ошибок
    function hideError() {
        errorBox.classList.add("d-none");
        errorBox.textContent = "";
    }

    // Функция для загрузки питомцев
    async function loadPets() {
        hideError();
        try {
            const response = await fetch(`${API_URL}/api/pets`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error("Сессия истекла. Войдите снова.");
                }
                const data = await response.json();
                throw new Error(data.message || data.error || "Ошибка загрузки");
            }

            const pets = await response.json();
            renderPets(pets);

        } catch (error) {
            showError(error.message);
        }
    }

    // Функция для отрисовки питомцев
    function renderPets(pets) {
        petsList.innerHTML = "";

        if (pets.length === 0) {
            petsList.innerHTML = '<p class="text-muted">Пока нет питомцев</p>';
            return;
        }

        pets.forEach(pet => {
            // Создаём карточку
            const col = document.createElement("div");
            col.className = "col-md-4 mb-3";

            const card = document.createElement("div");
            card.className = "card";

            const cardBody = document.createElement("div");
            cardBody.className = "card-body";

            const title = document.createElement("h5");
            title.className = "card-title";
            title.textContent = pet.name;

            const text = document.createElement("p");
            text.className = "card-text";
            text.textContent = `Вид: ${pet.species}, Возраст: ${pet.age}, Владелец: ${pet.owner}`;

            const deleteBtn = document.createElement("button");
            deleteBtn.className = "btn btn-danger btn-sm";
            deleteBtn.textContent = "Удалить";
            deleteBtn.onclick = () => deletePet(pet.id);

            // Собираем карточку
            cardBody.appendChild(title);
            cardBody.appendChild(text);
            cardBody.appendChild(deleteBtn);
            card.appendChild(cardBody);
            col.appendChild(card);
            petsList.appendChild(col);
        });
    }

    // Функция для удаления питомца
    async function deletePet(petId) {
        hideError();
        try {
            const response = await fetch(`${API_URL}/api/pets/${petId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || data.error || "Ошибка удаления");
            }

            loadPets();

        } catch (error) {
            showError(error.message);
        }
    }

    // Обработчик формы добавления
    addForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        hideError();

        const name = document.getElementById("pet-name").value;
        const species = document.getElementById("pet-species").value;
        const age = parseInt(document.getElementById("pet-age").value);
        const owner = document.getElementById("pet-owner").value;

        try {
            const response = await fetch(`${API_URL}/api/pets`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ name, species, age, owner })
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || data.error || "Ошибка добавления");
            }

            addForm.reset();

            loadPets();

        } catch (error) {
            showError(error.message);
        }
    });

    // Кнопка "Выйти"
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("access_token");
        window.location.href = "login.html";
    });

    loadPets();
});