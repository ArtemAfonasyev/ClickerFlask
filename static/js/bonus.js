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
            const response = await fetch('/claim_bonus', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ item_id: itemId })  // Ключ должен быть "item_id" (как в app.py)
            });
            const data = await response.json();

            if (data.success) {
                showFlashMessage(data.message, 'success');
                // Обновляем баланс на странице
                if (data.points) {
                    const pointsElement = document.querySelector('#points');
                    if (pointsElement) pointsElement.textContent = `Бобуксы: ${data.points}`;
                }
            } else {
                showFlashMessage(data.message, 'error');
            }
        } catch (error) {
            console.error('Ошибка:', error);
            showFlashMessage('Ошибка соединения', 'error');
        }
    });
});

    // Обновление данных товаров
    function updateItemPrices(data) {
        if (Array.isArray(data.items) && data.items.length > 0) {
            document.querySelectorAll('.shop-item').forEach(item => {
                const itemId = parseInt(item.dataset.itemId, 10);  // Преобразуем itemId в целое число
                const priceElement = item.querySelector('.price-value');  // Находим цену в элементе

                console.log(`Обрабатываем товар с id=${itemId}`);  // Логируем id товара на странице

                // Ищем товар с таким id в data.items
                const itemData = data.items.find(i => i.id === itemId);

                if (itemData) {
                    console.log(`Найден товар с id=${itemId}:`, itemData);
                    const formattedPrice = formatNumber(itemData.current_price);  // Форматируем цену
                    priceElement.innerHTML = formattedPrice;  // Обновляем цену товара
                } else {
                    console.log(`Товар с id=${itemId} не найден в data.items`);
                }
            });
        } else {
            console.error("Ошибка: 'items' не является массивом или пустое");
        }
    }

    // Функция для отображения всплывающих сообщений
    function showFlashMessage(message, type) {
        const flashesContainer = document.querySelector('.flashes') || createFlashesContainer();
        const messageElement = document.createElement('li');
        messageElement.className = type;
        messageElement.textContent = message;
        flashesContainer.appendChild(messageElement);
        
        // Автоматическое удаление через 5 секунд
        setTimeout(() => {
            messageElement.remove();
            if (flashesContainer.children.length === 0) {
                flashesContainer.remove();
            }
        }, 5000);
    }

    // Создание контейнера для сообщений, если его нет
    function createFlashesContainer() {
        const container = document.createElement('ul');
        container.className = 'flashes';
        document.querySelector('.container').insertBefore(container, document.querySelector('.shop-items'));
        return container;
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

    // Функция для получения и обновления данных товаров
    function updateItemData() {
        fetch('/get_user_data')
            .then(response => response.json())
            .then(data => {
                console.log('Обновленные данные товаров при запросе: ', data);  // Логируем данные товаров при запросе
                updateItemPrices(data);
            })
            .catch(error => {
                console.error('Ошибка при обновлении данных:', error);
            });
    }

    // Обновляем данные товаров каждые 10 секунд
    setInterval(updateItemData, 10000); // Интервал обновления — 10000 мс (10 секунд)

    // Инициализация первоначальной загрузки данных
    updateItemData();
});
