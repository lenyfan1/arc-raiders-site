/*
 * Javascript logic for the enhanced Arc Raiders toolkit.
 * Provides map interactivity, dynamic market charting, inventory filtering,
 * quest search, news updates and simulated stats integration.
 */

// ----------------------------
// Inventory & recycling data
// ----------------------------
const items = [
  { name: 'Angled Grip II', sellPrice: 5000, tradePrice: 5500, recycle: 'Pièces métal ×5', recommendation: 'Conserver' },
  { name: 'Blue Light Stick', sellPrice: 5000, tradePrice: 4800, recycle: 'Plastique ×3', recommendation: 'Vendre' },
  { name: 'Magnetic Accelerator', sellPrice: 5500, tradePrice: 6000, recycle: 'Alliage ARC ×2', recommendation: 'Conserver' },
  { name: 'Wolfpack Blueprint', sellPrice: 5000, tradePrice: 7000, recycle: 'Alliage ARC ×5', recommendation: 'Conserver' },
  { name: 'Lance\'s Mixtape', sellPrice: 10000, tradePrice: 12000, recycle: 'Électronique ×3', recommendation: 'Vendre' },
  { name: 'Silencer III', sellPrice: 7000, tradePrice: 7500, recycle: 'Pièces métal ×4', recommendation: 'Recycler' },
  { name: 'Familiar Duck', sellPrice: 7000, tradePrice: 6800, recycle: 'Caoutchouc ×2', recommendation: 'Vendre' },
  { name: 'Heavy Shield', sellPrice: 5500, tradePrice: 6000, recycle: 'Alliage ARC ×3', recommendation: 'Conserver' }
];

// ----------------------------
// Quest data
// ----------------------------
const quests = [
  { name: 'Off the Radar', description: 'Réparer des antennes et déposer des caisses ARC.' },
  { name: 'Down to Earth', description: 'Localiser et achever des dépôts de terrain.' },
  { name: 'Hidden Bunker', description: 'Explorer le bunker caché et éliminer les husks.' },
  { name: 'Flickering Flames', description: 'Collecter des Candleberries lors d’un Cold Snap.' },
  { name: 'Mushroom Hunt', description: 'Collecter des champignons rares dans les marais.' }
];

// ----------------------------
// Map points for demonstration
// (In a real application these would be loaded from the server)
// Coordinates correspond roughly to the Anglet area in France
const mapPoints = [
  { lat: 43.4885, lng: -1.5144, name: 'Cache ARC', description: 'Une cache de ressources rares dans les ruines.' },
  { lat: 43.4840, lng: -1.5158, name: 'Plan d’arme', description: 'Emplacement d’un schéma d’arme spécial.' },
  { lat: 43.4892, lng: -1.5200, name: 'Point d’extraction', description: 'Point de sortie sécurisé pour quitter la zone.' },
  { lat: 43.4862, lng: -1.5105, name: 'Camp husks', description: 'Camp de husks détecté. Danger !' }
];

let map;             // Leaflet map instance
let selectedMarkers = []; // Selected markers for route planning
let pathLine;        // Polyline representing the itinerary

// Initialize map and markers
function initMap() {
  // Create map centred on the average of our points
  const avgLat = mapPoints.reduce((sum, p) => sum + p.lat, 0) / mapPoints.length;
  const avgLng = mapPoints.reduce((sum, p) => sum + p.lng, 0) / mapPoints.length;

  map = L.map('map').setView([avgLat, avgLng], 14);

  // Set tile layer using OpenStreetMap
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap'
  }).addTo(map);

  // Create markers
  mapPoints.forEach(point => {
    const marker = L.marker([point.lat, point.lng]).addTo(map);
    marker.bindPopup(`<strong>${point.name}</strong><br>${point.description}`);
    marker.on('click', () => onMarkerSelect(marker));
  });
}

// Handle marker selection for itinerary planning
function onMarkerSelect(marker) {
  if (selectedMarkers.length < 2) {
    selectedMarkers.push(marker);
    marker.openPopup();
    if (selectedMarkers.length === 2) {
      drawItinerary();
    }
  } else {
    // Start a new selection cycle
    resetPath();
    selectedMarkers.push(marker);
    marker.openPopup();
  }
}

function drawItinerary() {
  if (selectedMarkers.length !== 2) return;
  const latlngs = selectedMarkers.map(m => m.getLatLng());
  // Remove previous path if exists
  if (pathLine) {
    map.removeLayer(pathLine);
  }
  pathLine = L.polyline(latlngs, { color: '#f28c28', weight: 4, opacity: 0.8 }).addTo(map);
  // Zoom map to show the path
  map.fitBounds(pathLine.getBounds(), { padding: [50, 50] });
}

// Reset route and selections
function resetPath() {
  selectedMarkers = [];
  if (pathLine) {
    map.removeLayer(pathLine);
    pathLine = null;
  }
}

