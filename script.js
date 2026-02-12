/* Data for inventory & recycling */
const items = [
  { name: 'Angled Grip II', sellPrice: 5000, tradePrice: 5500, recycle: 'Metal Parts x5', recommendation: 'Conserver' },
  { name: 'Blue Light Stick', sellPrice: 5000, tradePrice: 4800, recycle: 'Plastic Parts x3', recommendation: 'Vendre' },
  { name: 'Magnetic Accelerator', sellPrice: 5500, tradePrice: 6000, recycle: 'ARC Alloy x2', recommendation: 'Conserver' },
  { name: 'Wolfpack Blueprint', sellPrice: 5000, tradePrice: 7000, recycle: 'ARC Alloy x5', recommendation: 'Conserver' },
  { name: 'Lance\'s Mixtape', sellPrice: 10000, tradePrice: 12000, recycle: 'Electronics x3', recommendation: 'Vendre' },
  { name: 'Silencer III', sellPrice: 7000, tradePrice: 7500, recycle: 'Metal Parts x4', recommendation: 'Recycler' },
  { name: 'Familiar Duck', sellPrice: 7000, tradePrice: 6800, recycle: 'Rubber Parts x2', recommendation: 'Vendre' },
  { name: 'Heavy Shield', sellPrice: 5500, tradePrice: 6000, recycle: 'ARC Alloy x3', recommendation: 'Conserver' }
];

const quests = [
  { name: 'Off the Radar', description: 'Réparer des antennes et déposer des caisses ARC.' },
  { name: 'Down to Earth', description: 'Localiser et achever des dépôts de terrain.' },
  { name: 'Hidden Bunker', description: 'Explorer le bunker caché et éliminer les husks.' },
  { name: 'Flickering Flames', description: 'Collecter des Candleberries lors d\'un Cold Snap.' },
  { name: 'Mushroom Hunt', description: 'Collecter des champignons rares dans les marais.' }
];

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
  items
    .filter(item => item.name.toLowerCase().includes(search))
    .forEach(item => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${item.name}</td><td>${item.sellPrice}</td><td>${item.tradePrice}</td><td>${item.recycle}</td><td>${item.recommendation}</td>`;
      tbody.appendChild(tr);
    });
}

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
  quests
    .filter(q => q.name.toLowerCase().includes(search))
    .forEach(q => {
      const li = document.createElement('li');
      li.textContent = `${q.name} — ${q.description}`;
      list.appendChild(li);
    });
}

function drawMarketChart() {
  const canvas = document.getElementById('marketChart');
  const ctx = canvas.getContext('2d');
  const barWidth = 40;
  const gap = 20;
  const baseY = 350;

  // Sample data: use first 5 items
  const sample = items.slice(0, 5);
  const maxPrice = Math.max(...sample.map(item => item.tradePrice));

  sample.forEach((item, index) => {
    const height = (item.tradePrice / maxPrice) * 300;
    const x = gap + index * (barWidth + gap);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(x, baseY - height, barWidth, height);
    ctx.fillStyle = '#333';
    ctx.fillText(item.name, x - 10, baseY + 15, barWidth + gap);
    ctx.fillText(item.tradePrice, x, baseY - height - 5);
  });

  // axes
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  ctx.lineTo(canvas.width, baseY);
  ctx.strokeStyle = '#333';
  ctx.stroke();
}

function subscribeNotifications() {
  alert("Notifications activées ! Cette fonctionnalité est en cours de développement.");
}

// Example stats data (simulation)
const sampleStats = {
  "raider01": { level: 12, raids: 34, successRate: 0.65 },
  "exampleUser": { level: 20, raids: 50, successRate: 0.72 }
};

function loadStats() {
  const username = document.getElementById('username').value.trim();
  const resultContainer = document.getElementById('statsResult');
  resultContainer.innerHTML = '';
  if (!username) {
    resultContainer.textContent = 'Veuillez entrer un nom d\'utilisateur.';
    return;
  }
  // In a real implementation, you would fetch data from Embark's API after authentication.
  // This is a placeholder simulation using local sample data.
  const stats = sampleStats[username.toLowerCase()];
  if (stats) {
    const level = stats.level;
    const raids = stats.raids;
    const success = Math.round(stats.successRate * 100);
    resultContainer.innerHTML = `<p>Niveau : ${level}</p><p>Raids complétés : ${raids}</p><p>Taux de réussite : ${success}%</p>`;
  } else {
    resultContainer.textContent = "Aucune statistique trouvée pour cet utilisateur (prototype).";
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  populateItemsTable();
  populateQuests();
  drawMarketChart();
});
