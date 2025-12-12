// ============================
// CONSTANTES Y CONFIGURACIÓN
// ============================
const STORAGE_KEY = "loteriaNavidad_bets_v3";
const TOTAL_NUMBERS = 100000;

// Datos de premios
const PRIZES = [
    { id: "gordo", name: "El Gordo (1º)", count: 1, prizePerEuro: 20000 },
    { id: "segundo", name: "Segundo premio", count: 1, prizePerEuro: 6250 },
    { id: "tercero", name: "Tercer premio", count: 1, prizePerEuro: 2500 },
    { id: "cuartos", name: "Cuartos premios", count: 2, prizePerEuro: 1000 },
    { id: "quintos", name: "Quintos premios", count: 8, prizePerEuro: 300 },
    { id: "pedreas", name: "Pedreas 5 cifras", count: 1794, prizePerEuro: 5 },
    { id: "aproximacion1", name: "Aprox. 1º premio", count: 2, prizePerEuro: 100 },
    { id: "aproximacion2", name: "Aprox. 2º premio", count: 2, prizePerEuro: 62.5 },
    { id: "aproximacion3", name: "Aprox. 3º premio", count: 2, prizePerEuro: 48 },
    { id: "centenas1", name: "Centenas 1º", count: 99, prizePerEuro: 5 },
    { id: "centenas2", name: "Centenas 2º", count: 99, prizePerEuro: 5 },
    { id: "centenas3", name: "Centenas 3º", count: 99, prizePerEuro: 5 },
    { id: "centenas4", name: "Centenas 4º", count: 198, prizePerEuro: 5 },
    { id: "dos_ultimas1", name: "2 últimas 1º", count: 999, prizePerEuro: 5 },
    { id: "dos_ultimas2", name: "2 últimas 2º", count: 999, prizePerEuro: 5 },
    { id: "dos_ultimas3", name: "2 últimas 3º", count: 999, prizePerEuro: 5 },
    { id: "reintegros", name: "Reintegros", count: 9999, prizePerEuro: 1 }
];

// Tooltips para estadísticas
const STAT_TOOLTIPS = {
    totalInvestment: "Suma total de dinero apostado en todas tus apuestas.",
    expectedReturnTotal: "Cantidad total que podrías esperar recuperar de media, basado en las probabilidades matemáticas de cada premio.",
    expectedValuePerEuro: "Valor esperado por cada euro apostado. Si es menor que 1, significa que a largo plazo se pierde dinero. Si es mayor que 1, hay ganancia esperada.",
    expectedPercentage: "Porcentaje de retorno esperado sobre la inversión. Un valor negativo indica pérdida esperada a largo plazo.",
    distinctNumbers: "Cantidad de números diferentes que has jugado (sin contar duplicados). Más números únicos aumentan tus probabilidades de ganar algo.",
    probabilityWinSomething: "Probabilidad aproximada de ganar al menos algún premio con tus números. Calculada basándose en los números únicos jugados.",
    probabilityLoseAll: "Probabilidad aproximada de no ganar ningún premio y perder toda la inversión. Inversa a la probabilidad de ganar algo."
};

// Iconos para estadísticas
const STAT_ICONS = {
    totalInvestment: "fa-euro-sign",
    expectedReturnTotal: "fa-chart-line",
    expectedValuePerEuro: "fa-calculator",
    expectedPercentage: "fa-percent",
    distinctNumbers: "fa-ticket-alt",
    probabilityWinSomething: "fa-trophy",
    probabilityLoseAll: "fa-exclamation-triangle"
};

// ============================
// ESTADO DE LA APLICACIÓN
// ============================
let bets = [];
let editingId = null;
let selectedBets = new Set();

// ============================
// FUNCIONES DE UTILIDAD
// ============================

/**
 * Formatea un número a 5 dígitos con ceros a la izquierda
 */
function formatToFiveDigits(num) {
    const intNum = parseInt(num);
    if (isNaN(intNum) || intNum < 0 || intNum > 99999) {
        throw new Error("El número debe estar entre 0 y 99999");
    }
    return intNum.toString().padStart(5, '0');
}

