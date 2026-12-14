const units = Array.from(
    {length:8},
    (_,i)=>`Generator ${i+1}`
  );
  
  let records = JSON.parse(
    localStorage.getItem('generatorRecords') || '[]'
  );
  
  let selected = 'Generator 1';
  
  const $ = id => document.getElementById(id);
  
  // Initial setup
  function init() {
    $('today').textContent = new Date().toLocaleDateString();
  
    $('inspectionDate').value =
      new Date().toISOString().slice(0,10);
  
    $('generator').innerHTML = units.map(name =>
      `<option value="${name}">${name}</option>`
    ).join('');
  
    render();
  }
  
  // Latest record for selected generator
  function latest(name) {
    return records.find(r => r.generator === name);
  }
  
  // Check for problems
  function hasAlert(r) {
    return ['Low','Dirty','Needs replacement','Weak',
      'Needs attention','Leak observed'].includes(r.oil) ||
      ['Low','Needs attention','Leak observed'].includes(r.water) ||
      ['Needs attention','Weak'].includes(r.battery) ||
      Number(r.diesel) <= 10;
  }
  
  // Select generator
  function selectGenerator(name) {
    selected = name;
    $('generator').value = name;
    render();
  }
  
  // Main dashboard
  function render() {
  
    const r = latest(selected);
  
    $('generatorPhoto').src =
      `images/generator${units.indexOf(selected)+1}.jpg`;
  
    $('generatorPhoto').onerror = function() {
      this.style.opacity = '0.25';
    };
  
    $('photoUnit').textContent = selected;
    $('photoName').textContent = selected;
  
    if (r) {
      const alert = hasAlert(r);
  
      $('statusText').textContent =
        alert ? 'Attention Required' : 'Normal';
  
      $('statusSub').textContent =
        alert ? 'Please check inspection readings' :
        'Inspection readings look normal';
  
      $('hoursValue').textContent =
        r.hours ? r.hours + ' Hours' : 'Not entered';
  
      $('dieselValue').textContent = r.diesel + '%';
      $('oilValue').textContent = r.oil;
      $('waterValue').textContent = r.water;
      $('batteryValue').textContent = r.battery;
      $('dateValue').textContent = r.date;
  
      $('dieselStat').textContent = r.diesel + '%';
      $('oilStat').textContent = r.oil;
      $('waterStat').textContent = r.water;
    } else {
      $('statusText').textContent = 'No Data';
      $('statusSub').textContent = 'Add an inspection record';
  
      $('hoursValue').textContent = '—';
      $('dieselValue').textContent = '—';
      $('oilValue').textContent = '—';
      $('waterValue').textContent = '—';
      $('batteryValue').textContent = '—';
      $('dateValue').textContent = '—';
  
      $('dieselStat').textContent = '—';
      $('oilStat').textContent = '—';
      $('waterStat').textContent = '—';
    }
  
    // Generator cards
    $('generatorGrid').innerHTML = units.map(name => {
  
      const data = latest(name);
      const alert = data && hasAlert(data);
  
      return `
        <div class="generator-card ${
          selected === name ? 'selected' : ''
        }" onclick="selectGenerator('${name}')">
  
          <div class="unit-top">
            <span class="unit-icon">⚡</span>
            <span class="status ${alert ? 'warn' : ''}">
              ${data ? (alert ? 'Attention' : 'Normal') : 'No Data'}
            </span>
          </div>
  
          <h3>${name}</h3>
  
          <p>
            ${data
              ? `Diesel: ${data.diesel}% | Oil: ${data.oil}`
              : 'No inspection recorded'}
          </p>
  
        </div>
      `;
    }).join('');
  
    // Analysis summary
    const normal = units.filter(n => {
      const x = latest(n);
      return x && !hasAlert(x);
    }).length;
  
    const attention = units.filter(n => {
      const x = latest(n);
      return x && hasAlert(x);
    }).length;
  
    // Update summary
    // Add two summary counters to the dashboard if desired.
    drawChart();
    drawRecords();
  }
  
  // Diesel graph for selected generator
  function drawChart() {
  
    const history = records
      .filter(r => r.generator === selected)
      .slice(0,8)
      .reverse();
  
    if (!history.length) {
      $('chartArea').innerHTML =
        '<p class="muted">No inspection data available for ' +
        selected + '.</p>';
      return;
    }
  
    $('chartArea').innerHTML = `
      <div class="chart-bars">
        ${history.map(r => `
          <div class="chart-item">
            <strong style="font-size:10px">${r.diesel}%</strong>
            <div class="chart-bar"
              style="height:${Math.max(3,Number(r.diesel))}%">
            </div>
            <span>${r.date.slice(5)}</span>
          </div>
        `).join('')}
      </div>
    `;
  }
  
  // Inspection history
  function drawRecords() {
  
    $('recordsBody').innerHTML = records.length
      ? records.slice(0,50).map(r => `
        <tr>
          <td>${r.date}</td>
          <td>${r.generator}</td>
          <td>${r.oil}</td>
          <td>${r.water}</td>
          <td>${r.diesel}%</td>
          <td>${r.battery}</td>
          <td>${r.hours || '—'}</td>
          <td>
            <span class="pill ${
              hasAlert(r) ? 'alert' : 'ok'
            }">
              ${hasAlert(r) ? 'Check Required' : 'Normal'}
            </span>
          </td>
        </tr>
      `).join('')
      : `<tr><td colspan="8">No records available</td></tr>`;
  }
  
  // Generator selection
  $('generator').addEventListener('change',e => {
    selectGenerator(e.target.value);
  });
  
  // Save inspection
  $('inspectionForm').addEventListener('submit',e => {
  
    e.preventDefault();
  
    const record = {
      generator: $('generator').value,
      date: $('inspectionDate').value,
      oil: $('oil').value,
      water: $('water').value,
      diesel: $('diesel').value,
      battery: $('battery').value,
      hours: $('hours').value,
      remarks: $('remarks').value
    };
  
    records.unshift(record);
  
    localStorage.setItem(
      'generatorRecords',
      JSON.stringify(records)
    );
  
    selected = record.generator;
  
    e.target.reset();
  
    $('generator').value = selected;
    $('inspectionDate').value =
      new Date().toISOString().slice(0,10);
  
    $('message').textContent = '✓ Record Saved Successfully!';
  
    render();
  
    setTimeout(() => {
      $('message').textContent = '';
    },3000);
  });
  
  // Go to inspection form
  function goEntry() {
    $('entry').scrollIntoView({behavior:'smooth'});
  }
  
  // Download CSV report
  function exportCSV() {
  
    if (!records.length) {
      alert('No records available!');
      return;
    }
  
    const columns = [
      'date','generator','oil','water',
      'diesel','battery','hours','remarks'
    ];
  
    const csv = [
      columns.join(','),
      ...records.map(r =>
        columns.map(k =>
          `"${String(r[k] || '').replaceAll('"','""')}"`
        ).join(',')
      )
    ].join('\n');
  
    const blob = new Blob(
      ['\ufeff' + csv],
      {type:'text/csv;charset=utf-8;'}
    );
  
    const link = document.createElement('a');
  
    link.href = URL.createObjectURL(blob);
    link.download = 'Generator_Report.csv';
    link.click();
  
    URL.revokeObjectURL(link.href);
  }
  
  // Start
  init();
  // ===================================
