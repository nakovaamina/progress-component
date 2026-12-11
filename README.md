# Progress — тестовое задание

Адаптивный прототип кругового индикатора прогресса на чистых HTML, CSS и JavaScript.

## Реализовано
- Normal: значение дуги от 0 до 100%, старт с 12 часов, заполнение по часовой стрелке.
- Animated: независимое вращение индикатора по часовой стрелке.
- Hidden: скрытие блока со страницы.
- Числовой ввод и ползунок синхронизированы.
- Компоновка адаптируется под портретную и альбомную ориентацию.
- Без сторонних библиотек и фреймворков.
- Поддержка клавиатуры и `prefers-reduced-motion`.

## Запуск
Откройте `index.html` в браузере. Сборка и установка зависимостей не требуются.

## API
Компонент доступен как `window.ProgressIndicator`.

```js
const progress = new ProgressIndicator(
  document.querySelector("#progress-widget"),
  { value: 60 }
);

progress.setValue(75);
progress.setAnimated(true);
progress.setHidden(false);

console.log(progress.getState());
// { value: 75, animated: true, hidden: false }

const unsubscribe = progress.subscribe((state) => {
  console.log("Состояние изменилось:", state);
});

unsubscribe();
progress.destroy();
```

## GitHub Pages
1. Создайте публичный репозиторий GitHub.
2. Загрузите `index.html`, `style.css`, `script.js`, `README.md` в корень.
3. Откройте Settings → Pages.
4. Выберите Deploy from a branch, ветку `main`, папку `/ (root)`.
5. Нажмите Save и дождитесь публикации.

## Файлы
- `index.html` — структура.
- `style.css` — оформление и адаптивность.
- `script.js` — компонент Progress и логика управления.
