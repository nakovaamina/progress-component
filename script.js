/**
 * Reusable Progress component.
 * API: setValue(number), setAnimated(boolean), setHidden(boolean),
 * getState(), subscribe(callback), destroy().
 */
class ProgressIndicator {
  constructor(root, options = {}) {
    if (!(root instanceof HTMLElement)) throw new TypeError("Передайте корневой HTML-элемент.");
    this.root = root;
    this.arc = root.querySelector("#progress-arc");
    this.number = root.querySelector("#progress-number");
    this.description = root.querySelector("#progress-description");
    if (!this.arc || !this.number || !this.description) {
      throw new Error("В разметке Progress отсутствуют обязательные SVG-элементы.");
    }
    this.circumference = 2 * Math.PI * 91;
    this.listeners = new Set();
    this.state = {
      value: this.normalize(options.value ?? 60),
      animated: Boolean(options.animated),
      hidden: Boolean(options.hidden)
    };
    this.arc.style.strokeDasharray = String(this.circumference);
    this.render();
  }

  normalize(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) throw new TypeError("Value должно быть числом от 0 до 100.");
    return Math.min(100, Math.max(0, Math.round(number)));
  }

  setValue(value) { this.state.value = this.normalize(value); this.render(); this.emit(); return this; }
  setAnimated(value) { this.state.animated = Boolean(value); this.render(); this.emit(); return this; }
  setHidden(value) { this.state.hidden = Boolean(value); this.render(); this.emit(); return this; }
  getState() { return { ...this.state }; }

  subscribe(callback) {
    if (typeof callback !== "function") throw new TypeError("Подписчик должен быть функцией.");
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  render() {
    const { value, animated, hidden } = this.state;
    this.arc.style.strokeDashoffset = String(this.circumference * (1 - value / 100));
    this.number.textContent = String(value);
    this.description.textContent = `Выполнено ${value} процентов`;
    this.root.classList.toggle("is-animated", animated);
    this.root.hidden = hidden;
    this.root.setAttribute("aria-hidden", String(hidden));
  }

  emit() {
    const snapshot = this.getState();
    this.listeners.forEach((callback) => callback(snapshot));
  }

  destroy() {
    this.listeners.clear();
    this.root.classList.remove("is-animated");
    this.root.hidden = false;
  }
}

window.ProgressIndicator = ProgressIndicator;

document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector) => document.querySelector(selector);
  const root = $("#progress-widget");
  const input = $("#value-input");
  const slider = $("#value-slider");
  const output = $("#value-output");
  const error = $("#value-error");
  const animate = $("#animate-toggle");
  const hide = $("#hide-toggle");
  const progress = new ProgressIndicator(root, { value: 60 });

  function showError(message) {
    error.textContent = message;
    error.hidden = false;
    input.setAttribute("aria-invalid", "true");
  }
  function clearError() {
    error.textContent = "";
    error.hidden = true;
    input.removeAttribute("aria-invalid");
  }

  function updateValue(raw) {
    const value = Number(raw);
    if (raw === "" || !Number.isInteger(value) || value < 0 || value > 100) {
      showError("Введите целое число от 0 до 100.");
      return;
    }
    clearError();
    progress.setValue(value);
    input.value = String(value);
    slider.value = String(value);
    sync();
  }

  function sync() {
    const state = progress.getState();
    output.value = `${state.value}%`;
    output.textContent = `${state.value}%`;
    slider.style.background = `linear-gradient(to right, var(--blue) ${state.value}%, #e8edf5 ${state.value}%)`;
    animate.checked = state.animated;
    hide.checked = state.hidden;

    const name = state.hidden ? "Hidden" : state.animated ? "Animated" : "Normal";
    $("#state-name").textContent = name;
    $("#state-description").textContent = {
      Normal: "Компонент отображает заданное значение.",
      Animated: "Индикатор вращается по часовой стрелке.",
      Hidden: "Индикатор скрыт со страницы."
    }[name];
    const indicator = $("#state-indicator");
    indicator.className = "state-indicator";
    if (state.animated && !state.hidden) indicator.classList.add("animated");
    if (state.hidden) indicator.classList.add("hidden");
    $("#preview-caption").textContent = state.hidden
      ? "Индикатор скрыт"
      : state.animated ? "Выполняется анимация" : "Текущее значение прогресса";
  }

  input.addEventListener("input", () => updateValue(input.value));
  slider.addEventListener("input", () => updateValue(slider.value));
  animate.addEventListener("change", () => { progress.setAnimated(animate.checked); sync(); });
  hide.addEventListener("change", () => { progress.setHidden(hide.checked); sync(); });
  $("#reset-button").addEventListener("click", () => {
    clearError();
    input.value = "60";
    slider.value = "60";
    progress.setValue(60).setAnimated(false).setHidden(false);
    sync();
  });

  progress.subscribe((state) => {
    document.dispatchEvent(new CustomEvent("progress:change", { detail: state }));
  });
  sync();
});