// GENERATOR MONITORING PRO SYSTEM
// ===================================

// DEMO LOGIN
// Change these details before using.
const ADMIN_USER = "admin";
const ADMIN_PASS = "1234";

function login() {
  const user = document.getElementById('loginUser').value;
  const pass = document.getElementById('loginPass').value;

  if (user === ADMIN_USER && pass === ADMIN_PASS) {
    sessionStorage.setItem('generatorLogin','yes');
    document.getElementById('loginScreen').style.display = 'none';
  } else {
    document.getElementById('loginError').textContent =
      'Invalid Username or Password!';
  }
}

function checkLogin() {
  if (sessionStorage.getItem('generatorLogin') === 'yes') {
    document.getElementById('loginScreen').style.display = 'none';
  }
}

// SERVICE DATA
let serviceRecords = JSON.parse(
  localStorage.getItem('generatorServices') || '[]'
);

// PRO INITIALIZATION
function initPro() {

  checkLogin();

  const serviceSelect =
    document.getElementById('serviceGenerator');

  serviceSelect.innerHTML = units.map(name =>
    `<option value="${name}">${name}</option>`
  ).join('');

  document.getElementById('historyFilter').innerHTML =
    '<option value="All">All Generators</option>' +
    units.map(name =>
      `<option value="${name}">${name}</option>`
    ).join('');

  document.getElementById('monthOne').value =
    new Date().toISOString().slice(0,7);

  updatePro();
}

