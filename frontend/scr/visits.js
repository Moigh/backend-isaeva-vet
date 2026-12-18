document.addEventListener("DOMContentLoaded", () => {
    const API_URL = "http://localhost:8000";

    // ID питомца из адресной строки
    const params = new URLSearchParams(window.location.search);
    const petId = params.get("id");

    const petNameHeader = document.getElementById("pet-name");
    const visitsList = document.getElementById("visits-list");
    const addVisitContainer = document.getElementById("add-visit-container");
    const addVisitForm = document.getElementById("add-visit-form");
    const authBtn = document.getElementById("auth-btn");

    // Проверка токена
    function isTokenExpired(token) {
    if (!token) return true;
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

    function formatDate(isoString) {
        if (!isoString) return "Дата не указана";
        
        const date = new Date(isoString);
        
        if (isNaN(date.getTime())) return isoString; 

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');

        return `${year}.${month}.${day} ${hours}:${minutes}`;
    }

    if (!token) {
        authBtn.textContent = "Войти";
        authBtn.onclick = () => { window.location.href = "login.html"; };
        addVisitContainer.classList.add("d-none");
    } else {
        authBtn.textContent = "Выйти";
        authBtn.onclick = () => { 
            localStorage.removeItem("access_token");
            window.location.reload(); 
        };
        addVisitContainer.classList.remove("d-none");
    }

    // Загружаем данные
    async function loadData() {
        if (!petId) {
            addVisitContainer.classList.add("d-none");
            showError("ID питомца не указан в ссылке.");
            return;
        }

        try {
            const headers = token ? { "Authorization": `Bearer ${token}` } : {};

            // Сначала загружаем инфо о питомце, имя в заголовок
            const petResponse = await fetch(`${API_URL}/api/pets/${petId}`, { headers });
            if (petResponse.ok) {
                const pet = await petResponse.json();
                petNameHeader.textContent = `🐾 ${pet.name}`;
            }
            else{
                addVisitContainer.classList.add("d-none");
                if (petResponse.status == 404) 
                    throw new Error("Питомец не найден.");
            }

            // визиты
            const visitsResponse = await fetch(`${API_URL}/api/pets/${petId}/visits`, { headers });

            if (!visitsResponse.ok) {
                const data = await visitsResponse.json().catch(() => ({}));
                throw new Error(data.message || data.error || "Ошибка загрузки визитов");
            }

            const visits = await visitsResponse.json();
            renderVisits(visits);

        } catch (error) {
            showError(error.message);
        }
    }

    // Отрисовка визитов
    function renderVisits(visits) {
        visitsList.innerHTML = "";

        if (!visits || visits.length === 0) {
            visitsList.innerHTML = '<p class="text-muted text-center">У этого питомца пока нет записей о визитах.</p>';
            return;
        }

        visits.forEach(visit => {
            const card = document.createElement("div");
            card.className = "card mb-3";

            const cardBody = document.createElement("div");
            cardBody.className = "card-body";

            const title = document.createElement("h5");
            title.className = "card-title";
            const formattedDate = formatDate(visit.date); 
            title.textContent = `📅 ${formattedDate} — ${visit.reason}`; 

            const text = document.createElement("p");
            text.className = "card-text";
            text.textContent = `Диагноз: ${visit.diagnosis || "Не указан"}`;

            cardBody.appendChild(title);
            cardBody.appendChild(text);
            card.appendChild(cardBody);
            visitsList.appendChild(card);
        });
    }

    // Прием из формы добавления визита
    addVisitForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const date = document.getElementById("visit-date").value;
        const reason = document.getElementById("visit-reason").value;
        const diagnosis = document.getElementById("visit-diagnosis").value;

        try {
            const response = await fetch(`${API_URL}/api/pets/${petId}/visits`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ date, reason, diagnosis })
            });

            if (!response.ok) {
                if (response.status == 401) {
                    localStorage.removeItem("access_token");
                    window.location.reload();
                    return;
                }
                if (response.status === 403) throw new Error("У вас нет прав на добавление визита.");
                if (response.status === 409) throw new Error("На это время уже записан другой визит!");
                const data = await response.json().catch(() => ({}));
                throw new Error(data.message || data.error || "Ошибка добавления визита");
            }

            addVisitForm.reset();
            loadData();

        } catch (error) {
            showError(error.message);
        }
    });

    loadData();

    
    const tokenForSSE = localStorage.getItem("access_token") || "";
    const eventSource = new EventSource(`${API_URL}/api/events?token=${tokenForSSE}`);

    eventSource.addEventListener('open', () => {
        console.log("SSE соединение установлено!");
    });

    eventSource.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            console.log("Получено сообщение с сервера:", data);
            
            if (data.pet_id == petId) {
                loadData();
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