from flask import Flask, jsonify, render_template, redirect, url_for, session, request, flash
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
import hashlib
import hmac
from urllib.parse import parse_qs
import json
import logging
from datetime import datetime
import random
# Настройка логирования
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('app.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

def format_number(value):
    if value >= 1_000_000:
        return f"{value / 1_000_000:.1f}M"
    elif value >= 1_000:
        return f"{value / 1_000:.1f}K"
    return str(value)

app = Flask(__name__)
app.secret_key = 'password_mem'
app.config['SESSION_COOKIE_SECURE'] = True  # Только HTTPS
app.config['SESSION_COOKIE_HTTPONLY'] = True
# Конфигурация базы данных
app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://postgres:themoon13@45.12.18.215/clicker_db'
# app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://postgres:test@localhost/ clicker_db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.jinja_env.filters['format_number'] = format_number
db = SQLAlchemy(app)

TELEGRAM_TOKEN = "7773027156:AAHT2zxHv2_mW-X9GdI6fAl8tLAvi8luK5s"  # Токен вашего бота

def validate_init_data(init_data: str) -> bool:
    """Проверяет подлинность данных от Telegram."""
    try:
        # Разделяем данные на ключ-значение
        data_pairs = parse_qs(init_data)
        hash_str = data_pairs.get('hash', [''])[0]
        
        # Формируем строку для проверки
        data_check = []
        for key in sorted(data_pairs.keys()):
            if key != 'hash':
                data_check.append(f"{key}={data_pairs[key][0]}")
        data_check_string = "\n".join(data_check)
        
        # Создаём HMAC-SHA-256 подпись
        secret_key = hashlib.sha256(TELEGRAM_TOKEN.encode()).digest()
        computed_hash = hmac.new(
            secret_key, 
            data_check_string.encode(), 
            hashlib.sha256
        ).hexdigest()
        
        return computed_hash == hash_str
    except Exception as e:
        print(f"Ошибка валидации: {e}")
        return False

def get_telegram_id(init_data: str) -> int:
    """Извлекает telegram_id из initData."""
    data_pairs = parse_qs(init_data)
    user_data = data_pairs.get('user', [''])[0]
    if user_data:
        user_json = json.loads(user_data)
        return user_json.get('id')
    return None


@app.route('/api/register', methods=['POST'])
def api_register():
    data = request.get_json()
    telegram_id = data.get('telegram_id')
    username = f"tg_{telegram_id}"
    
    if User.query.filter_by(username=username).first():
        return jsonify({'success': True}), 200
    
    try:
        new_user = User(username=username)
        new_user.set_password('The_mem')  # Стандартный пароль
        db.session.add(new_user)
        db.session.commit()
        return jsonify({'success': True}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500
    
@app.route('/get_user_data')
def get_user_data():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Необходимо авторизоваться'})

    user = User.query.get(session['user_id'])
    if not user:
        return jsonify({'success': False, 'message': 'Пользователь не найден'})

    if user.current_skin == 'anton_new.svg':
        click_power = 100
    elif user.current_skin == 'car_alex.png':
        click_power = 100
    elif user.current_skin == 'samat.png':
        click_power = 10
    elif user.current_skin == 'yosy.png' or user.current_skin == 'yosy2.png':
        click_power = 1000
    elif user.current_skin == 'alex_skin.png':
        click_power = 0
    elif user.current_skin == 'maxbet.png':
        click_power = 10000
    else:
        click_power = 1

    # Получаем данные о всех товарах и их ценах для пользователя
    items = []
    for upgrade_item in Upgrade.query.all():
        user_upgrade = UserUpgrade.query.filter_by(user_id=user.id, upgrade_id=upgrade_item.id).first()
        quantity = user_upgrade.quantity if user_upgrade else 0
        if upgrade_item.id == 32:
            pass
        if upgrade_item.id < 10:
            current_price = upgrade_item.price * (3 ** quantity) if quantity > 0 else upgrade_item.price
        elif 10 <= upgrade_item.id < 20:
            current_price = upgrade_item.price * (6 ** quantity) if quantity > 0 else upgrade_item.price
        elif 20 <= upgrade_item.id < 30:
            current_price = upgrade_item.price * (2 ** quantity) if quantity > 0 else upgrade_item.price
        else:
            current_price = user_upgrade.current_price if user_upgrade else upgrade_item.price

        items.append({
            'id': upgrade_item.id,
            'name': upgrade_item.name,
            'price': upgrade_item.price,
            'current_price': current_price
        })

    return jsonify({
        'success': True,
        'message': f'Успешно куплено: {upgrade_item.name}', 
        'points': user.points,
        'skin': user.current_skin,
        'click_power': click_power,
        'auto_income': user.stored_auto_income * 3600,
        'items': items
    })




@app.before_request
def update_passive_income():
    if 'user_id' in session:
        user = User.query.get(session['user_id'])
        if user:
            current_time = datetime.utcnow()
            time_since_last_income = (current_time - user.last_income_time).total_seconds()
            
            max_inactive_time = 4 * 3600  # 6 часов
            effective_time = min(time_since_last_income, max_inactive_time)
            
            if effective_time >= 1:
                # Используем stored_auto_income вместо динамического расчета
                income_to_add = int(user.stored_auto_income * effective_time)
                if income_to_add > 0:
                    user.points += income_to_add
                    user.last_income_time = current_time
                    db.session.commit()

# Модель для хранения улучшений пользователя
class UserUpgrade(db.Model):
    __tablename__ = 'user_upgrades'
    __table_args__ = {'schema': 'clicker'}
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('clicker.users.id'), nullable=False)
    upgrade_type = db.Column(db.String(50), nullable=False)  # 'auto_clicker', 'click_power', 'cosmetic'
    upgrade_id = db.Column(db.Integer, nullable=False)       # ID конкретного улучшения
    quantity = db.Column(db.Integer, default=1)              # Количество для stackable улучшений
    current_price = db.Column(db.Integer)                    # Текущее поле для цены товара
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    user = db.relationship('User', backref='upgrades')

class User(db.Model):
    __tablename__ = 'users'
    __table_args__ = {'schema': 'clicker'}

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.Text)
    points = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, server_default=db.func.now())
    updated_at = db.Column(db.DateTime, server_default=db.func.now(), onupdate=db.func.now())
    current_skin = db.Column(db.String(100), default='click-icon.png')  
    bonus_claimed = db.Column(db.Boolean, default=False)
    bonus_claimed_2 = db.Column(db.Boolean, default=False)
    tg_name = db.Column(db.Text)  # Имя пользователя из Telegram (если доступно)
    stored_auto_income = db.Column(db.Integer, default=0)  # Новое поле
    last_income_time = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def update_auto_income(self):
        """Пересчитывает и сохраняет auto_income в БД"""
        income = 0
        for upgrade in self.upgrades:
            if upgrade.upgrade_type == 'auto_clicker':
                db_upgrade = Upgrade.query.get(upgrade.upgrade_id)
                if db_upgrade:
                    income += db_upgrade.value * upgrade.quantity
        self.stored_auto_income = income

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'tg_name': self.tg_name, 
            'points': self.points
        }

    def get_upgrades_data(self):
        """Возвращает структурированные данные об улучшениях для отображения"""
        upgrades_data = []

        upgrades_grouped = {}
        for upgrade in self.upgrades:
            db_upgrade = Upgrade.query.get(upgrade.upgrade_id)
            if not db_upgrade:
                continue
            key = (db_upgrade.type, db_upgrade.id)
            if key not in upgrades_grouped:
                upgrades_grouped[key] = {
                    'quantity': 0,
                    'upgrade': db_upgrade
                }
            upgrades_grouped[key]['quantity'] += upgrade.quantity

        for (upgrade_type, upgrade_id), data in upgrades_grouped.items():
            upgrade = data['upgrade']
            upgrades_data.append({
                'name': upgrade.name,
                'image': upgrade.image,
                'type': upgrade.type,
                'value': upgrade.value,
                'quantity': data['quantity'],
                'description': upgrade.description or ''
            })

        return upgrades_data


    @property
    def auto_income(self):
        """Вычисляет автоматический доход в секунду"""
        income = 0
        for upgrade in self.upgrades:
            if upgrade.upgrade_type == 'auto_clicker':
                db_upgrade = Upgrade.query.get(upgrade.upgrade_id)
                if db_upgrade:
                    income += db_upgrade.value * upgrade.quantity
        return income


    @property
    def click_power(self):
        """Вычисляет общую силу клика"""
        power = 1  # Базовая сила
        for upgrade in self.upgrades:
            if upgrade.upgrade_type == 'click_power':
                db_upgrade = Upgrade.query.get(upgrade.upgrade_id)
                if db_upgrade:
                    power += db_upgrade.value * upgrade.quantity
        return power


