const API_URL = "https://api.spaceflightnewsapi.net/v4/articles/?limit=24";

const articlesContainer = document.getElementById("articles");
const statusMessage = document.getElementById("statusMessage");
const articleCount = document.getElementById("articleCount");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

let articles = [];

const fallbackArticles = [
  {
    id: 1,
    title: "NASA announces new lunar mission timeline",
    summary: "A sample fallback article used if the live API is unavailable.",
    published_at: "2025-06-10T10:00:00Z",
    image_url: "",
    url: "#"
  },
  {
    id: 2,
    title: "Commercial space company completes successful launch",
    summary: "A second sample article for local testing.",
    published_at: "2025-04-15T10:00:00Z",
    image_url: "",
    url: "#"
  },
  {
    id: 3,
    title: "Astronomers discover possible exoplanet atmosphere",
    summary: "A third sample article used to prove sorting works.",
    published_at: "2025-05-20T10:00:00Z",
    image_url: "",
    url: "#"
  }
];

async function fetchArticles() {
  try {
    statusMessage.textContent = "Loading articles...";

    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Unable to load articles from the API.");
    }

    const data = await response.json();

    articles = data.results.map(article => ({
      id: article.id,
      title: article.title,
      summary: article.summary,
      published_at: article.published_at,
      image_url: article.image_url,
      url: article.url
    }));

    statusMessage.textContent = "";
    renderArticles();
  } catch (error) {
    console.error(error);
    articles = fallbackArticles;
    statusMessage.textContent = "Live API unavailable. Showing fallback demo data.";
    statusMessage.classList.add("error");
    renderArticles();
  }
}

function getFilteredAndSortedArticles() {
  const searchTerm = searchInput.value.toLowerCase().trim();
  const sortValue = sortSelect.value;

  let filteredArticles = articles.filter(article =>
    article.title.toLowerCase().includes(searchTerm)
  );

  filteredArticles.sort((a, b) => {
    if (sortValue === "az") {
      return a.title.localeCompare(b.title);
    }

    if (sortValue === "za") {
      return b.title.localeCompare(a.title);
    }

    if (sortValue === "newest") {
      return new Date(b.published_at) - new Date(a.published_at);
    }

    if (sortValue === "oldest") {
      return new Date(a.published_at) - new Date(b.published_at);
    }

    return 0;
  });

  return filteredArticles;
}

function renderArticles() {
  const visibleArticles = getFilteredAndSortedArticles();

  articleCount.textContent = `${visibleArticles.length} article${visibleArticles.length === 1 ? "" : "s"} found`;

  if (visibleArticles.length === 0) {
    articlesContainer.innerHTML = `
      <p class="status">No articles found. Try a different search.</p>
    `;
    return;
  }

  articlesContainer.innerHTML = visibleArticles
    .map(article => {
      const date = new Date(article.published_at).toLocaleDateString();

      return `
        <article class="article-card">
          ${
            article.image_url
              ? `<img src="${article.image_url}" alt="${escapeHTML(article.title)}" />`
              : `<img src="https://placehold.co/600x400/020617/38bdf8?text=TechBrief" alt="TechBrief placeholder" />`
          }

          <div class="article-body">
            <span class="article-date">${date}</span>
            <h2>${escapeHTML(article.title)}</h2>
            <p>${escapeHTML(article.summary || "No summary available.")}</p>
            <a href="${article.url}" target="_blank" rel="noopener noreferrer">Read More</a>
          </div>
        </article>
      `;
    })
    .join("");
}

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

searchInput.addEventListener("input", renderArticles);
sortSelect.addEventListener("change", renderArticles);

fetchArticles();
