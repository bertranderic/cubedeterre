// --- Sélection des éléments du DOM ---
const clockElement = document.getElementById('clock');
const greetingElement = document.getElementById('greeting');
const quoteElement = document.getElementById('quote');
const newsListElement = document.getElementById('news-list');
const newsStatusElement = document.getElementById('news-status');
const weatherElement = document.getElementById('weather');
const kindleContainer = document.getElementById('kindle-books');
const kindleEmptyMessage = document.getElementById('kindle-empty');
const categoriesContainer = document.querySelector('.kindle-categories');

// --- Liste de citations ---
const quotes = [
    "« La simplicité est la sophistication suprême. » – Léonard de Vinci",
    "« Le code, c'est comme l'humour. Quand il faut l'expliquer, c'est qu'il est mauvais. »",
    "« Chaque ligne de code est une opportunité d'apprendre. »",
    "« Les détails font la perfection, et la perfection n'est pas un détail. »",
    "« Rendre les choses simples est l'une des tâches les plus complexes. »"
];

// --- Livres Kindle (à personnaliser) ---
const kindleBooks = [
    { title: "Sapiens", author: "Yuval Noah Harari", category: "Histoire", emoji: "📖" },
    { title: "Le Pouvoir du Moment Présent", author: "Eckhart Tolle", category: "Développement Personnel", emoji: "✨" },
    { title: "Daemon", author: "Daniel Suarez", category: "Science-fiction", emoji: "🤖" },
    { title: "Educated", author: "Tara Westover", category: "Biographie", emoji: "📚" },
    { title: "Le Hobbit", author: "J.R.R. Tolkien", category: "Fantasy", emoji: "⚔️" },
    { title: "Système 1 / Système 2", author: "Daniel Kahneman", category: "Psychologie", emoji: "🧠" },
    { title: "Neuromancer", author: "William Gibson", category: "Science-fiction", emoji: "🌐" },
    { title: "L'Alchimiste", author: "Paulo Coelho", category: "Développement Personnel", emoji: "🌟" },
    { title: "Fondation", author: "Isaac Asimov", category: "Science-fiction", emoji: "🚀" },
    { title: "Les Frères Karamazov", author: "Fiodor Dostoïevski", category: "Classique", emoji: "📖" }
];

let currentFilter = 'all';

const fallbackArticles = [
    {
        title: "Journal de Montreal - Accueil",
        link: "https://www.journaldemontreal.com/",
        pubDate: ""
    },
    {
        title: "Actualites",
        link: "https://www.journaldemontreal.com/actualite",
        pubDate: ""
    },
    {
        title: "Sports",
        link: "https://www.journaldemontreal.com/sports",
        pubDate: ""
    },
    {
        title: "Opinion",
        link: "https://www.journaldemontreal.com/opinions",
        pubDate: ""
    }
];

const ST_JEAN_DE_MATHA = {
    lat: 46.2276,
    lon: -73.5334
};

// --- Fonction de mise à jour du temps et de la salutation ---
function updateDashboard() {
    const now = new Date();
    
    // 1. Formatage de l'heure (HH:MM:SS)
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    clockElement.textContent = `${hours}:${minutes}:${seconds}`;

    // 2. Message de salutation dynamique
    const currentHour = now.getHours();
    if (currentHour >= 5 && currentHour < 12) {
        greetingElement.textContent = "Bon matin !";
    } else if (currentHour >= 12 && currentHour < 18) {
        greetingElement.textContent = "Bon après-midi !";
    } else if (currentHour >= 18 && currentHour < 22) {
        greetingElement.textContent = "Bonsoir !";
    } else {
        greetingElement.textContent = "Bonne nuit !";
    }
}

// --- Fonction pour choisir une citation aléatoire ---
function setRandomQuote() {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    quoteElement.textContent = quotes[randomIndex];
}

function getWeatherLabel(code) {
    const weatherMap = {
        0: 'Ciel degage',
        1: 'Principalement degage',
        2: 'Partiellement nuageux',
        3: 'Nuageux',
        45: 'Brouillard',
        48: 'Brouillard givrant',
        51: 'Bruine legere',
        53: 'Bruine moderee',
        55: 'Bruine dense',
        61: 'Pluie legere',
        63: 'Pluie moderee',
        65: 'Forte pluie',
        66: 'Pluie verglaçante legere',
        67: 'Pluie verglaçante forte',
        71: 'Neige legere',
        73: 'Neige moderee',
        75: 'Forte neige',
        77: 'Grains de neige',
        80: 'Averses legeres',
        81: 'Averses moderees',
        82: 'Averses fortes',
        85: 'Averses de neige legeres',
        86: 'Averses de neige fortes',
        95: 'Orage',
        96: 'Orage avec grele legere',
        99: 'Orage avec grele forte'
    };

    return weatherMap[code] || 'Conditions inconnues';
}