/**
 * Formatea una cantidad como moneda en euros
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('es-ES', { 
        style: 'currency', 
        currency: 'EUR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

/**
 * Formatea un porcentaje
 */
function formatPercentage(percentage) {
    const sign = percentage >= 0 ? '+' : '';
    return `${sign}${percentage.toFixed(2)}%`;
}

/**
 * Muestra una notificación toast
 */
function showToast(message, type = 'info', duration = 5000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-times-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };

    toast.innerHTML = `
        <i class="fas ${icons[type] || 'fa-info-circle'}"></i>
        <div class="toast-content">
            <div class="toast-message">${message}</div>
        </div>
    `;

    container.appendChild(toast);

    // Eliminar después de la duración
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

/**
 * Guarda las apuestas en localStorage
 */
function saveBetsToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(bets));
    } catch (error) {
        console.error("Error al guardar en localStorage:", error);
        showToast("Error al guardar los datos. Puede que hayas excedido el límite de almacenamiento.", 'error');
    }
}

/**
 * Carga las apuestas desde localStorage
 */
function loadBetsFromStorage() {
    try {
        const storedBets = localStorage.getItem(STORAGE_KEY);
        if (storedBets) {
            bets = JSON.parse(storedBets);
        }
    } catch (error) {
        console.error("Error al cargar desde localStorage:", error);
        bets = [];
    }
}

// ============================
// FUNCIONES DE GESTIÓN DE APUESTAS
// ============================

/**
 * Añade una nueva apuesta
 */
function addBet(betData) {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    
    bets.push({
        id,
        ...betData,
        createdAt: new Date().toISOString()
    });
    
    saveBetsToStorage();
    renderBetsTable();
    updateStats();
    updateHeaderStats();
    
    showToast("Apuesta añadida correctamente", 'success');
}

/**
 * Actualiza una apuesta existente
 */
function updateBet(id, betData) {
    const index = bets.findIndex(bet => bet.id === id);
    
    if (index !== -1) {
        bets[index] = {
            ...bets[index],
            ...betData,
            updatedAt: new Date().toISOString()
        };
        
        saveBetsToStorage();
        renderBetsTable();
        updateStats();
        updateHeaderStats();
        
        showToast("Apuesta actualizada correctamente", 'success');
    }
}

/**
 * Elimina una apuesta
 */
function deleteBet(id) {
    bets = bets.filter(bet => bet.id !== id);
    selectedBets.delete(id);
    saveBetsToStorage();
    renderBetsTable();
    updateStats();
    updateHeaderStats();
    showToast("Apuesta eliminada", 'warning');
}

/**
 * Elimina todas las apuestas
 */
function deleteAllBets() {
    if (bets.length === 0) {
        showToast("No hay apuestas para eliminar", 'warning');
        return;
    }
    
    if (confirm(`¿Eliminar TODAS las ${bets.length} apuestas? Esta acción no se puede deshacer.`)) {
        bets = [];
        selectedBets.clear();
        saveBetsToStorage();
        renderBetsTable();
        updateStats();
        updateHeaderStats();
        showToast("Todas las apuestas han sido eliminadas", 'error');
    }
}

/**
 * Elimina las apuestas seleccionadas
 */
function deleteSelectedBets() {
    if (selectedBets.size === 0) return;
    
    if (confirm(`¿Eliminar ${selectedBets.size} apuestas seleccionadas?`)) {
        bets = bets.filter(bet => !selectedBets.has(bet.id));
        selectedBets.clear();
        saveBetsToStorage();
        renderBetsTable();
        updateStats();
        updateHeaderStats();
        showToast(`${selectedBets.size} apuestas eliminadas`, 'warning');
    }
}

/**
 * Inicia la edición de una apuesta
 */
