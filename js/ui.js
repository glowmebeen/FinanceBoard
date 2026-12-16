
// Отображение текущей даты
export function renderCurrentDate() {
    const dateElement = document.querySelector("#current-date");

    const today = new Date();

    const formattedDate = new Intl.DateTimeFormat("ru-RU", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(today);

    dateElement.textContent = formattedDate;
}


// Работа бокового меню
export function initNavigation() {
    const links = document.querySelectorAll(".nav-link");

    links.forEach(link => {
        link.addEventListener("click", () => {

            links.forEach(item => {
                item.classList.remove("active");
            });

            link.classList.add("active");
        });
    });
}
