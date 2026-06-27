/**
 * QUALITY VIEW
 * Quality control tests and analytics
 * FSSC 22000 v6 Food Traceability Tool
 */

const QualityView = (function() {
    'use strict';

    function render() {
        const tests = DataStore.getAll('qualityTests');

        const conformeCount = tests.filter(t => t.status === 'Conforme').length;
        const nonConformeCount = tests.filter(t => t.status === 'Non-conforme').length;
        const conformeRate = tests.length > 0 ? Math.round((conformeCount / tests.length) * 100) : 0;

        return `
            <div class=\"quality-view\">
                <div class=\"flex flex-between flex-wrap\" style=\"margin-bottom: 20px; align-items: center;\">
                    <h2 class=\"section-title mb-0\"><i class=\"fas fa-flask\"></i> Controle Qualite</h2>
                    <button class=\"btn btn-primary\" onclick=\"QualityView.openAddTestModal()\">
                        <i class=\"fas fa-plus\"></i> Nouveau Test
                    </button>
                </div>

                <!-- Stats Row -->
                <div class=\"kpi-grid\" style=\"margin-bottom: 20px;\">
                    <div class=\"kpi-card\">
                        <div class=\"kpi-icon blue\"><i class=\"fas fa-vials\"></i></div>
                        <div class=\"kpi-info\"><h4>${tests.length}</h4><p>Tests Realises</p></div>
                    </div>
                    <div class=\"kpi-card\">
                        <div class=\"kpi-icon green\"><i class=\"fas fa-check\"></i></div>
                        <div class=\"kpi-info\"><h4>${conformeCount}</h4><p>Conformes</p></div>
                    </div>
                    <div class=\"kpi-card\">
                        <div class=\"kpi-icon red\"><i class=\"fas fa-times\"></i></div>
                        <div class=\"kpi-info\"><h4>${nonConformeCount}</h4><p>Non-conformes</p></div>
                    </div>
                    <div class=\"kpi-card\">
                        <div class=\"kpi-icon ${conformeRate >= 95 ? 'green' : 'orange'}\"><i class=\"fas fa-percentage\"></i></div>
                        <div class=\"kpi-info\"><h4>${conformeRate}%</h4><p>Taux de Conformite</p></div>
                    </div>
                </div>

                <!-- Filters -->
                <div class=\"card\" style=\"margin-bottom: 20px;\">
                    <div class=\"card-body\" style=\"padding: 16px 22px;\">
                        <div class=\"filters-bar\" style=\"margin-bottom: 0;\">
                            <div class=\"form-group\" style=\"flex: 2; min-width: 200px;\">
                                <label style=\"font-size: 0.8rem; margin-bottom: 4px;\">Rechercher</label>
                                <input type=\"text\" id=\"qcSearch\" class=\"form-control\" placeholder=\"Lot, parametre, analyste...\" onkeyup=\"QualityView.filterTests()\">
                            </div>
                            <div class=\"form-group\" style=\"min-width: 150px;\">
                                <label style=\"font-size: 0.8rem; margin-bottom: 4px;\">Statut</label>
                                <select id=\"qcStatusFilter\" class=\"form-control\" onchange=\"QualityView.filterTests()\">
                                    <option value=\"\">Tous</option>
                                    <option value=\"Conforme\">Conforme</option>
                                    <option value=\"Non-conforme\">Non-conforme</option>
                                </select>
                            </div>
                            <div class=\"form-group\" style=\"min-width: 150px;\">
                                <label style=\"font-size: 0.8rem; margin-bottom: 4px;\">Type</label>
                                <select id=\"qcTypeFilter\" class=\"form-control\" onchange=\"QualityView.filterTests()\">
                                    <option value=\"\">Tous</option>
                                    <option value=\"Microbiologie\">Microbiologie</option>
                                    <option value=\"Physico-chimique\">Physico-chimique</option>
                                </select>
                            </div>
                            <div class=\"form-group\" style=\"min-width: 120px; margin-bottom: 0; align-self: flex-end;\">
                                <button class=\"btn btn-outline\" style=\"color: var(--dark); border-color: var(--gray-light); width: 100%;\" onclick=\"DataStore.downloadCSV('qualityTests', 'tests_qualite.csv')\">
                                    <i class=\"fas fa-download\"></i> CSV
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Tests Table -->
                <div class=\"card\">
                    <div class=\"card-header\"><h3>Resultats des Tests</h3></div>
                    <div class=\"card-body\" style=\"padding: 0;\">
                        <div class=\"table-responsive\">
                            <table class=\"data-table\" id=\"qcTable\">
                                <thead>
                                    <tr>
                                        <th>ID Test</th><th>Lot</th><th>Type</th><th>Parametre</th>
                                        <th>Resultat</th><th>Limite</th><th>Statut</th><th>Date</th><th>Analyste</th><th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${tests.map(t => renderTestRow(t)).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderTestRow(test) {
        const alertClass = test.status === 'Non-conforme' ? 'alert-row' : '';
        return `
            <tr class=\"${alertClass}\" data-id=\"${test.id}\" data-batch=\"${test.batchId}\" data-status=\"${test.status}\" data-type=\"${test.type}\" data-analyst=\"${app.escapeHtml(test.analyst)}\">
                <td><strong>${test.id}</strong></td>
                <td>${test.batchId}</td>
                <td>${test.type}</td>
                <td>${app.escapeHtml(test.parameter)}</td>
                <td><strong>${app.escapeHtml(test.result)}</strong></td>
                <td>${app.escapeHtml(test.limit)}</td>
                <td>${app.getStatusBadge(test.status)}</td>
                <td>${app.formatDate(test.date)}</td>
                <td>${app.escapeHtml(test.analyst)}</td>
                <td>
                    <button class=\"btn btn-sm btn-secondary\" onclick=\"QualityView.editTest('${test.id}')\"><i class=\"fas fa-edit\"></i></button>
                    <button class=\"btn btn-sm btn-danger\" onclick=\"QualityView.deleteTest('${test.id}')\"><i class=\"fas fa-trash\"></i></button>
                </td>
            </tr>
        `;
    }

    function init() {}

    function filterTests() {
        const search = document.getElementById('qcSearch').value.toLowerCase();
        const status = document.getElementById('qcStatusFilter').value;
        const type = document.getElementById('qcTypeFilter').value;

        document.querySelectorAll('#qcTable tbody tr').forEach(row => {
            const matchesSearch = (
                row.dataset.id.toLowerCase().includes(search) ||
                row.dataset.batch.toLowerCase().includes(search) ||
                row.dataset.analyst.toLowerCase().includes(search)
            );
            const matchesStatus = !status || row.dataset.status === status;
            const matchesType = !type || row.dataset.type === type;
            row.style.display = (matchesSearch && matchesStatus && matchesType) ? '' : 'none';
        });
    }

    function openAddTestModal() {
        const batches = DataStore.getAll('batches');
        const batchOptions = batches.map(b => `<option value=\"${b.id}\">${b.id} - ${app.escapeHtml(b.product)}</option>`).join('');

        const content = `
            <form id=\"testForm\" onsubmit=\"event.preventDefault(); QualityView.saveTest();\">
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>Lot concerne</label>
                        <select class=\"form-control\" id=\"testBatchId\" required>
                            <option value=\"\">Selectionner...</option>
                            ${batchOptions}
                        </select>
                    </div>
                    <div class=\"form-group\">
                        <label>Type de test</label>
                        <select class=\"form-control\" id=\"testType\" required>
                            <option value=\"Microbiologie\">Microbiologie</option>
                            <option value=\"Physico-chimique\">Physico-chimique</option>
                            <option value=\"Sensoriel\">Sensoriel</option>
                        </select>
                    </div>
                </div>
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>Parametre</label>
                        <input type=\"text\" class=\"form-control\" id=\"testParameter\" required placeholder=\"Ex: E. coli, pH, TMA...\">
                    </div>
                    <div class=\"form-group\">
                        <label>Resultat</label>
                        <input type=\"text\" class=\"form-control\" id=\"testResult\" required placeholder=\"Ex: <10 UFC/g, 4.45...\">
                    </div>
                    <div class=\"form-group\">
                        <label>Limite specifiee</label>
                        <input type=\"text\" class=\"form-control\" id=\"testLimit\" required placeholder=\"Ex: <10 UFC/g, 4.2-4.6\">
                    </div>
                </div>
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>Statut</label>
                        <select class=\"form-control\" id=\"testStatus\" required>
                            <option value=\"Conforme\">Conforme</option>
                            <option value=\"Non-conforme\">Non-conforme</option>
                        </select>
                    </div>
                    <div class=\"form-group\">
                        <label>Date du test</label>
                        <input type=\"date\" class=\"form-control\" id=\"testDate\" required value=\"${new Date().toISOString().slice(0,10)}\">
                    </div>
                    <div class=\"form-group\">
                        <label>Analyste</label>
                        <input type=\"text\" class=\"form-control\" id=\"testAnalyst\" required placeholder=\"Nom de l'analyste\">
                    </div>
                </div>
            </form>
        `;

        app.openModal('Nouveau Test Qualite', content, () => QualityView.saveTest());
    }

    function saveTest() {
        const batchId = document.getElementById('testBatchId').value;
        const type = document.getElementById('testType').value;
        const parameter = document.getElementById('testParameter').value.trim();
        const result = document.getElementById('testResult').value.trim();
        const limit = document.getElementById('testLimit').value.trim();
        const status = document.getElementById('testStatus').value;
        const date = document.getElementById('testDate').value;
        const analyst = document.getElementById('testAnalyst').value.trim();

        if (!batchId || !parameter || !result || !limit || !date || !analyst) {
            app.showToast('Veuillez remplir tous les champs', 'warning');
            return false;
        }

        DataStore.addItem('qualityTests', {
            id: DataStore.generateId('QC'),
            batchId, type, parameter, result, limit, status, date, analyst
        });

        app.showToast(status === 'Non-conforme' ? 'Test enregistre - NON-CONFORME detectee' : 'Test qualite enregistre', status === 'Non-conforme' ? 'error' : 'success');
        app.loadView('quality');
        return true;
    }

    function editTest(testId) {
        const test = DataStore.getById('qualityTests', testId);
        if (!test) return;

        const batches = DataStore.getAll('batches');
        const batchOptions = batches.map(b => `<option value=\"${b.id}\" ${b.id === test.batchId ? 'selected' : ''}>${b.id} - ${app.escapeHtml(b.product)}</option>`).join('');

        const content = `
            <form id=\"testEditForm\" onsubmit=\"event.preventDefault(); QualityView.updateTest('${testId}');\">
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>Lot concerne</label>
                        <select class=\"form-control\" id=\"editTestBatchId\" required>
                            ${batchOptions}
                        </select>
                    </div>
                    <div class=\"form-group\">
                        <label>Type de test</label>
                        <select class=\"form-control\" id=\"editTestType\" required>
                            <option value=\"Microbiologie\" ${test.type === 'Microbiologie' ? 'selected' : ''}>Microbiologie</option>
                            <option value=\"Physico-chimique\" ${test.type === 'Physico-chimique' ? 'selected' : ''}>Physico-chimique</option>
                            <option value=\"Sensoriel\" ${test.type === 'Sensoriel' ? 'selected' : ''}>Sensoriel</option>
                        </select>
                    </div>
                </div>
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>Parametre</label>
                        <input type=\"text\" class=\"form-control\" id=\"editTestParameter\" value=\"${app.escapeHtml(test.parameter)}\" required>
                    </div>
                    <div class=\"form-group\">
                        <label>Resultat</label>
                        <input type=\"text\" class=\"form-control\" id=\"editTestResult\" value=\"${app.escapeHtml(test.result)}\" required>
                    </div>
                    <div class=\"form-group\">
                        <label>Limite specifiee</label>
                        <input type=\"text\" class=\"form-control\" id=\"editTestLimit\" value=\"${app.escapeHtml(test.limit)}\" required>
                    </div>
                </div>
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>Statut</label>
                        <select class=\"form-control\" id=\"editTestStatus\" required>
                            <option value=\"Conforme\" ${test.status === 'Conforme' ? 'selected' : ''}>Conforme</option>
                            <option value=\"Non-conforme\" ${test.status === 'Non-conforme' ? 'selected' : ''}>Non-conforme</option>
                        </select>
                    </div>
                    <div class=\"form-group\">
                        <label>Date</label>
                        <input type=\"date\" class=\"form-control\" id=\"editTestDate\" value=\"${test.date}\" required>
                    </div>
                    <div class=\"form-group\">
                        <label>Analyste</label>
                        <input type=\"text\" class=\"form-control\" id=\"editTestAnalyst\" value=\"${app.escapeHtml(test.analyst)}\" required>
                    </div>
                </div>
            </form>
        `;

        app.openModal('Modifier le Test', content, () => QualityView.updateTest(testId));
    }

    function updateTest(testId) {
        const batchId = document.getElementById('editTestBatchId').value;
        const type = document.getElementById('editTestType').value;
        const parameter = document.getElementById('editTestParameter').value.trim();
        const result = document.getElementById('editTestResult').value.trim();
        const limit = document.getElementById('editTestLimit').value.trim();
        const status = document.getElementById('editTestStatus').value;
        const date = document.getElementById('editTestDate').value;
        const analyst = document.getElementById('editTestAnalyst').value.trim();

        if (!batchId || !parameter || !result || !limit || !date || !analyst) {
            app.showToast('Veuillez remplir tous les champs', 'warning');
            return false;
        }

        DataStore.updateItem('qualityTests', testId, { batchId, type, parameter, result, limit, status, date, analyst });
        app.showToast('Test mis a jour', 'success');
        app.loadView('quality');
        return true;
    }

    function deleteTest(testId) {
        if (confirm('Supprimer ce test ?')) {
            DataStore.deleteItem('qualityTests', testId);
            app.showToast('Test supprime', 'warning');
            app.loadView('quality');
        }
    }

    return {
        render, init, filterTests, openAddTestModal, saveTest, editTest, updateTest, deleteTest
    };
})();