function startEditBet(id) {
    const bet = bets.find(b => b.id === id);
    
    if (bet) {
        editingId = id;
        
        // Rellenar formulario
        document.getElementById('number').value = parseInt(bet.number);
        document.getElementById('amount').value = bet.amount;
        document.getElementById('tag').value = bet.tag || '';
        document.getElementById('notes').value = bet.notes || '';
        
        // Actualizar botón
        const submitBtn = document.getElementById('submit-btn');
        submitBtn.innerHTML = '<i class="fas fa-edit"></i><span>Actualizar Apuesta</span>';
        submitBtn.classList.add('btn-warning');
        submitBtn.classList.remove('btn-primary');
        
        // Scroll al formulario
        document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
        document.getElementById('number').focus();
        
        showToast("Editando apuesta. Completa los cambios y haz clic en 'Actualizar'", 'info');
    }
}

/**
 * Cancela el modo de edición
 */
function cancelEdit() {
    editingId = null;
    document.getElementById('bet-form').reset();
    
    const submitBtn = document.getElementById('submit-btn');
    submitBtn.innerHTML = '<i class="fas fa-save"></i><span>Guardar Apuesta</span>';
    submitBtn.classList.remove('btn-warning');
    submitBtn.classList.add('btn-primary');
}

// ============================
// FUNCIONES DE CÁLCULO
// ============================

/**
 * Calcula el valor esperado por euro
 */
function calculateExpectedValuePerEuro() {
    let ev = 0;
    for (const prize of PRIZES) {
        const probability = prize.count / TOTAL_NUMBERS;
        ev += probability * prize.prizePerEuro;
    }
    return ev;
}

/**
 * Calcula la probabilidad de no ganar ningún premio
 */
function calculateProbabilityOfNoPrize() {
    let probabilityOfAnyPrize = 0;
    for (const prize of PRIZES) {
        probabilityOfAnyPrize += prize.count / TOTAL_NUMBERS;
    }
    return 1 - probabilityOfAnyPrize;
}

/**
 * Calcula las estadísticas de la cartera
 */
function calculatePortfolioStats() {
    const evPerEuro = calculateExpectedValuePerEuro();
    
    if (bets.length === 0) {
        return {
            totalInvestment: 0,
            expectedReturnTotal: 0,
            expectedValuePerEuro: evPerEuro,
            expectedPercentage: (evPerEuro - 1) * 100,
            distinctNumbers: 0,
            probabilityWinSomething: 0,
            probabilityLoseAll: 0
        };
    }
    
    const totalInvestment = bets.reduce((sum, bet) => sum + parseFloat(bet.amount), 0);
    const distinctNumbers = [...new Set(bets.map(bet => bet.number))].length;
    const expectedReturnTotal = totalInvestment * evPerEuro;
    const expectedPercentage = (evPerEuro - 1) * 100;
    const probabilityNoPrize = calculateProbabilityOfNoPrize();
    const probabilityLoseAll = Math.pow(probabilityNoPrize, distinctNumbers);
    const probabilityWinSomething = 1 - probabilityLoseAll;
    
    return {
        totalInvestment,
        expectedReturnTotal,
        expectedValuePerEuro: evPerEuro,
        expectedPercentage,
        distinctNumbers,
        probabilityWinSomething,
        probabilityLoseAll
    };
}

// ============================
// FUNCIONES DE RENDERIZADO
// ============================

/**
 * Actualiza las estadísticas en el header
 */
function updateHeaderStats() {
    document.getElementById('total-bets').textContent = bets.length;
    
    const totalInvestment = bets.reduce((sum, bet) => sum + parseFloat(bet.amount), 0);
    document.getElementById('total-investment').textContent = formatCurrency(totalInvestment);
}

/**
 * Renderiza la tabla de apuestas
 */
