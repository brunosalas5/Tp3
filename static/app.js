// ===== COLUMN DEFINITIONS =====
const COLUMNS = [
    // Reloj
    { key: 'dia', header: 'Día', group: 'reloj', groupLabel: 'Reloj' },
    // Despertar
    { key: 'rnd_estrategia', header: 'RND', group: 'despertar', groupLabel: 'Despertar' },
    { key: 'estrategia', header: 'Estrategia', group: 'despertar' },
    // Pausa
    { key: 'rnd_pausa', header: 'RND', group: 'pausa', groupLabel: 'Pausa Intermedia' },
    { key: 'hay_pausa', header: '¿Pausa?', group: 'pausa' },
    { key: 'rnd_tiempo_pausa', header: 'RND T.', group: 'pausa' },
    { key: 'tiempo_pausa', header: 'Tiempo (min)', group: 'pausa' },
    // Reacción
    { key: 'rnd_reaccion', header: 'RND', group: 'reaccion', groupLabel: 'Reacción Demorada' },
    { key: 'reaccion_demorada', header: '¿Demorada?', group: 'reaccion' },
    { key: 'tiempo_despertar', header: 'T. Despertar', group: 'reaccion' },
    // Rutinas
    { key: 'rnd_vestirse', header: 'RND Vest.', group: 'rutinas', groupLabel: 'Rutinas' },
    { key: 'tiempo_vestirse', header: 'T. Vest.', group: 'rutinas' },
    { key: 'rnd_desayunar', header: 'RND Des.', group: 'rutinas' },
    { key: 'tiempo_desayunar', header: 'T. Des.', group: 'rutinas' },
    { key: 'rnd_higienizarse', header: 'RND Hig.', group: 'rutinas' },
    { key: 'tiempo_higienizarse', header: 'T. Hig.', group: 'rutinas' },
    // Extra
    { key: 'rnd_extra', header: 'RND', group: 'extra', groupLabel: 'Demora Extra' },
    { key: 'hay_extra', header: '¿Extra?', group: 'extra' },
    { key: 'rnd_tiempo_extra', header: 'RND T.', group: 'extra' },
    { key: 'tiempo_extra', header: 'Tiempo (min)', group: 'extra' },
    // Total
    { key: 'tiempo_total_dia', header: 'T. Total Día', group: 'total', groupLabel: 'Total' },
    // Acumuladores requeridos
    { key: 'acum_tiempo_total', header: 'Acum. T. Total', group: 'acum', groupLabel: 'Acumuladores' },
    { key: 'promedio_tiempo', header: 'Promedio T.', group: 'acum' },
    { key: 'cont_pausa_y_extra', header: 'Cont. P+E', group: 'acum' },
    { key: 'porcentaje_pausa_y_extra', header: '% P+E', group: 'acum' },
    { key: 'cont_sin_pausa_ni_extra', header: 'Cont. ¬P¬E', group: 'acum' },
    { key: 'max_tiempo', header: 'Máx. Tiempo', group: 'acum' },
    { key: 'min_tiempo', header: 'Mín. Tiempo', group: 'acum' },
    // 3 Variables adicionales
    { key: 'cont_llega_tarde', header: 'Cont. Tarde', group: 'adicional', groupLabel: 'Variables Adicionales' },
    { key: 'porcentaje_llega_tarde', header: '% Tarde', group: 'adicional' },
    { key: 'cont_reaccion_demorada', header: 'Cont. R.Dem.', group: 'adicional' },
    { key: 'porcentaje_reaccion_demorada', header: '% R.Dem.', group: 'adicional' },
    { key: 'acum_tiempo_rutinas', header: 'Acum. T.Rut.', group: 'adicional' },
    { key: 'promedio_tiempo_rutinas', header: 'Prom. T.Rut.', group: 'adicional' },
];

// ===== DOM ELEMENTS =====
const btnSimular = document.getElementById('btn-simular');
const statusText = document.getElementById('status-text');
const spinner = document.getElementById('spinner');
const metricsGrid = document.getElementById('metrics-grid');
const tableBody = document.getElementById('table-body');
const tableHead = document.getElementById('table-head');
const tableInfo = document.getElementById('table-info');
const emptyState = document.getElementById('empty-state');
const tableWrapper = document.getElementById('table-wrapper');

