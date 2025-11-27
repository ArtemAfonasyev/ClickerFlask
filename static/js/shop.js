document.addEventListener('DOMContentLoaded', function() {
    // Функция для форматирования чисел
    function formatNumber(number) {
        if (number >= 1000000) {
            return (number / 1000000).toFixed(1) + 'M'; // Например: 1M
        } else if (number >= 1000) {
            return (number / 1000).toFixed(1) + 'K'; // Например: 1K
        } else {
            return number; // Меньше 1000, просто возвращаем число
        }
    }

    // Обработка покупок
    document.querySelectorAll('.buy-button').forEach(button => {
        button.addEventListener('click', async function() {
            const itemId = this.closest('.shop-item').dataset.itemId;
            try {
                const response = await fetch(`/buy/${itemId}`);
                const data = await response.json();

                console.log('Данные от сервера: ', data);  // Логируем данные с сервера для диагностики

                if (data.success) {
                    // Обновляем UI
                    updateUserDisplay(data);
                    
                    // Показываем сообщение об успехе
                    showFlashMessage(data.message, 'success');
                    
                    // Анимация покупки
                    animatePurchase(itemId);
                } else {
                    showFlashMessage(data.message, 'error');
                }
            } catch (error) {
                console.error('Ошибка:', error);
                showFlashMessage('Ошибка соединения с сервером', 'error');
            }
        });
    });

    // Обновление данных пользователя каждые 5 секунд
    setInterval(updateUserData, 1000); // Интервал обновления — 1000 мс (1 секунда)

    // Функция для обновления отображения данных пользователя
    function updateUserDisplay(data) {
        console.log('Обновленные данные пользователя: ', data);  // Логируем обновленные данные
    
        // Обновляем существующие элементы на странице, сохраняя текст
        document.getElementById('points').innerHTML = `Бобуксы: ${formatNumber(data.points)}`; // Используем formatNumber для очков
        document.getElementById('click-power').innerHTML = `Сила клика: ${formatNumber(data.click_power)}`;
        
        // Обновляем только число в элементе auto-income, сохраняя иконку
        document.getElementById('auto-income').innerHTML = `Автоматически: +${formatNumber(data.auto_income)}/час`;

        // Проверяем, что поле 'items' существует и является массивом
        if (Array.isArray(data.items) && data.items.length > 0) {
            // Обновляем цену товара на странице
            document.querySelectorAll('.shop-item').forEach(item => {
                const itemId = parseInt(item.dataset.itemId, 10);  // Преобразуем itemId в целое число
                const priceElement = item.querySelector('.price-value');  // Находим цену в элементе
    
                console.log(`Обрабатываем товар с id=${itemId}`);  // Логируем id товара на странице
    
                // Ищем товар с таким id в data.items
                const itemData = data.items.find(i => i.id === itemId);  // Преобразуем itemId в целое число
    
                if (itemData) {
                    console.log(`Найден товар с id=${itemId}:`, itemData);  // Логируем найденный товар
                    priceElement.innerHTML = formatNumber(itemData.current_price);  // Используем formatNumber для цены
                } else {
                    console.log(`Товар с id=${itemId} не найден в data.items`);
                }
            });
        } else {
            console.error("Ошибка: 'items' не является массивом или пустое");
        }
    }

    // Функция для получения и обновления данных пользователя
    function updateUserData() {
        fetch('/get_user_data')
            .then(response => response.json())
            .then(data => {
                console.log('Обновленные данные пользователя при запросе: ', data);  // Логируем данные при запросе
                updateUserDisplay(data);
            })
            .catch(error => {
                console.error('Ошибка при обновлении данных:', error);
            });
    }

    // Функция для отображения всплывающих сообщений
    function showFlashMessage(message, type) {
        const flashesContainer = document.getElementById('flash-messages-container');
        
        // Очищаем предыдущее сообщение
        flashesContainer.innerHTML = '';
        
        const messageElement = document.createElement('div');
        messageElement.className = `flash-message ${type}`;
        messageElement.textContent = message;
        flashesContainer.appendChild(messageElement);
        
        // Автоматическое удаление через 5 секунд
        setTimeout(() => {
            messageElement.remove();
        }, 5000);
    }

    // Анимация покупки
    function animatePurchase(itemId) {
        const item = document.querySelector(`.shop-item[data-item-id="${itemId}"]`);
        if (!item) return;
        
        item.classList.add('purchase-animation');
        setTimeout(() => {
            item.classList.remove('purchase-animation');
        }, 1000);
    }
});
