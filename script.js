// The Spotify credentials live in the Cloudflare Worker, never in this file
const WORKER_URL = "https://damp-cloud-4921.ayandamhlauli0.workers.dev/";

// The Document Object Model elements
const genreSelect = document.getElementById("genre");
const yearSelect = document.getElementById("year");
const searchInput = document.getElementById("search");
const searchButton = document.getElementById("searchButton");
const resultsTable = document.getElementById("resultsTable");

// Fetch data from Spotify through the Worker
async function fetchSpotifyData(query, genre = "", year = new Date().getFullYear()) {
  let q = query;
  if (genre) q += ` genre:${genre}`;
  if (year) q += ` year:${year}`;

  try {
    const response = await fetch(`${WORKER_URL}?q=${encodeURIComponent(q.trim())}`);
    if (!response.ok) throw new Error(`Search failed with status ${response.status}`);

    const data = await response.json();
    return data.tracks.items;
  } catch (error) {
    console.error("Error fetching Spotify data:", error);
    return null; // null means the search failed, [] means nothing matched
  }
}

// Format the results as a table
function renderResults(tracks) {
  resultsTable.innerHTML = "";

  if (!tracks || tracks.length === 0) {
    const message = tracks ? "No results found" : "Search is unavailable. Please try again.";
    resultsTable.innerHTML = `<tr><td colspan='4'>${message}</td></tr>`;
    return;
  }

  tracks.forEach((track) => {
    const row = document.createElement("tr");

    const titleCell = document.createElement("td");
    const titleLink = document.createElement("a");
    titleLink.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(track.name + " " + track.artists[0].name)}`;
    titleLink.target = "_blank";
    titleLink.textContent = track.name;
    titleCell.appendChild(titleLink);

    const artistCell = document.createElement("td");
    artistCell.textContent = track.artists.map((artist) => artist.name).join(", ");

    const albumCell = document.createElement("td");
    albumCell.textContent = track.album.name;

    const yearCell = document.createElement("td");
    yearCell.textContent = new Date(track.album.release_date).getFullYear();

    row.append(titleCell, artistCell, albumCell, yearCell);
    resultsTable.appendChild(row);
  });
}

// Genre change
genreSelect.addEventListener("change", async () => {
  const genre = genreSelect.value;
  const year = yearSelect.value || new Date().getFullYear();
  renderResults(await fetchSpotifyData("", genre, year));
});

// Search button click
searchButton.addEventListener("click", async () => {
  const query = searchInput.value.trim();
  const genre = genreSelect.value;
  const year = yearSelect.value || new Date().getFullYear();
  const searchType = document.querySelector('input[name="searchType"]:checked').value;

  let searchQuery = query;
  if (query && (searchType === "artist" || searchType === "album")) {
    searchQuery = `${searchType}:${query}`;
  }

  renderResults(await fetchSpotifyData(searchQuery, genre, year));
});

// Default fetch (tracks from the current year on load)
document.addEventListener("DOMContentLoaded", async () => {
  renderResults(await fetchSpotifyData("", "", new Date().getFullYear()));
});
