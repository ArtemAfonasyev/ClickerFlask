const parts = [
    'wheel.png', 'wheel_part.png', 'transport.png', 
    'car-engine.png','disabled.png','piston.png',
    'piston_part.png', 'ak-47.png', 'man.png',
    'dynamite.png', 'exploded.png', 
    'financial-profit_2.png', 'financial-profit.png', 'money.png','saving.png',
    'cat_2.png', 'cat.png', 'kitty.png','paw.png'];
parts.forEach(part => {
    const img = new Image();
    img.src = `/static/images/parts/${part}`;
});

const phrases = [
    "Продай машину",
    "Убей меня уже",
    "Давай в отбойник",
    "Я устала...",
    "Машина не вечная!",
    "Пора в сервис",
    "Бампер отвалится!",
    "Где мой техосмотр?"
];

const phrases_samat = [
    "Вали на родину",
    "Где гражданство?",
    "Давай в отбойник",
    "Где алиби на 11 сентября?",
    "Помидоры по скидке?",
    "Матушка земля!"
];

const phrases_anton = [
    "Антон, почини лампочки!",
    "Антон, где ручки?",
    "Антон, а ты уже раскрыл гос тайну?",
    "Смирно!",
    "Да сер, есть сер!",
    "Матушка земля!",
    'Я люблю Галю'
];

const phrases_alex_skin = [
    "Ало Бизнес!",
    "Займите денег!",
    "Да да деньги!",
    "Где мой бизнес?",
    "Я купил хату нахуй, 12 квадратов нахуй!",
];

const phrases_maxbet = [
    "Собаки депаем!",
    "Додеп додеп еще додеп",
    "ALL IN!!!",
    "Все пенсии мои!",
];

const phrases_yosy = [
    "Мяу мяу мяу",
    "Мурррррр",
    "Мяу Мур",
    "Мяу мяу мяу мяу",
];
function showRandomPhrase() {
    const phraseElement = document.getElementById('clickPhrase');
    const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
    
    phraseElement.textContent = randomPhrase;
    phraseElement.classList.add('show');
    
    setTimeout(() => {
        phraseElement.classList.remove('show');
    }, 2000);
}

function showRandomPhrase_Samat() {
    const phraseElement = document.getElementById('clickPhrase');
    const randomPhrase = phrases_samat[Math.floor(Math.random() * phrases_samat.length)];
    
    phraseElement.textContent = randomPhrase;
    phraseElement.classList.add('show');
    
    setTimeout(() => {
        phraseElement.classList.remove('show');
    }, 2000);
}

function showRandomPhrase_anton() {
    const phraseElement = document.getElementById('clickPhrase');
    const randomPhrase = phrases_anton[Math.floor(Math.random() * phrases_anton.length)];
    
    phraseElement.textContent = randomPhrase;
    phraseElement.classList.add('show');
    
    setTimeout(() => {
        phraseElement.classList.remove('show');
    }, 2000);
}

function showRandomPhrase_alex_skin() {
    const phraseElement = document.getElementById('clickPhrase');
    const randomPhrase = phrases_alex_skin[Math.floor(Math.random() * phrases_alex_skin.length)];
    
    phraseElement.textContent = randomPhrase;
    phraseElement.classList.add('show');
    
    setTimeout(() => {
        phraseElement.classList.remove('show');
    }, 2000);
}

function showRandomPhrase_yosy() {
    const phraseElement = document.getElementById('clickPhrase');
    const randomPhrase = phrases_yosy[Math.floor(Math.random() * phrases_yosy.length)];
    
    phraseElement.textContent = randomPhrase;
    phraseElement.classList.add('show');
    
    setTimeout(() => {
        phraseElement.classList.remove('show');
    }, 2000);
}

function showRandomPhrase_maxbet() {
    const phraseElement = document.getElementById('clickPhrase');
    const randomPhrase = phrases_maxbet[Math.floor(Math.random() * phrases_maxbet.length)];
    
    phraseElement.textContent = randomPhrase;
    phraseElement.classList.add('show');
    
    setTimeout(() => {
        phraseElement.classList.remove('show');
    }, 2000);
}

const clickImage = document.getElementById('clickImage');
const clickImageElement = document.getElementById('clickImageElement');
const clickUrl = clickImage.getAttribute('data-click-url'); // Извлекаем URL



clickImage.addEventListener('click', async function() {
    const currentSkin = clickImageElement.src.split('/').pop();
    
    if (currentSkin === 'car_alex.png') {
        showRandomPhrase();
    }

    else if (currentSkin === 'samat.png') {
        showRandomPhrase_Samat();
    }

    else if (currentSkin === 'anton_new.svg') {
        showRandomPhrase_anton();
    }

    else if (currentSkin === 'alex_skin.png') {
        showRandomPhrase_alex_skin();
    }

    else if (currentSkin === 'yosy.png') {
        showRandomPhrase_yosy();
    }
    
    else if (currentSkin === 'yosy2.png') {
        showRandomPhrase_yosy();
    }

    else if (currentSkin === 'maxbet.png') {
        showRandomPhrase_maxbet();
    }
    

    createCrumbs();
    
    try {
        const response = await fetch(clickUrl);
        if (response.redirected) {
            window.location.href = response.url;
        } else {
            const data = await response.json();
            updateUserDisplay(data);
        }
    } catch (error) {
        console.error('Ошибка:', error);
    }
});