class Upgrade(db.Model):
    __tablename__ = 'upgrades'
    __table_args__ = {'schema': 'clicker'}

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    image = db.Column(db.String(100))
    type = db.Column(db.String(50), nullable=False)  
    value = db.Column(db.Integer, default=0)
    price = db.Column(db.Integer, nullable=False)
    description = db.Column(db.Text, default='')


def get_or_create_user(telegram_id, telegram_name=None):
    """Создаёт или возвращает пользователя по telegram_id, обновляя имя при необходимости"""
    username = f"tg_{telegram_id}"
    user = User.query.filter_by(username=username).first()
    logger.info(f"Пошел чекать юзера {username}, {user}, {telegram_id}, {telegram_name}")
    if not user:
        logger.info(f"создание {username}")
        user = User(
            username=username,
            tg_name=telegram_name or f"User{telegram_id}",  # Запасной вариант
            password_hash=generate_password_hash('The_mem')
        )
        db.session.add(user)
        db.session.commit()
    elif not user.tg_name and telegram_name:  # Обновляем если поле пустое
        user.tg_name = telegram_name
        db.session.commit()
    
    return user
        
@app.route('/')
def index():
    logger.info(f"Начало обработки запроса к /")
    logger.info(f"Параметры запроса: {request.args}")

    init_data = request.args.get('initData')
    logger.info(f"init_data = {init_data}")
    # update_all_users_auto_income()
    if init_data and validate_init_data(init_data):
        logger.info(f"зашел в tgWebAppData")
        data_pairs = parse_qs(init_data)
        user_data = json.loads(data_pairs.get('user', ['{}'])[0])
        telegram_id = user_data.get('id')
        telegram_name = user_data.get('first_name')  # Имя из Telegram
        if telegram_id:
            user = get_or_create_user(telegram_id, telegram_name )
            session['user_id'] = user.id
            logger.info(f"user в tgWebAppData {user}")
            return render_template('index.html', user=user)
        
    # Обработка telegram_id из URL
    telegram_id = request.args.get('telegram_id')
    telegram_name = request.args.get('tg_name')  # Получаем имя из параметров запроса
    if telegram_id:
        logger.info(f"зашел в telegram_id")
        user = get_or_create_user(telegram_id, telegram_name)  # Передаем имя
        session['user_id'] = user.id
        logger.info(f"user в telegram_id {user}")
        return render_template('index.html', user=user)
        

    # Проверка сессии (fallback)
    if 'user_id' in session:
        user = User.query.get(session['user_id'])
        if user:
            logger.info(f"Пользователь авторизован через сессию: {user.username}")
            return render_template('index.html', user=user)

    logger.warning("Перенаправление на регистрацию")
    return redirect(url_for('register'))

