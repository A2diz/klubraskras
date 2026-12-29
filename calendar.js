(() => {
  const root = document.querySelector('.club-calendar');
  if (!root) return;

  const prompts = [
    ['Цвет дня', 'Выбери оттенок по настроению и раскрась им самый важный предмет на странице.'],
    ['Только три цвета', 'Выбери три оттенка и попробуй раскрасить ими всю страницу.'],
    ['До и после', 'Сфотографируй страницу до раскрашивания и после. Поделись двумя снимками с клубом.'],
    ['Один цвет, много оттенков', 'Пусть колесо выберет цвет, а ты найди к нему несколько светлых и тёмных тонов.'],
    ['Раскраска наоборот', 'Начни с фона и маленьких деталей, а главных героев оставь напоследок.'],
    ['Поменялись палитрами', 'Собери палитру для подруги, а она — для тебя. Раскрасьте с тем, что выбрала другая.'],
    ['Случайный предмет', 'Выбери номер броском кубика и раскрась предмет с таким номером цветом из колеса.'],
    ['Тихий час', 'Поставь таймер на 15 минут, отложи телефон и раскрашивай в своём темпе.'],
    ['Без чёрного', 'Обведи контуры дополнительным цветом и посмотри, как изменится настроение страницы.'],
    ['Цветовой дуэт', 'Выбери два цвета, которые редко используешь вместе, и найди им место на одной странице.'],
    ['Фон первым', 'Сначала раскрась всё вокруг персонажей, а потом подбери им подходящие цвета.'],
    ['Тёплое и холодное', 'Сочетай один тёплый и один холодный оттенок и повтори оба в разных деталях.'],
    ['Маленький акцент', 'Оставь страницу спокойной и выдели ярким цветом только три небольшие детали.'],
    ['Палитра под музыку', 'Включи любимую песню и выбери цвета, которые подходят её настроению.'],
    ['Поменялись страницами', 'Обменяйтесь с подругой раскрасками и раскрасьте по одной странице друг для друга.'],
    ['Один предмет — главный', 'Выбери предмет, который сегодня будет главным, и сделай его самым заметным цветом.'],
    ['Мягкие оттенки', 'Раскрась страницу только нежными светлыми цветами.'],
    ['Яркое настроение', 'Добавь три ярких акцента в неожиданных местах.'],
    ['Повтори цвет', 'Выбери один оттенок и повтори его хотя бы в пяти местах страницы.'],
    ['Сначала мелочи', 'Раскрась мелкие детали, потом переходи к крупным областям.'],
    ['Своя палитра', 'Собери сочетание из любимых оттенков и дай ему название.'],
    ['Цветовой сюрприз', 'Закрой глаза, выбери карандаш и найди на странице деталь для его цвета.'],
    ['Одна гамма', 'Оставайся в одной цветовой гамме: например, зелёной, синей или розовой.'],
    ['Раскрась историю', 'Придумай, что произошло до этой сцены и какие цвета это покажут.'],
    ['Новый любимый цвет', 'Используй цвет, который обычно обходишь стороной, хотя бы в одной детали.'],
    ['Цветовые пары', 'Выбери две пары сочетающихся цветов и чередуй их по странице.'],
    ['Крупные пятна', 'Сначала заполни большие области, а узоры и контуры оставь на потом.'],
    ['Деталь дня', 'Выбери одну крошечную деталь и раскрась её особенно внимательно.'],
    ['Свободный выбор', 'Открой любую страницу и начни с цвета, который первым попался под руку.'],
    ['Немного блеска', 'Добавь металлик, белый блик или яркий контур в нескольких местах.'],
    ['Покажи процесс', 'Сделай снимок в начале и в конце раскрашивания и расскажи клубу, что было самым приятным.'],
  ];
  const config = window.CLUB_CALENDAR_CONFIG || {};
  const endpoint = config.projectUrl && config.publishableKey
    ? `${config.projectUrl}/functions/v1/club-calendar`
    : '';
  const monthTitle = root.querySelector('.calendar-month-title');
  const daysGrid = root.querySelector('.calendar-days');
  const dateLabel = root.querySelector('.calendar-date');
  const taskTitle = root.querySelector('.calendar-task-title');
  const taskText = root.querySelector('.calendar-task-text');
  const completionNote = root.querySelector('.calendar-completion-note');
  const status = root.querySelector('.calendar-form-status');
  const form = root.querySelector('.calendar-checkin');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  let selectedDate = new Date(today);
  let completions = [];

  const dateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const formatDate = (date) => new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(date);
  const taskFor = (date) => prompts[(Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 1).getTime()) / 86400000) + date.getDate() - 1) % prompts.length];
  const monthKey = () => `${shownMonth.getFullYear()}-${String(shownMonth.getMonth() + 1).padStart(2, '0')}`;

  function showSelectedDate() {
    const [title, text] = taskFor(selectedDate);
    dateLabel.textContent = formatDate(selectedDate);
    taskTitle.textContent = title;
    taskText.textContent = text;
    status.textContent = '';
    renderDays();
    renderCompletions();
  }

  function renderCompletions() {
    const names = completions.filter((item) => item.challenge_date === dateKey(selectedDate)).map((item) => item.participant_name);
    let list = root.querySelector('.calendar-completions');
    if (!list) {
      list = document.createElement('div');
      list.className = 'calendar-completions';
      completionNote.before(list);
    }
    list.replaceChildren();
    if (names.length) {
      const label = document.createElement('strong');
      label.textContent = 'Уже выполнили:';
      list.append(label);
      names.forEach((name) => {
        const item = document.createElement('div');
        item.className = 'calendar-completion-item';
        const chip = document.createElement('span');
        chip.textContent = name;
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'calendar-completion-remove';
        remove.textContent = '×';
        remove.setAttribute('aria-label', `Удалить отметку ${name} за ${formatDate(selectedDate)}`);
        remove.title = 'Удалить отметку';
        remove.addEventListener('click', async () => {
          const password = form.elements.password.value;
          if (!password) {
            status.textContent = 'Введи пароль, затем нажми × ещё раз.';
            form.elements.password.focus();
            return;
          }
          remove.disabled = true;
          status.textContent = 'Удаляю отметку…';
          try {
            const response = await fetch(endpoint, {
              method: 'DELETE',
              headers: { apikey: config.publishableKey, 'Content-Type': 'application/json' },
              body: JSON.stringify({ name, password, date: dateKey(selectedDate) }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || 'Не получилось удалить отметку.');
            status.textContent = `Отметка ${name} удалена.`;
            await loadCompletions();
          } catch (error) {
            status.textContent = error.message;
          } finally {
            remove.disabled = false;
          }
        });
        item.append(chip, remove);
        list.append(item);
      });
    }
  }

  function renderDays() {
    monthTitle.textContent = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(shownMonth);
    daysGrid.replaceChildren();
    const offset = (new Date(shownMonth.getFullYear(), shownMonth.getMonth(), 1).getDay() + 6) % 7;
    const count = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + 1, 0).getDate();
    for (let i = 0; i < offset; i += 1) { const blank = document.createElement('span'); blank.className = 'calendar-day-empty'; daysGrid.append(blank); }
    for (let day = 1; day <= count; day += 1) {
      const date = new Date(shownMonth.getFullYear(), shownMonth.getMonth(), day);
      const key = dateKey(date);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'calendar-day';
      button.textContent = String(day);
      button.setAttribute('aria-label', `${day} ${new Intl.DateTimeFormat('ru-RU', { month: 'long' }).format(date)}${completions.some((item) => item.challenge_date === key) ? ', есть отметки клуба' : ''}`);
      if (key === dateKey(today)) button.classList.add('is-today');
      if (key === dateKey(selectedDate)) button.classList.add('is-selected');
      if (completions.some((item) => item.challenge_date === key)) button.classList.add('has-completions');
      button.addEventListener('click', () => { selectedDate = date; showSelectedDate(); });
      daysGrid.append(button);
    }
  }

  async function loadCompletions() {
    if (!endpoint) { completionNote.textContent = 'Нужно закончить подключение календаря клуба.'; return; }
    try {
      const response = await fetch(`${endpoint}?month=${monthKey()}`, { headers: { apikey: config.publishableKey } });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Не удалось загрузить отметки.');
      completions = result.completions || [];
      completionNote.textContent = completions.length ? 'Отметки клуба за этот месяц.' : 'Пока нет отметок за этот месяц — будь первой!';
      renderDays();
      renderCompletions();
    } catch {
      completionNote.textContent = 'Общие отметки пока не подключены.';
    }
  }

  root.querySelector('.calendar-month-prev').addEventListener('click', () => { shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() - 1, 1); completions = []; renderDays(); loadCompletions(); });
  root.querySelector('.calendar-month-next').addEventListener('click', () => { shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + 1, 1); completions = []; renderDays(); loadCompletions(); });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!endpoint) { status.textContent = 'Календарь ещё настраивается — попробуй чуть позже.'; return; }
    const data = new FormData(form);
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    status.textContent = 'Сохраняю отметку…';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { apikey: config.publishableKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: data.get('name'), password: data.get('password'), date: dateKey(selectedDate) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Не получилось сохранить отметку.');
      form.elements.password.value = '';
      status.textContent = `Отметка сохранена, ${result.name}!`;
      await loadCompletions();
    } catch (error) { status.textContent = error.message; }
    finally { button.disabled = false; }
  });

  showSelectedDate();
  loadCompletions();
})();