// ===================================
// AUTOMATIC WARNING SYSTEM
// ===================================

function updateWarnings() {

  let warnings = [];

  units.forEach(name => {

    const r = latest(name);

    if (!r) {
      warnings.push({
        type:'warning-item',
        text:`${name}: Inspection data not entered.`
      });
      return;
    }

    if (Number(r.diesel) <= 25) {
      warnings.push({
        type:'warning-item danger',
        text:`${name}: Diesel level is low (${r.diesel}%).`
      });
    }

    if (r.oil !== 'Normal') {
      warnings.push({
        type:'warning-item danger',
        text:`${name}: Oil condition - ${r.oil}.`
      });
    }

    if (r.water !== 'Normal') {
      warnings.push({
        type:'warning-item danger',
        text:`${name}: Water condition - ${r.water}.`
      });
    }

    if (r.battery !== 'Normal') {
      warnings.push({
        type:'warning-item',
        text:`${name}: Battery needs checking (${r.battery}).`
      });
    }
  });

  document.getElementById('warningList').innerHTML =
    warnings.length
      ? warnings.map(w =>
          `<div class="${w.type}">⚠ ${w.text}</div>`
        ).join('')
      : '<div class="warning-item good">✓ All recorded units look normal.</div>';
}

// ===================================
// SERVICE REMINDER
// ===================================

document.getElementById('serviceForm')
.addEventListener('submit',function(e) {

  e.preventDefault();

  const item = {
    generator:document.getElementById('serviceGenerator').value,
    type:document.getElementById('serviceType').value,
    date:document.getElementById('serviceDate').value
  };

  serviceRecords.push(item);

  localStorage.setItem(
    'generatorServices',
    JSON.stringify(serviceRecords)
  );

  this.reset();
  renderServices();

  alert('Service Reminder Saved!');
});

function renderServices() {

  const today = new Date().toISOString().slice(0,10);

  document.getElementById('serviceList').innerHTML =
    serviceRecords.map((s,i) => {

      const overdue = s.date < today;

      return `
        <div class="service-item">
          <strong>${s.generator}</strong><br>
          Service: ${s.type}<br>
          Date: ${s.date}<br>
          <span style="color:${overdue ? '#ff6575' : '#36e69a'}">
            ${overdue ? '⚠ Overdue' : '✓ Scheduled'}
          </span>
          <button onclick="deleteService(${i})"
            style="float:right;background:#49303a;color:white;padding:6px">
            Delete
          </button>
        </div>
      `;
    }).join('') || '<p class="muted">No service reminders.</p>';
}

function deleteService(i) {

  if (!confirm('Delete this reminder?')) return;

  serviceRecords.splice(i,1);

  localStorage.setItem(
    'generatorServices',
    JSON.stringify(serviceRecords)
  );

  renderServices();
}

// ===================================
// ADVANCED ANALYTICS
// ===================================

function updateAnalytics() {

  const normal = units.filter(name => {
    const r = latest(name);
    return r && !hasAlert(r);
  }).length;

  const alert = units.filter(name => {
    const r = latest(name);
    return r && hasAlert(r);
  }).length;

  const dieselTotal = records.reduce(
    (sum,r) => sum + Number(r.diesel),0
  );

  const average = records.length
    ? (dieselTotal / records.length).toFixed(1)
    : 0;

  document.getElementById('totalInspections').textContent =
    records.length;

  document.getElementById('normalUnits').textContent =
    normal;

  document.getElementById('alertUnits').textContent =
    alert;

  document.getElementById('averageDiesel').textContent =
    average + '%';

  const counts = units.map(name => {
    return records.filter(r => r.generator === name).length;
  });

  const max = Math.max(...counts,1);

  document.getElementById('analyticsGraph').innerHTML = `
    <h3>Inspection Count by Generator</h3>
    <div class="chart-bars">
      ${units.map((name,i) => `
        <div class="chart-item">
          <strong>${counts[i]}</strong>
          <div class="chart-bar"
            style="height:${Math.max(3,counts[i]/max*100)}%">
          </div>
          <span>G${i+1}</span>
        </div>
      `).join('')}
    </div>
  `;
}

// ===================================
// GENERATOR HISTORY
// ===================================