@app.route('/click')
def click():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Не авторизован'}), 401
    
    user = User.query.get(session['user_id'])
    if user.current_skin == 'anton_new.svg':
        user.points += 100
        click_power = 100
    elif user.current_skin == 'car_alex.png':
        user.points -= 100
        click_power = -100
    elif user.current_skin == 'samat.png':
        user.points += 10
        click_power = 10
    elif user.current_skin == 'yosy.png' or user.current_skin == 'yosy2.png':
        if random.random() < 0.02:
            if user.current_skin != 'yosy2.png':
                user.current_skin = 'yosy2.png'
                db.session.commit()
                return redirect(url_for('index'))
        user.points += 1000
        click_power = 1000
    elif user.current_skin == 'alex_skin.png':
        if random.random() < 0.1:
            user.points += 100000
        else:
            user.points -= 10000
        click_power = 0
    elif user.current_skin == 'maxbet.png':
        user.points += 10000
        click_power = 10000
    else:
        user.points += user.click_power
        click_power = user.click_power

    db.session.commit()


    
    return jsonify({
        'success': True,
        'points': user.points,
        'click_power': click_power,
        'auto_income': user.stored_auto_income * 3600,  # Добавляем auto_income
        'items': []  # Возвращаем пустой массив, если улучшений нет
    })

@app.route('/shop')
def shop():
    if 'user_id' not in session:
        return redirect(url_for('register'))
    
    user = User.query.get(session['user_id'])
    return render_template('shop.html', user={
        'points': user.points,
        'auto_clickers': sum(u.quantity for u in user.upgrades if u.upgrade_type == 'auto_clicker'),
        'click_power': user.click_power, 
        'stored_auto_income' : user.stored_auto_income * 3600,  # Пример: 5000 -> 5K
    })