// ===== TOGGLE PARAMS =====
document.getElementById('params-header').addEventListener('click', () => {
    const body = document.getElementById('params-body');
    const toggle = document.getElementById('params-toggle');
    body.classList.toggle('collapsed');
    toggle.classList.toggle('collapsed');
});

// ===== BUILD TABLE HEADER =====
function buildTableHeader() {
    tableHead.innerHTML = '';

    // Group header row
    const groupRow = document.createElement('tr');
    let currentGroup = null;
    let colspan = 0;
    const groups = [];

    COLUMNS.forEach((col, i) => {
        if (col.group !== currentGroup) {
            if (currentGroup !== null) {
                groups.push({ group: currentGroup, label: groups.length > 0 ? '' : '', colspan });
            }
            currentGroup = col.group;
            colspan = 1;
            groups.push({ group: col.group, label: col.groupLabel || '', startIndex: i });
        } else {
            colspan++;
        }
        // Update the last group's colspan
        groups[groups.length - 1].colspan = (groups[groups.length - 1].colspan || 0) + (col.group === groups[groups.length - 1].group && i > groups[groups.length - 1].startIndex ? 0 : 0);
    });

    // Recalculate properly
    const groupSpans = [];
    let i = 0;
    while (i < COLUMNS.length) {
        const grp = COLUMNS[i].group;
        const label = COLUMNS[i].groupLabel || '';
        let span = 0;
        while (i < COLUMNS.length && COLUMNS[i].group === grp) {
            span++;
            i++;
        }
        groupSpans.push({ group: grp, label, span });
    }

    groupSpans.forEach(g => {
        const th = document.createElement('th');
        th.colSpan = g.span;
        th.textContent = g.label;
        th.className = `col-${g.group}`;
        groupRow.appendChild(th);
    });
    tableHead.appendChild(groupRow);

    // Column header row
    const colRow = document.createElement('tr');
    COLUMNS.forEach(col => {
        const th = document.createElement('th');
        th.textContent = col.header;
        th.className = `col-${col.group}`;
        colRow.appendChild(th);
    });
    tableHead.appendChild(colRow);
}

// ===== GET PARAMS =====
function getParams() {
    const get = (id, def) => {
        const el = document.getElementById(id);
        return el ? (el.value || def) : def;
    };
    return {
        n: get('param-n', 100000),
        fila_inicio: get('param-fila-inicio', 1),
        prob_suave: get('param-prob-suave', 0.30),
        prob_insistente: get('param-prob-insistente', 0.50),
        tiempo_base_suave: get('param-tb-suave', 10),
        tiempo_base_insistente: get('param-tb-insistente', 7),
        tiempo_base_luz: get('param-tb-luz', 5),
        prob_pausa: get('param-prob-pausa', 0.70),
        pausa_min: get('param-pausa-min', 5),
        pausa_max: get('param-pausa-max', 7),
        prob_reaccion: get('param-prob-reaccion', 0.35),
        factor_incremento: get('param-factor-inc', 1.75),
        rutina_min: get('param-rutina-min', 5),
        rutina_max: get('param-rutina-max', 10),
        prob_extra: get('param-prob-extra', 0.25),
        media_extra: get('param-media-extra', 8),
        umbral_tarde: get('param-umbral-tarde', 45),
    };
}

// ===== RUN SIMULATION =====
async function runSimulation() {
    const params = getParams();

    btnSimular.disabled = true;
    spinner.style.display = 'inline-block';
    statusText.textContent = 'Simulando ' + Number(params.n).toLocaleString() + ' días...';
    emptyState.style.display = 'none';
    tableBody.innerHTML = '';
    metricsGrid.innerHTML = '';

    try {
        const response = await fetch('/simular', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(params),
        });

        const data = await response.json();

        if (data.status === 'error') {
            statusText.textContent = '❌ Error: ' + data.message;
            return;
        }

        renderResults(data.filas, params);
        statusText.textContent = `✅ Simulación completa — ${data.total} filas mostradas de ${Number(params.n).toLocaleString()} simuladas`;
        tableInfo.textContent = `Filas ${params.fila_inicio} a ${Math.min(Number(params.fila_inicio) + 200, params.n)} + fila ${params.n}`;

    } catch (err) {
        statusText.textContent = '❌ Error de conexión: ' + err.message;
    } finally {
        btnSimular.disabled = false;
        spinner.style.display = 'none';
    }
}

