/**
 * DASHBOARD VIEW
 * Overview with KPIs, charts, and quick stats
 * FSSC 22000 v6 Food Traceability Tool
 */

const DashboardView = (function() {
    'use strict';

    function render() {
        const batches = DataStore.getAll('batches');
        const qualityTests = DataStore.getAll('qualityTests');
        const suppliers = DataStore.getAll('suppliers');
        const capa = DataStore.getAll('capa');
        const training = DataStore.getAll('trainingRecords');

        // Calculate KPIs
        const totalBatches = batches.length;
        const conformeTests = qualityTests.filter(t => t.status === 'Conforme').length;
        const qualityRate = qualityTests.length > 0 ? Math.round((conformeTests / qualityTests.length) * 100) : 0;
        const activeSuppliers = suppliers.filter(s => s.status === 'Approuvé').length;
        const openCapa = capa.filter(c => c.status === 'Ouvert').length;
        const validTraining = training.filter(t => t.status === 'Valide').length;
        const trainingRate = training.length > 0 ? Math.round((validTraining / training.length) * 100) : 0;

        return `
            <div class=\"dashboard-view\">
                <h2 class=\"section-title\"><i class=\"fas fa-chart-line\"></i> Tableau de Bord</h2>

                <!-- KPI Grid -->
                <div class=\"kpi-grid\">
                    <div class=\"kpi-card\">
                        <div class=\"kpi-icon blue\"><i class=\"fas fa-boxes\"></i></div>
                        <div class=\"kpi-info\">
                            <h4>${totalBatches}</h4>
                            <p>Lots Produits</p>
                            <span class=\"kpi-trend up\"><i class=\"fas fa-arrow-up\"></i> +2 cette semaine</span>
                        </div>
                    </div>
                    <div class=\"kpi-card\">
                        <div class=\"kpi-icon green\"><i class=\"fas fa-check-circle\"></i></div>
                        <div class=\"kpi-info\">
                            <h4>${qualityRate}%</h4>
                            <p>Taux Conformité QC</p>
                            <span class=\"kpi-trend ${qualityRate >= 95 ? 'up' : 'down'}\"><i class=\"fas fa-${qualityRate >= 95 ? 'arrow-up' : 'arrow-down'}\"></i> Objectif: 95%</span>
                        </div>
                    </div>
                    <div class=\"kpi-card\">
                        <div class=\"kpi-icon purple\"><i class=\"fas fa-truck\"></i></div>
                        <div class=\"kpi-info\">
                            <h4>${activeSuppliers}</h4>
                            <p>Fournisseurs Actifs</p>
                            <span class=\"kpi-trend up\"><i class=\"fas fa-check\"></i> Sur ${suppliers.length} évalués</span>
                        </div>
                    </div>
                    <div class=\"kpi-card\">
                        <div class=\"kpi-icon orange\"><i class=\"fas fa-exclamation-triangle\"></i></div>
                        <div class=\"kpi-info\">
                            <h4>${openCapa}</h4>
                            <p>CAPA Ouvertes</p>
                            <span class=\"kpi-trend ${openCapa > 3 ? 'down' : 'up'}\"><i class=\"fas fa-${openCapa > 3 ? 'arrow-up' : 'arrow-down'}\"></i> En cours de traitement</span>
                        </div>
                    </div>
                    <div class=\"kpi-card\">
                        <div class=\"kpi-icon green\"><i class=\"fas fa-user-graduate\"></i></div>
                        <div class=\"kpi-info\">
                            <h4>${trainingRate}%</h4>
                            <p>Formations Validées</p>
                            <span class=\"kpi-trend up\"><i class=\"fas fa-check\"></i> À jour</span>
                        </div>
                    </div>
                </div>

                <!-- Charts Row -->
                <div class=\"card mb-0\" style=\"margin-bottom: 20px;\">
                    <div class=\"card-header\"><h3><i class=\"fas fa-chart-bar\"></i> Analyses</h3></div>
                    <div class=\"card-body\" style=\"display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px;\">
                        <div>
                            <h4 style=\"font-size: 0.95rem; color: var(--primary-dark); margin-bottom: 12px; text-align: center;\">Taux de conformité QC par lot</h4>
                            <div class=\"chart-container\"><canvas id=\"qualityChart\"></canvas></div>
                        </div>
                        <div>
                            <h4 style=\"font-size: 0.95rem; color: var(--primary-dark); margin-bottom: 12px; text-align: center;\">Statut des CAPA</h4>
                            <div class=\"chart-container\"><canvas id=\"capaChart\"></canvas></div>
                        </div>
                        <div>
                            <h4 style=\"font-size: 0.95rem; color: var(--primary-dark); margin-bottom: 12px; text-align: center;\">Scores fournisseurs</h4>
                            <div class=\"chart-container\"><canvas id=\"supplierChart\"></canvas></div>
                        </div>
                    </div>
                </div>

                <!-- Bottom Row -->
                <div style=\"display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 20px; margin-top: 20px;\">
                    <!-- Recent Activity -->
                    <div class=\"card\">
                        <div class=\"card-header\"><h3><i class=\"fas fa-clock\"></i> Activité Récente</h3></div>
                        <div class=\"card-body\" style=\"padding: 0; max-height: 320px; overflow-y: auto;\">
                            <div class=\"timeline\" style=\"padding: 20px 20px 20px 40px;\">
                                <div class=\"timeline-item success\">
                                    <strong>QC-007</strong> - Test pH non-conforme sur LOT-2024-005
                                    <br><small style=\"color: var(--gray);\">${app.formatDateTime('2024-01-22 10:30')}</small>
                                </div>
                                <div class=\"timeline-item success\">
                                    <strong>LOG-005</strong> - Déviation pasteurisation traitée
                                    <br><small style=\"color: var(--gray);\">${app.formatDateTime('2024-01-20 09:15')}</small>
                                </div>
                                <div class=\"timeline-item warning\">
                                    <strong>FOR-002</strong> - Formation Sophie Petit à renouveler
                                    <br><small style=\"color: var(--gray);\">${app.formatDateTime('2024-01-18 08:00')}</small>
                                </div>
                                <div class=\"timeline-item success\">
                                    <strong>F-005</strong> - Audit Transport Froid validé (80%)
                                    <br><small style=\"color: var(--gray);\">${app.formatDateTime('2024-01-05 14:00')}</small>
                                </div>
                                <div class=\"timeline-item danger\">
                                    <strong>NC-2024-004</strong> - Livraison hors température
                                    <br><small style=\"color: var(--gray);\">${app.formatDateTime('2024-01-10 07:30')}</small>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Quick Actions -->
                    <div class=\"card\">
                        <div class=\"card-header\"><h3><i class=\"fas fa-bolt\"></i> Actions Rapides</h3></div>
                        <div class=\"card-body\" style=\"display: grid; grid-template-columns: 1fr 1fr; gap: 12px;\">
                            <button class=\"btn btn-primary\" onclick=\"app.loadView('traceability')\">
                                <i class=\"fas fa-plus\"></i> Nouveau Lot
                            </button>
                            <button class=\"btn btn-secondary\" onclick=\"app.loadView('quality')\">
                                <i class=\"fas fa-flask\"></i> Nouveau Test
                            </button>
                            <button class=\"btn btn-primary\" onclick=\"app.loadView('capa')\">
                                <i class=\"fas fa-exclamation-circle\"></i> Nouvelle NC
                            </button>
                            <button class=\"btn btn-secondary\" onclick=\"app.loadView('training')\">
                                <i class=\"fas fa-user-plus\"></i> Nouvelle Formation
                            </button>
                            <button class=\"btn btn-outline\" style=\"color: var(--dark); border-color: var(--gray-light);\" onclick=\"app.exportAllData()\">
                                <i class=\"fas fa-download\"></i> Exporter
                            </button>
                            <button class=\"btn btn-outline\" style=\"color: var(--dark); border-color: var(--gray-light);\" onclick=\"window.print()\">
                                <i class=\"fas fa-print\"></i> Imprimer
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function init() {
        renderQualityChart();
        renderCapaChart();
        renderSupplierChart();
    }

    function renderQualityChart() {
        const batches = DataStore.getAll('batches');
        const qualityTests = DataStore.getAll('qualityTests');

        // Group by batch
        const batchData = {};
        batches.forEach(b => {
            const tests = qualityTests.filter(q => q.batchId === b.id);
            const conforme = tests.filter(t => t.status === 'Conforme').length;
            const rate = tests.length > 0 ? Math.round((conforme / tests.length) * 100) : 0;
            batchData[b.id] = rate;
        });

        const ctx = document.getElementById('qualityChart');
        if (!ctx) return;

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(batchData),
                datasets: [{
                    label: '% Conformité',
                    data: Object.values(batchData),
                    backgroundColor: Object.values(batchData).map(v => v >= 95 ? '#27ae60' : v >= 80 ? '#f39c12' : '#e74c3c'),
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, max: 100, ticks: { callback: v => v + '%' } }
                }
            }
        });
    }

    function renderCapaChart() {
        const capa = DataStore.getAll('capa');
        const counts = { 'Ouvert': 0, 'Clôturé': 0 };
        capa.forEach(c => { if (counts[c.status] !== undefined) counts[c.status]++; });

        const ctx = document.getElementById('capaChart');
        if (!ctx) return;

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(counts),
                datasets: [{
                    data: Object.values(counts),
                    backgroundColor: ['#f39c12', '#27ae60'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } }
            }
        });
    }

    function renderSupplierChart() {
        const suppliers = DataStore.getAll('suppliers');

        const ctx = document.getElementById('supplierChart');
        if (!ctx) return;

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: suppliers.map(s => s.name),
                datasets: [{
                    label: 'Score Audit',
                    data: suppliers.map(s => s.score),
                    backgroundColor: suppliers.map(s => s.score >= 85 ? '#27ae60' : s.score >= 75 ? '#f39c12' : '#e74c3c'),
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: { legend: { display: false } },
                scales: {
                    x: { min: 0, max: 100, ticks: { callback: v => v + '%' } }
                }
            }
        });
    }

    return { render, init };
})();