function createCrumbs() {
    const container = clickImage;
    const currentSkin = clickImageElement.src.split('/').pop(); // Получаем имя файла текущего скина
    
    // Проверяем, является ли текущий скин car_alex.png
    if (currentSkin === 'car_alex.png') {
        // Анимация с деталями машины
        const parts = ['wheel.png', 'wheel_part.png', 'transport.png', 'car-engine.png','disabled.png','piston.png'];
        const imgRect = clickImageElement.getBoundingClientRect();
        const centerX = imgRect.width / 2;
        const centerY = imgRect.height / 2;

        for (let i = 0; i < 4; i++) {
            const part = document.createElement('img');
            part.className = 'car-part';
            
            const randomPart = parts[Math.floor(Math.random() * parts.length)];
            part.src = `/static/images/parts/${randomPart}`;
            
            const size = Math.random() * 40 + 20;
            part.style.width = `${size}px`;
            part.style.height = 'auto';

            part.style.left = `${centerX}px`;
            part.style.top = `${centerY}px`;

            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 150 + 100;
            part.style.setProperty('--tx', `${Math.cos(angle) * distance}px`);
            part.style.setProperty('--ty', `${Math.sin(angle) * distance}px`);

            part.style.setProperty('--rotate', `${Math.random() * 360}deg`);

            container.appendChild(part);
            setTimeout(() => part.remove(), 1000);
        }
    } 

    else if (currentSkin === 'samat.png') {
        // Анимация с деталями машины
        const parts = ['ak-47.png', 'man.png','dynamite.png', 'explode.png'];
        const imgRect = clickImageElement.getBoundingClientRect();
        const centerX = imgRect.width / 2;
        const centerY = imgRect.height / 2;

        for (let i = 0; i < 4; i++) {
            const part = document.createElement('img');
            part.className = 'car-part';
            
            const randomPart = parts[Math.floor(Math.random() * parts.length)];
            part.src = `/static/images/parts/${randomPart}`;
            
            const size = Math.random() * 40 + 20;
            part.style.width = `${size}px`;
            part.style.height = 'auto';

            part.style.left = `${centerX}px`;
            part.style.top = `${centerY}px`;

            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 150 + 100;
            part.style.setProperty('--tx', `${Math.cos(angle) * distance}px`);
            part.style.setProperty('--ty', `${Math.sin(angle) * distance}px`);

            part.style.setProperty('--rotate', `${Math.random() * 360}deg`);

            container.appendChild(part);
            setTimeout(() => part.remove(), 1000);
        }
    }

    else if (currentSkin === 'anton_new.svg') {
        // Анимация с деталями машины
        const parts = ['lightbulb.png', 'toilet.png','wardrobe.png', 'idea.png'];
        const imgRect = clickImageElement.getBoundingClientRect();
        const centerX = imgRect.width / 2;
        const centerY = imgRect.height / 2;

        for (let i = 0; i < 4; i++) {
            const part = document.createElement('img');
            part.className = 'car-part';
            
            const randomPart = parts[Math.floor(Math.random() * parts.length)];
            part.src = `/static/images/parts/${randomPart}`;
            
            const size = Math.random() * 40 + 20;
            part.style.width = `${size}px`;
            part.style.height = 'auto';

            part.style.left = `${centerX}px`;
            part.style.top = `${centerY}px`;

            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 150 + 100;
            part.style.setProperty('--tx', `${Math.cos(angle) * distance}px`);
            part.style.setProperty('--ty', `${Math.sin(angle) * distance}px`);

            part.style.setProperty('--rotate', `${Math.random() * 360}deg`);

            container.appendChild(part);
            setTimeout(() => part.remove(), 1000);
        } 
    }
    
    else if (currentSkin === 'alex_skin.png') {
        // Анимация с деталями машины
        const parts = ['financial-profit_2.png', 'financial-profit.png', 'money.png','saving.png'];
        const imgRect = clickImageElement.getBoundingClientRect();
        const centerX = imgRect.width / 2;
        const centerY = imgRect.height / 2;

        for (let i = 0; i < 4; i++) {
            const part = document.createElement('img');
            part.className = 'car-part';
            
            const randomPart = parts[Math.floor(Math.random() * parts.length)];
            part.src = `/static/images/parts/${randomPart}`;
            
            const size = Math.random() * 40 + 20;
            part.style.width = `${size}px`;
            part.style.height = 'auto';

            part.style.left = `${centerX}px`;
            part.style.top = `${centerY}px`;

            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 150 + 100;
            part.style.setProperty('--tx', `${Math.cos(angle) * distance}px`);
            part.style.setProperty('--ty', `${Math.sin(angle) * distance}px`);

            part.style.setProperty('--rotate', `${Math.random() * 360}deg`);

            container.appendChild(part);
            setTimeout(() => part.remove(), 1000);
        }
    }
    else if (currentSkin === 'yosy.png' || currentSkin === 'yosy2.png'){
        // Анимация с деталями машины
        const parts = ['cat_2.png', 'cat.png', 'kitty.png','paw.png'];
        const imgRect = clickImageElement.getBoundingClientRect();
        const centerX = imgRect.width / 2;
        const centerY = imgRect.height / 2;

        for (let i = 0; i < 4; i++) {
            const part = document.createElement('img');
            part.className = 'car-part';
            
            const randomPart = parts[Math.floor(Math.random() * parts.length)];
            part.src = `/static/images/parts/${randomPart}`;
            
            const size = Math.random() * 40 + 20;
            part.style.width = `${size}px`;
            part.style.height = 'auto';

            part.style.left = `${centerX}px`;
            part.style.top = `${centerY}px`;

            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 150 + 100;
            part.style.setProperty('--tx', `${Math.cos(angle) * distance}px`);
            part.style.setProperty('--ty', `${Math.sin(angle) * distance}px`);

            part.style.setProperty('--rotate', `${Math.random() * 360}deg`);

            container.appendChild(part);
            setTimeout(() => part.remove(), 1000);
        }
    }
    else if (currentSkin === 'maxbet.png') {
        // Анимация с деталями машины
        const parts = ['financial-profit_2.png', 'financial-profit.png', 'money.png','saving.png'];
        const imgRect = clickImageElement.getBoundingClientRect();
        const centerX = imgRect.width / 2;
        const centerY = imgRect.height / 2;

        for (let i = 0; i < 4; i++) {
            const part = document.createElement('img');
            part.className = 'car-part';
            
            const randomPart = parts[Math.floor(Math.random() * parts.length)];
            part.src = `/static/images/parts/${randomPart}`;
            
            const size = Math.random() * 40 + 20;
            part.style.width = `${size}px`;
            part.style.height = 'auto';

            part.style.left = `${centerX}px`;
            part.style.top = `${centerY}px`;

            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 150 + 100;
            part.style.setProperty('--tx', `${Math.cos(angle) * distance}px`);
            part.style.setProperty('--ty', `${Math.sin(angle) * distance}px`);

            part.style.setProperty('--rotate', `${Math.random() * 360}deg`);

            container.appendChild(part);
            setTimeout(() => part.remove(), 1000);
        }
    }
    else {
        // Обычная анимация (старая версия)
        const containerRect = container.getBoundingClientRect();
        const centerX = containerRect.width / 2;
        const centerY = containerRect.height / 2;

        for (let i = 0; i < 10; i++) {
            const crumb = document.createElement('div');
            crumb.className = 'crumb';

            const size = Math.random() * 10 + 5;
            crumb.style.width = `${size}px`;
            crumb.style.height = `${size}px`;

            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 50 + 50;
            crumb.style.setProperty('--tx', `${Math.cos(angle) * distance}px`);
            crumb.style.setProperty('--ty', `${Math.sin(angle) * distance}px`);

            container.appendChild(crumb);
            setTimeout(() => crumb.remove(), 1000);
        }
    }
}

