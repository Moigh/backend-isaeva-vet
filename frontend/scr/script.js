document.addEventListener("DOMContentLoaded", () => {
    
    const API_URL = "http://localhost:8000";

    const petsList = document.getElementById("pets-list");
    const addPetContainer = document.getElementById("add-pet-container");
    const addForm = document.getElementById("add-pet-form");
    const authBtn = document.getElementById("auth-btn");

    // Проверка токена
    function isTokenExpired(token) {
    try {
            const payload = JSON.parse(atob(token.split(".")[1]));
            return payload.exp * 1000 < Date.now();
        } catch { return true; }
    }

    const token = localStorage.getItem("access_token");

    if (isTokenExpired(token)) localStorage.removeItem("access_token");

    // Функция для показа ошибок
    function showError(message) {
        const container = document.getElementById("toast-container");
        const toast = document.createElement("div");
        toast.className = "alert alert-danger shadow mb-2";
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    function openEditModal(pet) {
        document.getElementById("edit-pet-id").value = pet.id;
        document.getElementById("edit-pet-name").value = pet.name;
        document.getElementById("edit-pet-kind").value = pet.kind; 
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
            card.style.backgroundColor = "#f3f3f3";

            const cardBody = document.createElement("div");
            cardBody.className = "card-body";

            const title = document.createElement("a");
            title.className = "card-title link-primary link-underline-opacity-0 fs-4 fw-semibold";  
            title.textContent = pet.name;
            title.href = `visits.html?id=${pet.id}`;

            const kindEl = document.createElement("p");
            kindEl.className = "card-text mt-3 mb-1 fw-semibold";
            kindEl.textContent = `Вид: ${pet.kind ?? "—"}`;

            const ageEl = document.createElement("p");
            ageEl.className = "card-text fw-semibold";
            ageEl.textContent = `Возраст: ${pet.age ?? "—"}`;

            // Собираем карточку
            cardBody.appendChild(title);
            cardBody.append(kindEl, ageEl);
            if (token) {
                const editBtn = document.createElement("button");
                editBtn.className = "btn btn-outline-primary btn-sm me-2 fw-semibold";
                editBtn.textContent = "Изменить";
                editBtn.onclick = () => openEditModal(pet);
                cardBody.appendChild(editBtn);

                const deleteBtn = document.createElement("button");
                deleteBtn.className = "btn btn-outline-danger btn-sm fw-semibold";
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

        const payload = {}
        payload.name = document.getElementById("pet-name").value.trim();
        if (document.getElementById("pet-kind").value.trim()) 
            payload.kind = document.getElementById("pet-kind").value.trim();
        if (document.getElementById("pet-age").value.trim()) 
            payload.age = parseInt(document.getElementById("pet-age").value);

        try {
            const response = await fetch(`${API_URL}/api/pets`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(payload)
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

        const payload = {}
        payload.name = document.getElementById("edit-pet-name").value.trim();
        if (document.getElementById("edit-pet-kind").value.trim()) 
            payload.kind = document.getElementById("edit-pet-kind").value.trim();
        if (document.getElementById("edit-pet-age").value.trim()) 
            payload.age = parseInt(document.getElementById("edit-pet-age").value);

        const id = document.getElementById("edit-pet-id").value;

        try {
            const response = await fetch(`${API_URL}/api/pets/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(payload) 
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