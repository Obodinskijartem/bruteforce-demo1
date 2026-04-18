const passwordInput = document.getElementById("passwordInput");
const hashBtn = document.getElementById("hashBtn");
const hashOutput = document.getElementById("hashOutput");

const targetHashInput = document.getElementById("targetHashInput");
const charsetSelect = document.getElementById("charsetSelect");
const maxLengthInput = document.getElementById("maxLengthInput");
const startBtn = document.getElementById("startBtn");

const statusEl = document.getElementById("status");
const foundPasswordEl = document.getElementById("foundPassword");
const attemptsEl = document.getElementById("attempts");
const elapsedEl = document.getElementById("elapsed");

if (targetHashInput) {
  const savedHash = localStorage.getItem("targetHash");
  if (savedHash) {
    targetHashInput.value = savedHash;
  }
}

if (hashBtn) {
  hashBtn.addEventListener("click", async () => {
    const password = passwordInput.value.trim();

    if (!password) {
      alert("Введи тестовий пароль.");
      return;
    }

    try {
      const response = await fetch("/api/hash", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ password })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Помилка генерації хешу.");
        return;
      }

      hashOutput.textContent = data.hash;
      localStorage.setItem("targetHash", data.hash);
      alert("Хеш збережено. Тепер можна перейти на сторінку brute force.");
    } catch (error) {
      alert("Помилка з'єднання із сервером.");
    }
  });
}

if (startBtn) {
  startBtn.addEventListener("click", async () => {
    const targetHash = targetHashInput.value.trim();
    const charsetType = charsetSelect.value;
    const maxLength = Number(maxLengthInput.value);

    if (!targetHash) {
      alert("Спочатку встав або згенеруй хеш.");
      return;
    }

    statusEl.textContent = "Виконується моделювання brute force...";
    foundPasswordEl.textContent = "—";
    attemptsEl.textContent = "—";
    elapsedEl.textContent = "—";

    try {
      const response = await fetch("/api/bruteforce", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          targetHash,
          charsetType,
          maxLength
        })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Помилка запуску.");
        statusEl.textContent = "Помилка.";
        return;
      }

      if (data.found) {
        statusEl.textContent = "Моделювання завершено успішно.";
        foundPasswordEl.textContent = data.password;
      } else {
        statusEl.textContent = "Пароль не знайдено в межах заданих параметрів.";
        foundPasswordEl.textContent = "Не знайдено";
      }

      attemptsEl.textContent = data.attempts;
      elapsedEl.textContent = `${data.elapsedMs} мс`;
    } catch (error) {
      alert("Помилка з'єднання із сервером.");
      statusEl.textContent = "Помилка з'єднання.";
    }
  });
}