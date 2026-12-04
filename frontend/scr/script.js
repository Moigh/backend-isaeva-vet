document.addEventListener("DOMContentLoaded", () => {
    
    const API_URL = "http://localhost:8000";

    const petsList = document.getElementById("pets-list");
    const addPetContainer = document.getElementById("add-pet-container");
    const addForm = document.getElementById("add-pet-form");
    const errorBox = document.getElementById("error-message");
    const authBtn = document.getElementById("auth-btn");

    // Проверка токена
    const token = localStorage.getItem("access_token");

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

    function openEditModal(pet) {
        document.getElementById("edit-pet-id").value = pet.id;
        document.getElementById("edit-pet-name").value = pet.name;
        document.getElementById("edit-pet-species").value = pet.species || pet.kind; // подставь своё имя поля
        document.getElementById("edit-pet-age").value = pet.age;

        // Инициализируем и показываем модальное окно Bootstrap
        const modalElement = document.getElementById("editPetModal");
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
    }

    if (!token) {
        authBtn.textContent = "Войти";
        authBtn.onclick = () => { window.location.href = "login.html"; };
        addPetContainer.classList.add("d-none");
    } else {
        authBtn.textContent = "Выйти";
        authBtn.onclick = () => { 
            localStorage.removeItem("access_token");
            window.location.reload();
        };
        addPetContainer.classList.remove("d-none");
    }

    // Функция для загрузки питомцев
    async function loadPets() {
        hideError();
        try {
            const headers = {};
            if (token) {
                headers["Authorization"] = `Bearer ${token}`;
            }

            const response = await fetch(`${API_URL}/api/pets`, { headers });

            if (!response.ok) {
                if (response.status == 401) {
                    localStorage.removeItem("access_token");
                    window.location.reload();
                    return;
                }
                if (response.status == 403) {
                    throw new Error("У вас нет прав на это действие.");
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

        if (pets.length == 0) {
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

            const title = document.createElement("a");
            title.className = "card-title text-decoration-none text-dark";
            title.textContent = pet.name; 
            title.href = `visits.html?id=${pet.id}`;

            const text = document.createElement("p");
            text.className = "card-text";
            text.textContent = `Вид: ${pet.kind}, Возраст: ${pet.age}`;  

            // Собираем карточку
            cardBody.appendChild(title);
            cardBody.appendChild(text);
            if (token) {
                const editBtn = document.createElement("button");
                editBtn.className = "btn btn-warning btn-sm mt-2 me-2";
                editBtn.textContent = "Изменить";
                editBtn.onclick = () => openEditModal(pet);
                cardBody.appendChild(editBtn);

                const deleteBtn = document.createElement("button");
                deleteBtn.className = "btn btn-danger btn-sm";
                deleteBtn.textContent = "Удалить";
                deleteBtn.onclick = () => deletePet(pet.id);
                cardBody.appendChild(deleteBtn);
            }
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
                if (response.status == 401) {
                    localStorage.removeItem("access_token");
                    window.location.reload();
                    return;
                }
                if (response.status == 403) {
                    throw new Error("У вас нет прав на это действие.");
                }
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

        try {
            const response = await fetch(`${API_URL}/api/pets`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ name, species, age})
            });

            if (!response.ok) {
                if (response.status == 401) {
                    localStorage.removeItem("access_token");
                    window.location.reload();
                    return;
                }
                const data = await response.json();
                throw new Error(data.message || data.error || "Ошибка добавления");
            }

            addForm.reset();

            loadPets();

        } catch (error) {
            showError(error.message);
        }
    });

    document.getElementById("edit-pet-form").addEventListener("submit", async (event) => {
        event.preventDefault();
        hideError();

        const id = document.getElementById("edit-pet-id").value;
        const name = document.getElementById("edit-pet-name").value;
        const kind = document.getElementById("edit-pet-species").value;
        const age = parseInt(document.getElementById("edit-pet-age").value);

        try {
            const response = await fetch(`${API_URL}/api/pets/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ name, kind, age}) 
            });

            if (!response.ok) {
                if (response.status == 401) {
                    localStorage.removeItem("access_token");
                    window.location.reload();
                    return;
                }
                if (response.status == 403) {
                    throw new Error("У вас нет прав на это действие.");
                }
                const data = await response.json().catch(() => ({}));
                throw new Error(data.message || data.error || "Ошибка обновления");
            }

            // Закрываем модальное окно
            const modalElement = document.getElementById("editPetModal");
            const modal = bootstrap.Modal.getInstance(modalElement);
            modal.hide();

            // Перезагружаем список, чтобы увидеть изменения
            loadPets();

        } catch (error) {
            showError(error.message);
        }
    });

    loadPets();

    
    const tokenForSSE = localStorage.getItem("access_token") || "";
    const eventSource = new EventSource(`${API_URL}/api/events?token=${tokenForSSE}`);

    eventSource.addEventListener('open', () => {
        console.log("SSE соединение установлено");
    });

    eventSource.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            console.log("Получено сообщение с сервера:", data);
            
            if (data.type == "pet_updated") {
                loadPets();
            }
        } catch (e) {
            console.error("Ошибка парсинга SSE:", e);
        }
    };

    eventSource.onerror = (err) => {
        console.warn("SSE соединение разорвано.");
    };

    window.addEventListener('beforeunload', () => {
        eventSource.close();
    });
});