@app.route('/premium')
def premium():
    if 'user_id' not in session:
        return redirect(url_for('register'))
    
    user = User.query.get(session['user_id'])
    return render_template('premium.html', user={
        'points': user.points,
        'auto_clickers': sum(u.quantity for u in user.upgrades if u.upgrade_type == 'auto_clicker'),
        'click_power': user.click_power
    })
@app.route('/bar')
def bar():
    if 'user_id' not in session:
        return redirect(url_for('register'))
    
    user = User.query.get(session['user_id'])
    return render_template('bar.html', user={
        'points': user.points,
        'auto_clickers': sum(u.quantity for u in user.upgrades if u.upgrade_type == 'auto_clicker'),
        'click_power': user.click_power
    })

@app.route('/skin')
def skin():
    if 'user_id' not in session:
        return redirect(url_for('register'))
    
    user = User.query.get(session['user_id'])
    return render_template('skin.html', user={
        'points': user.points,
        'auto_clickers': sum(u.quantity for u in user.upgrades if u.upgrade_type == 'auto_clicker'),
        'click_power': user.click_power
    })


@app.route('/bonus')
def bonus():
    if 'user_id' not in session:
        return redirect(url_for('register'))
    
    user = User.query.get(session['user_id'])
    return render_template('bonus.html', user={
        'points': user.points,
        'auto_clickers': sum(u.quantity for u in user.upgrades if u.upgrade_type == 'auto_clicker'),
        'click_power': user.click_power
    })



def update_all_users_auto_income():
    """Пересчитываем stored_auto_income для всех пользователей при старте"""
    users = User.query.all()  # Получаем всех пользователей
    for user in users:
        user.update_auto_income()  # Обновляем auto_income для каждого пользователя
    db.session.commit()  # Сохраняем изменения в базе данных

@app.route('/buy/<int:item_id>')
def buy(item_id):
    try:
        if 'user_id' not in session:
            app.logger.error('Пользователь не авторизован')
            return jsonify({'success': False, 'message': 'Необходимо авторизоваться'})

        user = User.query.get(session['user_id'])
        item = Upgrade.query.get(item_id)
        
        app.logger.info(f"Попытка покупки: user_id={user.id}, item_id={item_id}")

        if not item:
            app.logger.error(f'Товар не найден: item_id={item_id}')
            return jsonify({'success': False, 'message': 'Товар не найден'})
        
        # Обработка косметических предметов (скинов)
        if item.type == 'cosmetic':
            upgrade = UserUpgrade.query.filter_by(
                user_id=user.id,
                upgrade_type=item.type,
                upgrade_id=item.id
            ).first()
            if not upgrade:
                upgrade = UserUpgrade(
                    user_id=user.id,
                    upgrade_type=item.type,
                    upgrade_id=item.id,
                    quantity=1,
                    current_price=item.price
                )
                db.session.add(upgrade)

            if upgrade.current_price is None:
                upgrade.current_price = 0
            if user.points < upgrade.current_price:
                return jsonify({
                    'success': False,
                    'message': f'Недостаточно очков. Нужно: {item.price}, у вас: {user.points}'
                })
            
            user.current_skin = item.image
            user.points -= upgrade.current_price
            
            upgrade.current_price = 0
            db.session.commit()
            
            return jsonify({
                'success': True,
                'message': f'Скин успешно применен: {item.name}',
                'skin': item.image,
                'points': user.points
            })

        # Остальная логика для обычных улучшений
        upgrade = UserUpgrade.query.filter_by(
            user_id=user.id,
            upgrade_type=item.type,
            upgrade_id=item.id
        ).first()

        if upgrade and item.id < 10:
            current_price = upgrade.current_price * 3 if upgrade.current_price else item.price
            upgrade.current_price = current_price
            upgrade.quantity += 1
        elif upgrade and item.id >= 10 and item.id < 20:
            current_price = upgrade.current_price * 6 if upgrade.current_price else item.price
            upgrade.current_price = current_price
            upgrade.quantity += 1

        elif upgrade and item.id >= 20 and item.id < 30:
            current_price = upgrade.current_price * 2 if upgrade.current_price else item.price
            upgrade.current_price = current_price
            upgrade.quantity += 1
        else:
            current_price = item.price
            upgrade = UserUpgrade(
                user_id=user.id,
                upgrade_type=item.type,
                upgrade_id=item.id,
                quantity=1,
                current_price=current_price
            )
            db.session.add(upgrade)

        if user.points < current_price:
            return jsonify({
                'success': False,
                'message': f'Недостаточно очков. Нужно: {current_price}, у вас: {user.points}'
            })

        user.points -= current_price
        
        

        items = []
        # Переименуем переменную цикла (например, в upgrade_item)
        for upgrade_item in Upgrade.query.all():
            user_upgrade = UserUpgrade.query.filter_by(user_id=user.id, upgrade_id=upgrade_item.id).first()
            quantity = user_upgrade.quantity if user_upgrade else 0
            if upgrade and upgrade_item.id < 10:
                current_price = upgrade_item.price * (3 ** quantity) if quantity > 0 else upgrade_item.price
            elif upgrade and upgrade_item.id >= 10 and upgrade_item.id < 20:
                current_price = upgrade_item.price * (6 ** quantity) if quantity > 0 else upgrade_item.price
            items.append({
                'id': upgrade_item.id,
                'name': upgrade_item.name,
                'price': upgrade_item.price,
                'current_price': current_price
            })

        user.update_auto_income()
        db.session.commit()
        # Теперь item остался оригинальным (из item = Upgrade.query.get(item_id))
        return jsonify({
            'success': True,
            'message': f'Успешно куплено: {item.name}', 
            'points': user.points,
            'auto_income': user.auto_income,
            'click_power': user.click_power,
            'items': items
        })
    except Exception as e:
        app.logger.error(f'Ошибка при покупке: {str(e)}')
        return jsonify({'success': False, 'message': 'Внутренняя ошибка сервера'})

