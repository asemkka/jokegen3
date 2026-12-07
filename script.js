let currentJoke = "";
let currentCategory = "funny";
let language = "en";

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

const jokeText = document.getElementById("jokeText");
const heartBtn = document.getElementById("heartBtn");

const jokes = {
    school: [
        "Why did the student eat his homework? Because the teacher said it was a piece of cake!",
        "Why was the math book sad? Because it had too many problems!"
    ],
    minecraft: [
        "Why did the Minecraft player bring a ladder? Because they wanted to reach new heights! ⛏️",
        "Why don't Creepers use the internet? Because they are afraid of the web!",
        "What is a Minecraft player's favorite music? Block and roll!"
    ],
    funny: [
        "Why did the computer go to the doctor? Because it had a virus!",
        "Why don't eggs tell jokes? They might crack up!"
    ],
    programming: [
        "Why do programmers prefer dark mode? Because light attracts bugs!",
        "Why did the programmer quit? Because he didn't get arrays!"
    ]
};

const translations = {
    "Why did the student eat his homework? Because the teacher said it was a piece of cake!":
        "Почему ученик съел домашнее задание? Потому что учитель сказал, что это проще простого!",
    "Why was the math book sad? Because it had too many problems!":
        "Почему учебник математики грустил? Потому что у него было слишком много задач!",
    "Why did the Minecraft player bring a ladder? Because they wanted to reach new heights! ⛏️":
        "Зачем игрок Minecraft принёс лестницу? Чтобы забраться на новые высоты! ⛏️",
    "Why don't Creepers use the internet? Because they are afraid of the web!":
        "Почему криперы не пользуются интернетом? Они боятся паутины!",
    "What is a Minecraft player's favorite music? Block and roll!":
        "Какая любимая музыка у игрока Minecraft? Блок-н-ролл!",
    "Why did the computer go to the doctor? Because it had a virus!":
        "Почему компьютер пошёл к врачу? Потому что у него был вирус!",
    "Why don't eggs tell jokes? They might crack up!":
        "Почему яйца не рассказывают шутки? Они могут лопнуть от смеха!",
    "Why do programmers prefer dark mode? Because light attracts bugs!":
        "Почему программисты предпочитают тёмную тему? Потому что свет привлекает баги!",
    "Why did the programmer quit? Because he didn't get arrays!":
        "Почему программист уволился? Потому что не получил массивы!"
};

function displayJoke(joke) {
    currentJoke = joke;
    jokeText.innerText = language === "ru"
        ? (translations[joke] || joke)
        : joke;
    updateHeart();
}

async function getJoke() {
    jokeText.innerText = language === "ru" ? "Загрузка..." : "Loading...";
    heartBtn.classList.remove("saved");

    if (currentCategory === "school" || currentCategory === "minecraft" ||
        (language === "ru" && currentCategory !== "random")) {
        let category = currentCategory;
        if (category === "random") {
            const categories = Object.keys(jokes);
            category = categories[Math.floor(Math.random() * categories.length)];
        }
        const list = jokes[category];
        const random = Math.floor(Math.random() * list.length);
        displayJoke(list[random]);
        return;
    }

    if (currentCategory === "random") {
        const categories = ["funny", "programming", "school", "minecraft"];
        const selected = categories[Math.floor(Math.random() * categories.length)];

        if (selected === "school" || selected === "minecraft") {
            const list = jokes[selected];
            displayJoke(list[Math.floor(Math.random() * list.length)]);
            return;
        }

        currentCategory = selected;
    }

    let apiCategory = "Any";
    if (currentCategory === "programming") apiCategory = "Programming";
    if (currentCategory === "funny") apiCategory = "Misc,Pun";

    try {
        const response = await fetch(
            `https://v2.jokeapi.dev/joke/${apiCategory}?safe-mode`
        );

        if (!response.ok) throw new Error("Network error");

        const data = await response.json();
        if (data.error) throw new Error("API error");

        const joke = data.type === "twopart"
            ? data.setup + "\n\n" + data.delivery
            : data.joke;

        displayJoke(joke);
    } catch (error) {
        jokeText.innerText = language === "ru"
            ? "Не удалось загрузить шутку. Попробуй ещё раз."
            : "Oops! Something went wrong. Try again!";
        currentJoke = "";
    }
}

document.querySelectorAll(".category").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".category").forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");
        currentCategory = button.dataset.category;
        getJoke();
    });
});

document.getElementById("generateBtn").addEventListener("click", getJoke);

function saveFavorites() {
    localStorage.setItem("favorites", JSON.stringify(favorites));
}

function updateHeart() {
    const saved = favorites.includes(currentJoke);
    heartBtn.innerText = saved ? "♥" : "♡";
    heartBtn.classList.toggle("saved", saved);
}

heartBtn.addEventListener("click", () => {
    if (!currentJoke) return;

    if (favorites.includes(currentJoke)) {
        favorites = favorites.filter(joke => joke !== currentJoke);
    } else {
        favorites.push(currentJoke);
    }

    saveFavorites();
    updateHeart();
    showFavorites();
});

function showFavorites() {
    const list = document.getElementById("favoritesList");
    list.innerHTML = "";

    if (favorites.length === 0) {
        list.innerText = language === "ru" ? "Пока нет избранных шуток." : "No favorite jokes yet.";
        return;
    }

    favorites.forEach(joke => {
        const item = document.createElement("div");
        item.className = "favorite-item";
        item.innerText = language === "ru" ? (translations[joke] || joke) : joke;
        list.appendChild(item);
    });
}

document.getElementById("copyBtn").addEventListener("click", async () => {
    if (!currentJoke) return;

    try {
        await navigator.clipboard.writeText(
            language === "ru" ? (translations[currentJoke] || currentJoke) : currentJoke
        );

        const button = document.getElementById("copyBtn");
        const oldText = button.innerText;
        button.innerText = "Copied! ✓";

        setTimeout(() => button.innerText = oldText, 1500);
    } catch (error) {
        alert("Copy is not available in this browser.");
    }
});

const jokesBtn = document.getElementById("jokesBtn");
const favoritesBtn = document.getElementById("favoritesBtn");
const categoriesSection = document.querySelector(".categories");
const jokeCard = document.querySelector(".joke-card");
const actions = document.querySelector(".actions");
const favoritesSection = document.getElementById("favoritesSection");

jokesBtn.addEventListener("click", () => {
    categoriesSection.style.display = "flex";
    jokeCard.style.display = "flex";
    actions.style.display = "flex";
    favoritesSection.style.display = "none";

    jokesBtn.classList.add("active");
    favoritesBtn.classList.remove("active");
});

favoritesBtn.addEventListener("click", () => {
    categoriesSection.style.display = "none";
    jokeCard.style.display = "none";
    actions.style.display = "none";
    favoritesSection.style.display = "block";

    favoritesBtn.classList.add("active");
    jokesBtn.classList.remove("active");
    showFavorites();
});

document.getElementById("enBtn").addEventListener("click", () => {
    language = "en";
    document.getElementById("enBtn").classList.add("active");
    document.getElementById("ruBtn").classList.remove("active");
    if (currentJoke) displayJoke(currentJoke);
    showFavorites();
});

document.getElementById("ruBtn").addEventListener("click", () => {
    language = "ru";
    document.getElementById("ruBtn").classList.add("active");
    document.getElementById("enBtn").classList.remove("active");
    if (currentJoke) displayJoke(currentJoke);
    showFavorites();
});

showFavorites();
getJoke();