// ----------------------------
// Inventory functions
// ----------------------------
function populateItemsTable() {
  const tbody = document.querySelector('#itemsTable tbody');
  tbody.innerHTML = '';
  items.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${item.name}</td><td>${item.sellPrice}</td><td>${item.tradePrice}</td><td>${item.recycle}</td><td>${item.recommendation}</td>`;
    tbody.appendChild(tr);
  });
}

function filterItems() {
  const search = document.getElementById('itemSearch').value.toLowerCase();
  const tbody = document.querySelector('#itemsTable tbody');
  tbody.innerHTML = '';
  items.filter(item => item.name.toLowerCase().includes(search)).forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${item.name}</td><td>${item.sellPrice}</td><td>${item.tradePrice}</td><td>${item.recycle}</td><td>${item.recommendation}</td>`;
    tbody.appendChild(tr);
  });
}

// ----------------------------
// Quest functions
// ----------------------------
function populateQuests() {
  const list = document.getElementById('questList');
  list.innerHTML = '';
  quests.forEach(q => {
    const li = document.createElement('li');
    li.textContent = `${q.name} — ${q.description}`;
    list.appendChild(li);
  });
}

function filterQuests() {
  const search = document.getElementById('questSearch').value.toLowerCase();
  const list = document.getElementById('questList');
  list.innerHTML = '';
  quests.filter(q => q.name.toLowerCase().includes(search)).forEach(q => {
    const li = document.createElement('li');
    li.textContent = `${q.name} — ${q.description}`;
    list.appendChild(li);
  });
}

// ----------------------------
// Market chart
// ----------------------------
let marketChart;
function initMarketChart() {
  const ctx = document.getElementById('marketChart').getContext('2d');
  const labels = items.map(item => item.name);
  const sellPrices = items.map(item => item.sellPrice);
  const tradePrices = items.map(item => item.tradePrice);
  marketChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Prix PNJ',
          data: sellPrices,
          backgroundColor: 'rgba(242, 140, 40, 0.7)',
          borderColor: 'rgba(242, 140, 40, 1)',
          borderWidth: 1
        },
        {
          label: 'Prix Marché',
          data: tradePrices,
          backgroundColor: 'rgba(95, 205, 228, 0.7)',
          borderColor: 'rgba(95, 205, 228, 1)',
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      scales: {
        x: {
          grid: {
            color: '#1b2541'
          },
          ticks: {
            color: '#e0e6ed',
            font: { size: 12 }
          }
        },
        y: {
          beginAtZero: true,
          grid: {
            color: '#1b2541'
          },
          ticks: {
            color: '#e0e6ed'
          }
        }
      },
      plugins: {
        legend: {
          labels: { color: '#e0e6ed' }
        }
      }
    }
  });

  // Simulate small market fluctuations every 15 seconds
  setInterval(() => {
    marketChart.data.datasets.forEach((dataset, idx) => {
      dataset.data = dataset.data.map(value => {
        const fluctuation = (Math.random() - 0.5) * 200; // ±100
        let newValue = value + fluctuation;
        if (newValue < 0) newValue = 0;
        return Math.round(newValue);
      });
    });
    marketChart.update();
  }, 15000);
}

// ----------------------------
// News / Real‑time updates
// ----------------------------
async function loadNews() {
  const list = document.getElementById('newsList');
  list.innerHTML = '<li>Chargement des actualités…</li>';
  try {
    // Fetch dummy posts as placeholder for game news
    const response = await fetch('https://jsonplaceholder.typicode.com/posts?_limit=5&_t=' + Date.now());
    if (!response.ok) throw new Error('Erreur réseau');
    const posts = await response.json();
    list.innerHTML = '';
    posts.forEach(post => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${post.title.substring(0, 40)}…</strong><br>${post.body.substring(0, 80)}…`;
      list.appendChild(li);
    });
  } catch (err) {
    list.innerHTML = `<li>Impossible de charger les actualités pour le moment.</li>`;
  }
}

function startNewsRefresh() {
  loadNews();
  setInterval(loadNews, 30000); // refresh every 30s
}

// ----------------------------
// Stats Embark
// ----------------------------
const sampleStats = {
  'raider01': { level: 12, raids: 34, successRate: 0.65 },
  'exampleuser': { level: 20, raids: 50, successRate: 0.72 },
  'test': { level: 5, raids: 7, successRate: 0.45 }
};

function loadStats() {
  const username = document.getElementById('username').value.trim().toLowerCase();
  const resultContainer = document.getElementById('statsResult');
  resultContainer.innerHTML = '';
  if (!username) {
    resultContainer.textContent = 'Veuillez entrer un nom d’utilisateur.';
    return;
  }
  const stats = sampleStats[username];
  if (stats) {
    const success = Math.round(stats.successRate * 100);
    resultContainer.innerHTML = `<p>Niveau : ${stats.level}</p><p>Raids complétés : ${stats.raids}</p><p>Taux de réussite : ${success}%</p>`;
  } else {
    resultContainer.textContent = "Aucune statistique trouvée pour cet utilisateur (prototype).";
  }
}

// ----------------------------
// Initialization on DOM ready
// ----------------------------
document.addEventListener('DOMContentLoaded', () => {
  initMap();
  populateItemsTable();
  populateQuests();
  initMarketChart();
  startNewsRefresh();
  document.getElementById('resetPath').addEventListener('click', resetPath);
  document.getElementById('loadStatsBtn').addEventListener('click', loadStats);
});