@app.route('/auto_click')
def auto_click():
    if 'user_id' not in session:
        return jsonify({'success': False})
    
    user = User.query.get(session['user_id'])
    if user.auto_income > 0:
        user.points += user.auto_income
        db.session.commit()
        return jsonify({
            'success': True,
            'points': user.points,
            'added': user.auto_income 
        })
    return jsonify({'success': False})

# Регистрация
@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']
        
        if User.query.filter_by(username=username).first():
            flash('Имя пользователя уже занято')
            return redirect(url_for('register'))
        
        new_user = User(username=username)
        new_user.set_password(password)
        db.session.add(new_user)
        db.session.commit()
        
        session['user_id'] = new_user.id
        return redirect(url_for('index'))
    
    return render_template('register.html')

# Вход
@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']
        
        user = User.query.filter_by(username=username).first()
        
        if not user or not user.check_password(password):
            flash('Неверное имя пользователя или пароль')
            return redirect(url_for('register'))
        
        session['user_id'] = user.id
        return redirect(url_for('index'))
    
    return render_template('login.html')

@app.route('/claim_bonus', methods=['POST'])
def claim_bonus():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Необходимо авторизоваться'})

    user = User.query.get(session['user_id'])
    if not user:
        return jsonify({'success': False, 'message': 'Пользователь не найден'})

    item_id = request.json.get('item_id')  # Обратите внимание на ключ 'item_id' (не 'itemId')

    if user.bonus_claimed and item_id == "40":
        return jsonify({'success': False, 'message': 'Вы уже получили бонус'})
    
    if user.bonus_claimed_2 and item_id == "41":
        return jsonify({'success': False, 'message': 'Вы уже получили бонус'})
    
    if item_id == "40":
        user.points += 50000
        user.bonus_claimed = True
        db.session.commit()
        return jsonify({
            'success': True,
            'message': 'Бонус за подписку на разработчика получен! +50К очков.',
            'points': user.points
        })
    elif item_id == "41":
        user.points += 50000
        user.bonus_claimed_2 = True
        db.session.commit()
        return jsonify({
            'success': True,
            'message': 'Бонус за подписку на Ксюшку получен! +50К очков.',
            'points': user.points
        })

    return jsonify({'success': False, 'message': 'Неверный бонус'})


@app.route('/leaderboard')
def leaderboard():
    if 'user_id' not in session:
        return redirect(url_for('register'))
    
    # Получаем всех пользователей с их статистикой
    users = []

    for user in User.query.order_by(User.points.desc()).all():
        # Считаем улучшения разных типов
        
        users.append({
            'username': user.tg_name or user.username,
            'points': user.points,
            'stored_auto_income': user.stored_auto_income * 60 * 60  # Пример: 5000 -> 5K
        })
    
    return render_template('leaderboard.html', users=users)


@app.route('/developer_team')
def developer_team():
    return render_template('developer_team.html')

# Выход
@app.route('/logout')
def logout():
    # session.pop('user_id', None)
    return redirect(url_for('register'))


with app.app_context():
    db.create_all()

if __name__ == '__main__':
    app.run(debug=True)