// ===== RENDER RESULTS =====
function renderResults(filas, params) {
    if (!filas || filas.length === 0) return;

    buildTableHeader();

    // Render table rows
    tableBody.innerHTML = '';
    const lastFila = filas[filas.length - 1];
    const N = Number(params.n);
    const filaInicio = Number(params.fila_inicio);
    const filaFin = filaInicio + 200;

    filas.forEach((fila, idx) => {
        const tr = document.createElement('tr');

        // Check if this is the last row (N) and it's separated from the range
        const isSeparatedLastRow = fila.dia === N && N > filaFin && idx === filas.length - 1;
        if (isSeparatedLastRow) {
            tr.className = 'separator-row';
        }

        tr.style.animationDelay = `${Math.min(idx * 2, 400)}ms`;

        COLUMNS.forEach(col => {
            const td = document.createElement('td');
            const val = fila[col.key];
            td.className = `bg-${col.group}`;

            if (val === '' || val === null || val === undefined) {
                td.textContent = '—';
                td.style.color = 'var(--text-muted)';
            } else if (typeof val === 'number') {
                td.textContent = Number.isInteger(val) ? val.toLocaleString() : val.toFixed(2);
            } else {
                td.textContent = val;
                // Color code Sí/No
                if (val === 'Sí') td.style.color = 'var(--accent-green)';
                if (val === 'No') td.style.color = 'var(--text-muted)';
                if (val === 'N/A') td.style.color = 'var(--text-muted)';
            }

            tr.appendChild(td);
        });

        tableBody.appendChild(tr);
    });

    // Render metrics from last row
    renderMetrics(lastFila, N);
}

// ===== RENDER METRICS =====
function renderMetrics(fila, N) {
    metricsGrid.innerHTML = '';

    const metrics = [
        { label: 'Tiempo Promedio', value: fila.promedio_tiempo, unit: 'minutos', color: 'purple' },
        { label: '% Pausa + Extra', value: fila.porcentaje_pausa_y_extra, unit: '%', color: 'blue' },
        { label: 'Días sin Pausa ni Extra', value: fila.cont_sin_pausa_ni_extra, unit: `de ${N.toLocaleString()}`, color: 'green' },
        { label: 'Tiempo Máximo', value: fila.max_tiempo, unit: 'minutos', color: 'rose' },
        { label: 'Tiempo Mínimo', value: fila.min_tiempo, unit: 'minutos', color: 'cyan' },
        { label: '% Llega Tarde', value: fila.porcentaje_llega_tarde, unit: '%', color: 'amber' },
        { label: '% Reacción Demorada', value: fila.porcentaje_reaccion_demorada, unit: '%', color: 'blue' },
        { label: 'Promedio T. Rutinas', value: fila.promedio_tiempo_rutinas, unit: 'minutos', color: 'green' },
    ];

    metrics.forEach((m, i) => {
        const card = document.createElement('div');
        card.className = `metric-card ${m.color} fade-in`;
        card.style.animationDelay = `${i * 60}ms`;
        card.innerHTML = `
            <div class="metric-label">${m.label}</div>
            <div class="metric-value">${typeof m.value === 'number' ? (Number.isInteger(m.value) ? m.value.toLocaleString() : m.value.toFixed(2)) : m.value}</div>
            <div class="metric-unit">${m.unit}</div>
        `;
        metricsGrid.appendChild(card);
    });
}

// ===== EVENT LISTENERS =====
btnSimular.addEventListener('click', runSimulation);

// Build initial empty header
buildTableHeader();