async function fetchWeather() {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${ST_JEAN_DE_MATHA.lat}&longitude=${ST_JEAN_DE_MATHA.lon}&current=temperature_2m,weather_code,wind_speed_10m&timezone=America%2FToronto`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Reponse meteo invalide');
        }

        const data = await response.json();
        const current = data.current;
        if (!current) {
            throw new Error('Donnees meteo manquantes');
        }

        const temperature = Math.round(current.temperature_2m);
        const condition = getWeatherLabel(current.weather_code);
        const vent = Math.round(current.wind_speed_10m);

        weatherElement.textContent = `${temperature} degC - ${condition} - Vent ${vent} km/h`;
    } catch (error) {
        weatherElement.textContent = 'Meteo indisponible pour le moment';
    }
}

function formatNewsDate(dateString) {
    if (!dateString) {
        return "";
    }

    const parsedDate = new Date(dateString);
    if (Number.isNaN(parsedDate.getTime())) {
        return "";
    }

    return new Intl.DateTimeFormat('fr-CA', {
        dateStyle: 'medium',
        timeStyle: 'short'
    }).format(parsedDate);
}

function renderArticles(articles) {
    newsListElement.innerHTML = "";

    articles.forEach((article) => {
        const item = document.createElement('li');
        item.className = 'news-item';

        const link = document.createElement('a');
        link.href = article.link;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = article.title;

        const formattedDate = formatNewsDate(article.pubDate);
        if (formattedDate) {
            const dateElement = document.createElement('span');
            dateElement.className = 'news-date';
            dateElement.textContent = formattedDate;
            link.appendChild(dateElement);
        }

        item.appendChild(link);
        newsListElement.appendChild(item);
    });
}

async function fetchJdmArticles() {
    const feedCandidates = [
        'https://www.journaldemontreal.com/actualite/rss.xml',
        'https://www.journaldemontreal.com/sports/rss.xml',
        'https://www.journaldemontreal.com/argent/rss.xml'
    ];

    async function fetchFeedXml(feedUrl) {
        const endpoints = [
            feedUrl,
            `https://api.allorigins.win/raw?url=${encodeURIComponent(feedUrl)}`,
            `https://r.jina.ai/http://${feedUrl.replace('https://', '')}`
        ];

        for (const endpoint of endpoints) {
            try {
                const response = await fetch(endpoint);
                if (!response.ok) {
                    continue;
                }

                const xmlText = await response.text();
                if (xmlText && xmlText.includes('<rss')) {
                    return xmlText;
                }
            } catch (error) {
                // On tente l'endpoint suivant.
            }
        }

        return null;
    }

    function parseArticlesFromXml(xmlText) {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
        const itemNodes = Array.from(xmlDoc.querySelectorAll('item')).slice(0, 6);

        return itemNodes
            .map((item) => {
                const title = item.querySelector('title')?.textContent?.trim();
                const link = item.querySelector('link')?.textContent?.trim();
                const pubDate = item.querySelector('pubDate')?.textContent?.trim() || '';

                if (!title || !link) {
                    return null;
                }

                return { title, link, pubDate };
            })
            .filter(Boolean);
    }

    for (const feedUrl of feedCandidates) {
        try {
            const xmlText = await fetchFeedXml(feedUrl);
            if (!xmlText) {
                continue;
            }

            const articles = parseArticlesFromXml(xmlText);
            if (articles.length === 0) {
                continue;
            }

            renderArticles(articles);
            newsStatusElement.textContent = 'Derniers articles recents :';
            return;
        } catch (error) {
            // Continue vers l'URL suivante ou le fallback.
        }
    }

    renderArticles(fallbackArticles);
    newsStatusElement.textContent = "Flux en direct indisponible pour le moment. Liens utiles affiches :";
}

// --- Gestion des Livres Kindle ---
function getUniqueCategoriesFromBooks() {
    const categories = new Set(kindleBooks.map(book => book.category));
    return Array.from(categories).sort();
}

function renderCategoryButtons() {
    if (!categoriesContainer) {
        return;
    }

    const categories = getUniqueCategoriesFromBooks();
    
    // Réinitialiser les boutons
    const existingButtons = categoriesContainer.querySelectorAll('.category-filter');
    existingButtons.forEach(btn => {
        if (btn.textContent !== 'Tous') btn.remove();
    });

    // Ajouter les boutons de catégories
    categories.forEach(category => {
        const button = document.createElement('button');
        button.className = 'category-filter';
        button.textContent = category;
        button.dataset.category = category;
        button.addEventListener('click', () => filterBooksByCategory(category));
        categoriesContainer.appendChild(button);
    });

    // Initialiser l'événement du bouton "Tous"
    const allButton = categoriesContainer.querySelector('[data-category="all"]');
    if (allButton) {
        allButton.addEventListener('click', () => filterBooksByCategory('all'));
    }
}

function filterBooksByCategory(category) {
    if (!categoriesContainer) {
        return;
    }

    currentFilter = category;

    // Mettre à jour les boutons actifs
    const buttons = categoriesContainer.querySelectorAll('.category-filter');
    buttons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === category) {
            btn.classList.add('active');
        }
    });

    renderKindleBooks();
}

function renderKindleBooks() {
    if (!kindleContainer || !kindleEmptyMessage) {
        return;
    }

    const filteredBooks = currentFilter === 'all' 
        ? kindleBooks 
        : kindleBooks.filter(book => book.category === currentFilter);

    kindleContainer.innerHTML = '';

    if (filteredBooks.length === 0) {
        kindleEmptyMessage.style.display = 'block';
        return;
    }

    kindleEmptyMessage.style.display = 'none';

    filteredBooks.forEach(book => {
        const bookCard = document.createElement('div');
        bookCard.className = 'book-card';
        bookCard.innerHTML = `
            <div class="book-cover">${book.emoji}</div>
            <h4 class="book-title">${book.title}</h4>
            <p class="book-author">${book.author}</p>
            <span class="book-category">${book.category}</span>
        `;
        kindleContainer.appendChild(bookCard);
    });
}

function initializeKindleBooks() {
    renderCategoryButtons();
    renderKindleBooks();
}

// --- Initialisation ---
// On lance immédiatement pour éviter le délai d'une seconde
updateDashboard(); 
setRandomQuote();
fetchJdmArticles();
fetchWeather();
if (kindleContainer && kindleEmptyMessage && categoriesContainer) {
    loadKindleBooks();
}

// On met à jour l'horloge toutes les 1000ms (1 seconde)
setInterval(updateDashboard, 1000);
setInterval(fetchWeather, 10 * 60 * 1000);