function renderHistory() {

  const filter =
    document.getElementById('historyFilter').value;

  const data = records.filter(r =>
    filter === 'All' || r.generator === filter
  );

  document.getElementById('historyBody').innerHTML =
    data.map(r => `
      <tr>
        <td>${r.date}</td>
        <td>${r.generator}</td>
        <td>${r.diesel}%</td>
        <td>${r.oil}</td>
        <td>${r.water}</td>
        <td>${r.hours || '—'}</td>
        <td>${r.remarks || '—'}</td>
      </tr>
    `).join('') ||
    '<tr><td colspan="7">No history available.</td></tr>';
}

document.getElementById('historyFilter')
.addEventListener('change',renderHistory);

// ===================================
// MONTHLY COMPARISON
// ===================================

function compareMonths() {

  const month1 = document.getElementById('monthOne').value;
  const month2 = document.getElementById('monthTwo').value;

  if (!month1 || !month2) {
    alert('Please select both months.');
    return;
  }

  function monthData(month) {

    const data = records.filter(r =>
      r.date.startsWith(month)
    );

    const avg = data.length
      ? data.reduce((sum,r) =>
          sum + Number(r.diesel),0) / data.length
      : 0;

    return {
      count:data.length,
      average:avg.toFixed(1)
    };
  }

  const a = monthData(month1);
  const b = monthData(month2);

  document.getElementById('comparisonResult').innerHTML = `
    <div class="comparison-box">
      <div class="comparison-item">
        <h3>${month1}</h3>
        <p>Inspections</p>
        <strong>${a.count}</strong>
        <p>Average Diesel: ${a.average}%</p>
      </div>

      <div class="comparison-item">
        <h3>${month2}</h3>
        <p>Inspections</p>
        <strong>${b.count}</strong>
        <p>Average Diesel: ${b.average}%</p>
      </div>
    </div>
  `;
}

// ===================================
// DATA BACKUP
// ===================================

function downloadBackup() {

  const backup = {
    version:1,
    created:new Date().toISOString(),
    records:records,
    services:serviceRecords
  };

  const blob = new Blob(
    [JSON.stringify(backup,null,2)],
    {type:'application/json'}
  );

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');

  a.href = url;
  a.download = 'Generator_Backup.json';
  a.click();

  URL.revokeObjectURL(url);
}

function restoreBackup(event) {

  const file = event.target.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = function(e) {

    try {

      const data = JSON.parse(e.target.result);

      if (!Array.isArray(data.records) ||
          !Array.isArray(data.services)) {
        throw new Error('Invalid backup');
      }

      const valid = data.records.every(r =>
        r &&
        typeof r.generator === 'string' &&
        units.includes(r.generator) &&
        /^\d{4}-\d{2}-\d{2}$/.test(r.date) &&
        Number.isFinite(Number(r.diesel)) &&
        Number(r.diesel) >= 0 &&
        Number(r.diesel) <= 100 &&
        ['Normal','Low','Dirty','Needs replacement'].includes(r.oil) &&
        ['Normal','Low','Leak observed','Needs attention'].includes(r.water) &&
        ['Normal','Weak','Needs attention'].includes(r.battery)
      );

      if (!valid) {
        throw new Error('Invalid record data');
      }

      const validServices = data.services.every(s =>
        s &&
        units.includes(s.generator) &&
        typeof s.type === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(s.date)
      );

      if (!validServices) {
        throw new Error('Invalid service data');
      }

      if (!confirm('Replace current data with this backup?')) return;

      records = data.records;
      serviceRecords = data.services;

      localStorage.setItem(
        'generatorRecords',JSON.stringify(records)
      );

      localStorage.setItem(
        'generatorServices',JSON.stringify(serviceRecords)
      );

      render();
      updatePro();

      alert('Backup Restored Successfully!');

    } catch(error) {
      alert('Invalid Backup File!');
    }
  };

  reader.readAsText(file);
  event.target.value = '';
}

// ===================================
// PDF REPORT
// ===================================

function printReport() {

  if (!records.length) {
    alert('No inspection records to print.');
    return;
  }

  window.print();
}

// ===================================
// UPDATE ALL PRO FEATURES
// ===================================

function updatePro() {
  updateWarnings();
  updateAnalytics();
  renderHistory();
  renderServices();
}

// Refresh after every new inspection
document.getElementById('inspectionForm')
.addEventListener('submit',function() {
  setTimeout(updatePro,100);
});

// Start PRO features
initPro();