function formatNumber(number) {
        if (number >= 1000000) {
            return (number / 1000000).toFixed(1) + 'M'; // Например: 1M
        } else if (number >= 1000) {
            return (number / 1000).toFixed(1) + 'K'; // Например: 1K
        } else {
            return number; // Меньше 1000, просто возвращаем число
        }
}


// Функция для обновления отображения данных пользователя
function updateUserDisplay(data) {
    console.log('Обновленные данные:', data);

    // Обновляем Бобуксы и auto-income
    document.getElementById('points').textContent = `Бобуксы: ${formatNumber(data.points)}`;
    
    document.getElementById('auto-income').innerHTML = `<i class="fas fa-coins"></i> Автоматически: +${formatNumber(data.auto_income)}/час`;

    document.getElementById('click-power').innerHTML = `Сила клика: ${formatNumber(data.click_power)}`;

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
                priceElement.innerHTML = itemData.current_price;  // Обновляем цену товара
            } else {
                console.log(`Товар с id=${itemId} не найден в data.items`);
            }
        });
    } else {
        console.error("Ошибка: 'items' не является массивом или пустое");
    }
}

// Обработка покупок
document.addEventListener('DOMContentLoaded', function() {
    

    document.querySelectorAll('.buy-button').forEach(button => {
        button.addEventListener('click', async function() {
            const itemId = this.closest('.shop-item').dataset.itemId;
            try {
                const response = await fetch(`/buy/${itemId}`);
                const data = await response.json();

                console.log('Данные от сервера: ', data);  // Логируем данные с сервера для диагностики

                if (data.success) {
                    // Обновляем UI
                    updateUserDisplay(data);  // Важно: теперь функция доступна через импорт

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
});