function renderBetsTable() {
    const tableBody = document.getElementById('bets-table-body');
    const tableContainer = document.getElementById('bets-table-container');
    const emptyState = document.getElementById('empty-bets');
    const tableFooter = document.getElementById('table-footer');
    const totalBetsCount = document.getElementById('total-bets-count');
    const tableTotalAmount = document.getElementById('table-total-amount');
    
    tableBody.innerHTML = '';
    
    if (bets.length === 0) {
        tableContainer.style.display = 'none';
        tableFooter.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    tableContainer.style.display = 'block';
    tableFooter.style.display = 'flex';
    
    // Calcular total
    const totalAmount = bets.reduce((sum, bet) => sum + parseFloat(bet.amount), 0);
    totalBetsCount.textContent = bets.length;
    tableTotalAmount.textContent = formatCurrency(totalAmount);
    
    // Ordenar por número
    const sortedBets = [...bets].sort((a, b) => a.number.localeCompare(b.number));
    
    // Renderizar cada apuesta
    sortedBets.forEach(bet => {
        const row = document.createElement('tr');
        row.dataset.id = bet.id;
        
        if (selectedBets.has(bet.id)) {
            row.classList.add('selected');
        }
        
        row.innerHTML = `
            <td class="number-cell">
                <span class="number-badge">${bet.number}</span>
            </td>
            <td>
                <strong>${formatCurrency(parseFloat(bet.amount))}</strong>
            </td>
            <td>
                ${bet.tag ? `<span class="tag-badge">${bet.tag}</span>` : '<span class="text-tertiary">—</span>'}
            </td>
            <td>
                ${bet.notes || '<span class="text-tertiary">—</span>'}
            </td>
            <td class="actions-cell">
                <button class="btn btn-small btn-icon edit-btn" data-id="${bet.id}" title="Editar">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-small btn-icon btn-danger delete-btn" data-id="${bet.id}" title="Eliminar">
                    <i class="fas fa-trash"></i>
                </button>
                <input type="checkbox" class="bet-checkbox" data-id="${bet.id}" ${selectedBets.has(bet.id) ? 'checked' : ''}>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Configurar event listeners
    setupTableEventListeners();
}

/**
 * Configura los event listeners de la tabla
 */
function setupTableEventListeners() {
    // Botones de editar
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = e.currentTarget.dataset.id;
            startEditBet(id);
        });
    });
    
    // Botones de eliminar
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = e.currentTarget.dataset.id;
            deleteBet(id);
        });
    });
    
    // Checkboxes de selección
    document.querySelectorAll('.bet-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const id = e.target.dataset.id;
            if (e.target.checked) {
                selectedBets.add(id);
                e.target.closest('tr').classList.add('selected');
            } else {
                selectedBets.delete(id);
                e.target.closest('tr').classList.remove('selected');
            }
            updateDeleteSelectedButton();
        });
    });
    
    // Seleccionar fila al hacer click
    document.querySelectorAll('#bets-table-body tr').forEach(row => {
        row.addEventListener('click', (e) => {
            if (!e.target.closest('.actions-cell') && !e.target.closest('.bet-checkbox')) {
                const checkbox = row.querySelector('.bet-checkbox');
                if (checkbox) {
                    checkbox.checked = !checkbox.checked;
                    checkbox.dispatchEvent(new Event('change'));
                }
            }
        });
    });
}

/**
 * Actualiza el estado del botón eliminar seleccionados
 */
function updateDeleteSelectedButton() {
    const deleteSelectedBtn = document.getElementById('delete-selected');
    deleteSelectedBtn.disabled = selectedBets.size === 0;
    deleteSelectedBtn.textContent = selectedBets.size > 0 
        ? `Eliminar (${selectedBets.size})`
        : 'Eliminar seleccionadas';
}

/**
 * Renderiza las estadísticas
 */
function updateStats() {
    const statsContainer = document.querySelector('.stats-grid');
    const stats = calculatePortfolioStats();
    
    statsContainer.innerHTML = '';
    
    const statCards = [
        {
            id: 'totalInvestment',
            label: "Inversión Total",
            value: formatCurrency(stats.totalInvestment),
            color: "neutral"
        },
        {
            id: 'expectedReturnTotal',
            label: "Retorno Esperado",
            value: formatCurrency(stats.expectedReturnTotal),
            color: stats.expectedReturnTotal > stats.totalInvestment ? "positive" : "negative"
        },
        {
            id: 'expectedValuePerEuro',
            label: "EV por €",
            value: stats.expectedValuePerEuro.toFixed(3) + "x",
            color: stats.expectedValuePerEuro > 1 ? "positive" : "negative"
        },
        {
            id: 'expectedPercentage',
            label: "% Esperado",
            value: formatPercentage(stats.expectedPercentage),
            color: stats.expectedPercentage > 0 ? "positive" : "negative"
        },
        {
            id: 'distinctNumbers',
            label: "Números Únicos",
            value: stats.distinctNumbers.toString(),
            color: "neutral"
        },
        {
            id: 'probabilityWinSomething',
            label: "Prob. Ganar Algo",
            value: formatPercentage(stats.probabilityWinSomething * 100),
            color: "positive"
        },
        {
            id: 'probabilityLoseAll',
            label: "Prob. Perder Todo",
            value: formatPercentage(stats.probabilityLoseAll * 100),
            color: "negative"
        }
    ];
    
    statCards.forEach(stat => {
        const card = document.createElement('div');
        card.className = 'stat-card';
        
        card.innerHTML = `
            <div class="stat-icon">
                <i class="fas ${STAT_ICONS[stat.id]}"></i>
            </div>
            <div class="stat-value ${stat.color}">${stat.value}</div>
            <div class="stat-label">${stat.label}</div>
            <div class="stat-tooltip">${STAT_TOOLTIPS[stat.id]}</div>
        `;
        
        statsContainer.appendChild(card);
    });
    
    // Actualizar información de EV
    document.getElementById('ev-display').textContent = formatCurrency(stats.expectedValuePerEuro);
    document.getElementById('ev-percentage').textContent = formatPercentage(stats.expectedPercentage);
    document.getElementById('ev-amount').textContent = formatCurrency(stats.expectedValuePerEuro);
}

/**
 * Renderiza la tabla de premios
 */
function renderPrizesTable() {
    const tableBody = document.getElementById('prizes-table-body');
    const evPerEuro = calculateExpectedValuePerEuro();
    
    tableBody.innerHTML = '';
    
    PRIZES.forEach(prize => {
        const probability = prize.count / TOTAL_NUMBERS;
        const netBenefit = prize.prizePerEuro - 1;
        const percentageBenefit = netBenefit * 100;
        const probabilityPercent = (probability * 100).toFixed(4);
        
        const row = document.createElement('tr');
        const benefitClass = percentageBenefit > 0 ? "positive" : (percentageBenefit < 0 ? "negative" : "");
        
        row.innerHTML = `
            <td>${prize.name}</td>
            <td>${prize.count}</td>
            <td>${formatCurrency(prize.prizePerEuro)}</td>
            <td>${prize.prizePerEuro.toFixed(1)}x</td>
            <td class="${benefitClass}">${formatPercentage(percentageBenefit)}</td>
            <td>${probabilityPercent}%</td>
        `;
        
        tableBody.appendChild(row);
    });
}

// ============================
// FUNCIONALIDADES DE IMPORTACIÓN/EXPORTACIÓN
// ============================

/**
 * Exporta las apuestas a CSV
 */
function exportToCSV() {
    if (bets.length === 0) {
        showToast("No hay apuestas para exportar", 'warning');
        return;
    }
    
    const headers = ["numero", "importe", "etiqueta", "notas"];
    const rows = bets.map(bet => [
        bet.number,
        bet.amount,
        bet.tag || "",
        `"${(bet.notes || "").replace(/"/g, '""')}"`
    ]);
    
    const csvContent = [
        headers.join(","),
        ...rows.map(row => row.join(","))
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `apuestas_loteria_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast(`Exportadas ${bets.length} apuestas a CSV`, 'success');
}

/**
 * Exporta las apuestas a Excel
 */
function exportToExcel() {
    if (bets.length === 0) {
        showToast("No hay apuestas para exportar", 'warning');
        return;
    }
    
    try {
        const wsData = [
            ["Número", "Importe (€)", "Etiqueta", "Notas"],
            ...bets.map(bet => [bet.number, parseFloat(bet.amount), bet.tag || "", bet.notes || ""])
        ];
        
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet(wsData);
        XLSX.utils.book_append_sheet(wb, ws, "Apuestas");
        XLSX.writeFile(wb, `apuestas_loteria_${new Date().toISOString().slice(0,10)}.xlsx`);
        
        showToast(`Exportadas ${bets.length} apuestas a Excel`, 'success');
    } catch (error) {
        console.error("Error al exportar a Excel:", error);
        showToast("Error al exportar a Excel", 'error');
    }
}

/**
 * Importa apuestas desde CSV
 */
function importFromCSV() {
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".csv,.txt";
    
    fileInput.addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const csvContent = e.target.result;
                const lines = csvContent.split("\n").filter(line => line.trim());
                
                if (lines.length < 1) {
                    throw new Error("El archivo CSV está vacío");
                }
                
                const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
                const numIndex = headers.findIndex(h => h.includes("numero") || h.includes("número"));
                const amountIndex = headers.findIndex(h => h.includes("importe") || h.includes("amount") || h.includes("euro"));
                
                if (numIndex === -1 || amountIndex === -1) {
                    throw new Error("El CSV debe contener las columnas 'numero' e 'importe'");
                }
                
                const tagIndex = headers.findIndex(h => h.includes("etiqueta") || h.includes("tag"));
                const notesIndex = headers.findIndex(h => h.includes("nota") || h.includes("note"));
                
                let importedCount = 0;
                let errorCount = 0;
                
                for (let i = 1; i < lines.length; i++) {
                    if (!lines[i].trim()) continue;
                    
                    try {
                        const cells = lines[i].split(",");
                        
                        let rawNumber = cells[numIndex] ? cells[numIndex].trim().replace(/"/g, '') : "";
                        let rawAmount = cells[amountIndex] ? cells[amountIndex].trim().replace(/"/g, '') : "";
                        let tag = tagIndex !== -1 && cells[tagIndex] ? cells[tagIndex].trim().replace(/"/g, '') : "";
                        let notes = notesIndex !== -1 && cells[notesIndex] ? cells[notesIndex].trim().replace(/"/g, '') : "";
                        
                        if (!rawNumber || isNaN(rawNumber)) {
                            errorCount++;
                            continue;
                        }
                        
                        const amount = parseFloat(rawAmount);
                        if (isNaN(amount) || amount <= 0) {
                            errorCount++;
                            continue;
                        }
                        
                        const formattedNumber = formatToFiveDigits(rawNumber);
                        
                        addBet({
                            number: formattedNumber,
                            amount: amount,
                            tag: tag,
                            notes: notes
                        });
                        
                        importedCount++;
                        
                    } catch (error) {
                        errorCount++;
                    }
                }
                
                let message = `Importadas ${importedCount} apuestas`;
                if (errorCount > 0) {
                    message += ` (${errorCount} errores)`;
                }
                
                showToast(message, importedCount > 0 ? 'success' : 'warning');
                
            } catch (error) {
                showToast(`Error: ${error.message}`, 'error');
            }
        };
        
        reader.readAsText(file);
    });
    
    fileInput.click();
}

// ============================
// FUNCIONALIDADES ADICIONALES
// ============================

/**
 * Genera un número aleatorio
 */
function generateRandomNumber() {
    const randomNum = Math.floor(Math.random() * 100000);
    document.getElementById('number').value = randomNum;
    showToast(`Número generado: ${formatToFiveDigits(randomNum)}`, 'info');
}

/**
 * Muestra/oculta el modal de añadir rápido
 */
function toggleQuickAddModal(show = true) {
    const modal = document.getElementById('quick-add-modal');
    if (show) {
        modal.classList.add('show');
        document.getElementById('quick-numbers').focus();
    } else {
        modal.classList.remove('show');
        document.getElementById('quick-numbers').value = '';
        document.getElementById('quick-amount').value = '5.00';
        document.getElementById('quick-tag').value = 'Rápido';
    }
}

/**
 * Procesa el formulario de añadir rápido
 */
function processQuickAdd() {
    const numbersInput = document.getElementById('quick-numbers').value.trim();
    const amount = parseFloat(document.getElementById('quick-amount').value);
    const tag = document.getElementById('quick-tag').value;
    
    if (!numbersInput) {
        showToast("Introduce al menos un número", 'warning');
        return;
    }
    
    if (isNaN(amount) || amount <= 0) {
        showToast("Importe inválido", 'error');
        return;
    }
    
    // Parsear números (soporta múltiples formatos)
    const numbers = [];
    const parts = numbersInput.split(/[,\s]+/);
    
    for (const part of parts) {
        if (part.includes('-')) {
            // Es un rango
            const [start, end] = part.split('-').map(n => parseInt(n.trim()));
            if (!isNaN(start) && !isNaN(end) && start <= end) {
                for (let i = start; i <= end; i++) {
                    numbers.push(i);
                }
            }
        } else {
            // Es un número individual
            const num = parseInt(part);
            if (!isNaN(num)) {
                numbers.push(num);
            }
        }
    }
    
    // Eliminar duplicados
    const uniqueNumbers = [...new Set(numbers)];
    
    let addedCount = 0;
    let errorCount = 0;
    
    uniqueNumbers.forEach(num => {
        try {
            const formattedNumber = formatToFiveDigits(num);
            
            addBet({
                number: formattedNumber,
                amount: amount,
                tag: tag,
                notes: `Añadido rápidamente el ${new Date().toLocaleDateString()}`
            });
            
            addedCount++;
        } catch (error) {
            errorCount++;
        }
    });
    
    toggleQuickAddModal(false);
    
    let message = `Añadidas ${addedCount} apuestas`;
    if (errorCount > 0) {
        message += ` (${errorCount} números inválidos)`;
    }
    
    showToast(message, addedCount > 0 ? 'success' : 'warning');
}

/**
 * Selecciona/deselecciona todas las apuestas
 */
function toggleSelectAllBets() {
    const checkboxes = document.querySelectorAll('.bet-checkbox');
    const allSelected = checkboxes.length > 0 && Array.from(checkboxes).every(cb => cb.checked);
    
    checkboxes.forEach(checkbox => {
        checkbox.checked = !allSelected;
        const event = new Event('change');
        checkbox.dispatchEvent(event);
    });
    
    showToast(allSelected ? 'Todas deseleccionadas' : 'Todas seleccionadas', 'info');
}

/**
 * Gestiona el cambio de tema
 */
function toggleTheme() {
    const body = document.body;
    const themeToggle = document.getElementById('theme-toggle');
    
    if (body.classList.contains('light-theme')) {
        body.classList.remove('light-theme');
        body.classList.add('dark-theme');
        localStorage.setItem('theme', 'dark');
        themeToggle.setAttribute('aria-label', 'Cambiar a modo claro');
    } else {
        body.classList.remove('dark-theme');
        body.classList.add('light-theme');
        localStorage.setItem('theme', 'light');
        themeToggle.setAttribute('aria-label', 'Cambiar a modo oscuro');
    }
}

/**
 * Inicializa el tema desde localStorage
 */
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    const body = document.body;
    const themeToggle = document.getElementById('theme-toggle');
    
    body.classList.remove('light-theme', 'dark-theme');
    body.classList.add(savedTheme + '-theme');
    
    themeToggle.setAttribute('aria-label', 
        savedTheme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'
    );
}

// ============================
// INICIALIZACIÓN DE LA APLICACIÓN
// ============================

/**
 * Inicializa la aplicación
 */
function initApp() {
    // Inicializar tema
    initTheme();
    
    // Cargar datos
    loadBetsFromStorage();
    
    // Renderizar UI
    renderBetsTable();
    updateStats();
    updateHeaderStats();
    renderPrizesTable();
    
    // Configurar event listeners del formulario
    const betForm = document.getElementById('bet-form');
    betForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        try {
            const rawNumber = document.getElementById('number').value;
            const amount = parseFloat(document.getElementById('amount').value);
            const tag = document.getElementById('tag').value;
            const notes = document.getElementById('notes').value.trim();
            
            // Validaciones
            if (!rawNumber || isNaN(rawNumber)) {
                throw new Error("Número inválido");
            }
            
            if (isNaN(amount) || amount <= 0) {
                throw new Error("Importe inválido");
            }
            
            const formattedNumber = formatToFiveDigits(rawNumber);
            
            const betData = {
                number: formattedNumber,
                amount: amount,
                tag: tag || undefined,
                notes: notes || undefined
            };
            
            if (editingId) {
                updateBet(editingId, betData);
                cancelEdit();
            } else {
                addBet(betData);
                betForm.reset();
                document.getElementById('tag').value = '';
            }
            
        } catch (error) {
            showToast(error.message, 'error');
        }
    });
    
    // Botones de incremento/decremento
    document.getElementById('increment-number').addEventListener('click', () => {
        const input = document.getElementById('number');
        let value = parseInt(input.value) || 0;
        if (value < 99999) {
            input.value = value + 1;
        }
    });
    
    document.getElementById('decrement-number').addEventListener('click', () => {
        const input = document.getElementById('number');
        let value = parseInt(input.value) || 0;
        if (value > 0) {
            input.value = value - 1;
        }
    });
    
    // Generar número aleatorio
    document.getElementById('generate-number').addEventListener('click', generateRandomNumber);
    
    // Limpiar formulario
    document.getElementById('clear-form').addEventListener('click', cancelEdit);
    
    // Añadir rápido
    document.getElementById('quick-add-btn').addEventListener('click', () => toggleQuickAddModal(true));
    
    // Modal de añadir rápido
    document.getElementById('quick-add-confirm').addEventListener('click', processQuickAdd);
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', () => toggleQuickAddModal(false));
    });
    
    // Cerrar modal al hacer click fuera
    document.getElementById('quick-add-modal').addEventListener('click', (e) => {
        if (e.target.id === 'quick-add-modal') {
            toggleQuickAddModal(false);
        }
    });
    
    // Exportar/Importar
    document.getElementById('export-csv').addEventListener('click', exportToCSV);
    document.getElementById('export-excel').addEventListener('click', exportToExcel);
    document.getElementById('import-csv').addEventListener('click', importFromCSV);
    document.getElementById('delete-all').addEventListener('click', deleteAllBets);
    
    // Seleccionar todas las apuestas
    document.getElementById('select-all').addEventListener('click', toggleSelectAllBets);
    document.getElementById('delete-selected').addEventListener('click', deleteSelectedBets);
    
    // Actualizar estadísticas
    document.getElementById('refresh-stats').addEventListener('click', () => {
        updateStats();
        showToast("Estadísticas actualizadas", 'info');
    });
    
    // Cambiar tema
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    
    // Acciones rápidas
    document.querySelectorAll('[data-action="scroll-to-form"]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
            document.getElementById('number').focus();
        });
    });
    
    document.querySelectorAll('[data-action="scroll-to-stats"]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.getElementById('stats-section').scrollIntoView({ behavior: 'smooth' });
        });
    });
    
    document.querySelectorAll('[data-action="scroll-to-table"]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelector('.card:last-child').scrollIntoView({ behavior: 'smooth' });
        });
    });
    
    document.querySelectorAll('[data-action="export-data"]').forEach(btn => {
        btn.addEventListener('click', exportToCSV);
    });
    
    document.querySelectorAll('[data-action="generate-random"]').forEach(btn => {
        btn.addEventListener('click', generateRandomNumber);
    });
    
    // Añadir primera apuesta
    document.getElementById('add-first-bet').addEventListener('click', () => {
        document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
        document.getElementById('number').focus();
    });
    
    // Mostrar mensaje de bienvenida
    setTimeout(() => {
        if (bets.length === 0) {
            showToast("¡Bienvenido! Añade tu primera apuesta para empezar.", 'info', 8000);
        } else {
            showToast(`Cargadas ${bets.length} apuestas desde tu dispositivo`, 'success');
        }
    }, 1000);
    
    // Prevenir zoom en iOS
    document.addEventListener('touchstart', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
            e.target.style.fontSize = '16px';
        }
    }, { passive: true });
}

// Iniciar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', initApp);