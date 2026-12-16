import {
    renderCurrentDate,
    initNavigation
} from "./ui.js";

// Запуск приложения
function initApp() {
    renderCurrentDate();
    initNavigation();

    console.log("FinanceBoard успешно запущен!");
}

initApp();
