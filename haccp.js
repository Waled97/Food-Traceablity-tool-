/**
 * HACCP VIEW
 * HACCP/CCP/OPRP monitoring and deviation tracking
 * FSSC 22000 v6 Food Traceability Tool
 */

const HaccpView = (function() {
    'use strict';

    function render() {
        const points = DataStore.getAll('haccpPoints');
        const logs = DataStore.getAll('haccpLogs');

        const activeCCP = points.filter(p => p.type === 'CCP' && p.status === 'Actif').length;
        const activeOPRP = points.filter(p => p.type === 'OPRP' && p.status === 'Actif').length;
        const deviations = logs.filter(l => l.result === 'Non-conforme').length;

        return `
            <div class=\"haccp-view\">
                <h2 class=\"section-title\"><i class=\"fas fa-shield-alt\"></i> HACCP / CCP / OPRP</h2>

                <!-- KPIs -->
                <div class=\"kpi-grid\" style=\"margin-bottom: 20px;\">
                    <div class=\"kpi-card\">
                        <div class=\"kpi-icon blue\"><i class=\"fas fa-bullseye\"></i></div>
                        <div class=\"kpi-info\">
                            <h4>${activeCCP}</h4>
                            <p>CCP Actifs</p>
                        </div>
                    </div>
                    <div class=\"kpi-card\">
                        <div class=\"kpi-icon green\"><i class=\"fas fa-shield-alt\"></i></div>
                        <div class=\"kpi-info\">
                            <h4>${activeOPRP}</h4>
                            <p>OPRP Actifs</p>
                        </div>
                    </div>
                    <div class=\"kpi-card\">
                        <div class=\"kpi-icon red\"><i class=\"fas fa-exclamation-circle\"></i></div>
                        <div class=\"kpi-info\">
                            <h4>${deviations}</h4>
                            <p>Deviations detectees</p>
                        </div>
                    </div>
                </div>

                <!-- CCP / OPRP Table -->
                <div class=\"card\" style=\"margin-bottom: 20px;\">
                    <div class=\"card-header flex flex-between flex-wrap\" style=\"gap: 12px;\">
                        <h3><i class=\"fas fa-list-check\"></i> Points de Controle</h3>
                        <button class=\"btn btn-primary btn-sm\" onclick=\"HaccpView.openAddPointModal()\">
                            <i class=\"fas fa-plus\"></i> Ajouter un point
                        </button>
                    </div>
                    <div class=\"card-body\" style=\"padding: 0;\">
                        <div class=\"table-responsive\">
                            <table class=\"data-table\" id=\"haccpPointsTable\">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Nom</th>
                                        <th>Type</th>
                                        <th>Limite Critique</th>
                                        <th>Surveillance</th>
                                        <th>Frequence</th>
                                        <th>Responsable</th>
                                        <th>Dernier controle</th>
                                        <th>Statut</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${points.map(p => renderPointRow(p)).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <!-- Monitoring Logs -->
                <div class=\"card\">
                    <div class=\"card-header flex flex-between flex-wrap\" style=\"gap: 12px;\">
                        <h3><i class=\"fas fa-clipboard-list\"></i> Enregistrements de Surveillance</h3>
                        <button class=\"btn btn-secondary btn-sm\" onclick=\"HaccpView.openAddLogModal()\">
                            <i class=\"fas fa-plus\"></i> Nouvel enregistrement
                        </button>
                    </div>
                    <div class=\"card-body\" style=\"padding: 0; max-height: 400px; overflow-y: auto;\">
                        <div class=\"table-responsive\">
                            <table class=\"data-table\" id=\"haccpLogsTable\">
                                <thead style=\"position: sticky; top: 0; background: #f8f9fa; z-index: 1;\">
                                    <tr>
                                        <th>ID Log</th>
                                        <th>Point</th>
                                        <th>Date/Heure</th>
                                        <th>Valeur mesuree</th>
                                        <th>Resultat</th>
                                        <th>Action corrective</th>
                                        <th>Operateur</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${logs.slice().reverse().map(l => renderLogRow(l)).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderPointRow(point) {
        return `
            <tr data-id=\"${point.id}\">
                <td><strong>${point.id}</strong></td>
                <td>${app.escapeHtml(point.name)}</td>
                <td><span class=\"badge ${point.type === 'CCP' ? 'badge-danger' : 'badge-info'}\">${point.type}</span></td>
                <td>${app.escapeHtml(point.criticalLimit)}</td>
                <td>${app.escapeHtml(point.monitoring)}</td>
                <td>${app.escapeHtml(point.frequency)}</td>
                <td>${app.escapeHtml(point.responsible)}</td>
                <td>${app.formatDate(point.lastCheck)}</td>
                <td>${app.getStatusBadge(point.status)}</td>
                <td>
                    <button class=\"btn btn-sm btn-secondary\" onclick=\"HaccpView.editPoint('${point.id}')\"><i class=\"fas fa-edit\"></i></button>
                    <button class=\"btn btn-sm btn-danger\" onclick=\"HaccpView.deletePoint('${point.id}')\"><i class=\"fas fa-trash\"></i></button>
                </td>
            </tr>
        `;
    }

    function renderLogRow(log) {
        const alertClass = log.result === 'Non-conforme' ? 'alert-row' : '';
        return `
            <tr class=\"${alertClass}\" data-id=\"${log.id}\">
                <td>${log.id}</td>
                <td><strong>${log.ccpId}</strong></td>
                <td>${app.formatDateTime(log.date)}</td>
                <td><strong>${app.escapeHtml(log.value)}</strong></td>
                <td>${app.getStatusBadge(log.result)}</td>
                <td>${app.escapeHtml(log.action)}</td>
                <td>${app.escapeHtml(log.operator)}</td>
                <td>
                    <button class=\"btn btn-sm btn-secondary\" onclick=\"HaccpView.editLog('${log.id}')\"><i class=\"fas fa-edit\"></i></button>
                    <button class=\"btn btn-sm btn-danger\" onclick=\"HaccpView.deleteLog('${log.id}')\"><i class=\"fas fa-trash\"></i></button>
                </td>
            </tr>
        `;
    }

    function init() {}

    function openAddPointModal() {
        const content = `
            <form id=\"pointForm\" onsubmit=\"event.preventDefault(); HaccpView.savePoint();\">
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>ID Point</label>
                        <input type=\"text\" class=\"form-control\" id=\"pointId\" required placeholder=\"Ex: CCP-04\">
                    </div>
                    <div class=\"form-group\">
                        <label>Nom</label>
                        <input type=\"text\" class=\"form-control\" id=\"pointName\" required placeholder=\"Ex: Sechage thermique\">
                    </div>
                    <div class=\"form-group\">
                        <label>Type</label>
                        <select class=\"form-control\" id=\"pointType\" required>
                            <option value=\"CCP\">CCP (Point Critique)</option>
                            <option value=\"OPRP\">OPRP (Programme Prerequis)</option>
                        </select>
                    </div>
                </div>
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>Limite Critique</label>
                        <input type=\"text\" class=\"form-control\" id=\"pointLimit\" required placeholder=\"Ex: T > 85C / 30min\">
                    </div>
                    <div class=\"form-group\">
                        <label>Mode de surveillance</label>
                        <input type=\"text\" class=\"form-control\" id=\"pointMonitoring\" required placeholder=\"Ex: Temperature continue\">
                    </div>
                    <div class=\"form-group\">
                        <label>Frequence</label>
                        <input type=\"text\" class=\"form-control\" id=\"pointFrequency\" required placeholder=\"Ex: Chaque lot\">
                    </div>
                </div>
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>Responsable</label>
                        <input type=\"text\" class=\"form-control\" id=\"pointResponsible\" required placeholder=\"Nom du responsable\">
                    </div>
                    <div class=\"form-group\">
                        <label>Dernier controle</label>
                        <input type=\"date\" class=\"form-control\" id=\"pointLastCheck\" required value=\"${new Date().toISOString().slice(0,10)}\">
                    </div>
                    <div class=\"form-group\">
                        <label>Statut</label>
                        <select class=\"form-control\" id=\"pointStatus\" required>
                            <option value=\"Actif\">Actif</option>
                            <option value=\"Inactif\">Inactif</option>
                        </select>
                    </div>
                </div>
            </form>
        `;

        app.openModal('Nouveau Point de Controle', content, () => HaccpView.savePoint());
    }

    function savePoint() {
        const id = document.getElementById('pointId').value.trim();
        const name = document.getElementById('pointName').value.trim();
        const type = document.getElementById('pointType').value;
        const criticalLimit = document.getElementById('pointLimit').value.trim();
        const monitoring = document.getElementById('pointMonitoring').value.trim();
        const frequency = document.getElementById('pointFrequency').value.trim();
        const responsible = document.getElementById('pointResponsible').value.trim();
        const lastCheck = document.getElementById('pointLastCheck').value;
        const status = document.getElementById('pointStatus').value;

        if (!id || !name || !criticalLimit || !monitoring || !frequency || !responsible || !lastCheck) {
            app.showToast('Veuillez remplir tous les champs', 'warning');
            return false;
        }

        const existing = DataStore.getById('haccpPoints', id);
        if (existing) {
            app.showToast('Cet ID existe deja', 'error');
            return false;
        }

        DataStore.addItem('haccpPoints', {
            id, name, type, criticalLimit, monitoring, frequency, responsible, lastCheck, status
        });

        app.showToast('Point de controle ajoute', 'success');
        app.loadView('haccp');
        return true;
    }

    function editPoint(pointId) {
        const point = DataStore.getById('haccpPoints', pointId);
        if (!point) return;

        const content = `
            <form id=\"pointEditForm\" onsubmit=\"event.preventDefault(); HaccpView.updatePoint('${pointId}');\">
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>ID (non modifiable)</label>
                        <input type=\"text\" class=\"form-control\" value=\"${point.id}\" disabled>
                    </div>
                    <div class=\"form-group\">
                        <label>Nom</label>
                        <input type=\"text\" class=\"form-control\" id=\"editPointName\" value=\"${app.escapeHtml(point.name)}\" required>
                    </div>
                    <div class=\"form-group\">
                        <label>Type</label>
                        <select class=\"form-control\" id=\"editPointType\" required>
                            <option value=\"CCP\" ${point.type === 'CCP' ? 'selected' : ''}>CCP</option>
                            <option value=\"OPRP\" ${point.type === 'OPRP' ? 'selected' : ''}>OPRP</option>
                        </select>
                    </div>
                </div>
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>Limite Critique</label>
                        <input type=\"text\" class=\"form-control\" id=\"editPointLimit\" value=\"${app.escapeHtml(point.criticalLimit)}\" required>
                    </div>
                    <div class=\"form-group\">
                        <label>Surveillance</label>
                        <input type=\"text\" class=\"form-control\" id=\"editPointMonitoring\" value=\"${app.escapeHtml(point.monitoring)}\" required>
                    </div>
                    <div class=\"form-group\">
                        <label>Frequence</label>
                        <input type=\"text\" class=\"form-control\" id=\"editPointFrequency\" value=\"${app.escapeHtml(point.frequency)}\" required>
                    </div>
                </div>
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>Responsable</label>
                        <input type=\"text\" class=\"form-control\" id=\"editPointResponsible\" value=\"${app.escapeHtml(point.responsible)}\" required>
                    </div>
                    <div class=\"form-group\">
                        <label>Dernier controle</label>
                        <input type=\"date\" class=\"form-control\" id=\"editPointLastCheck\" value=\"${point.lastCheck}\" required>
                    </div>
                    <div class=\"form-group\">
                        <label>Statut</label>
                        <select class=\"form-control\" id=\"editPointStatus\" required>
                            <option value=\"Actif\" ${point.status === 'Actif' ? 'selected' : ''}>Actif</option>
                            <option value=\"Inactif\" ${point.status === 'Inactif' ? 'selected' : ''}>Inactif</option>
                        </select>
                    </div>
                </div>
            </form>
        `;

        app.openModal('Modifier le Point de Controle', content, () => HaccpView.updatePoint(pointId));
    }

    function updatePoint(pointId) {
        const name = document.getElementById('editPointName').value.trim();
        const type = document.getElementById('editPointType').value;
        const criticalLimit = document.getElementById('editPointLimit').value.trim();
        const monitoring = document.getElementById('editPointMonitoring').value.trim();
        const frequency = document.getElementById('editPointFrequency').value.trim();
        const responsible = document.getElementById('editPointResponsible').value.trim();
        const lastCheck = document.getElementById('editPointLastCheck').value;
        const status = document.getElementById('editPointStatus').value;

        if (!name || !criticalLimit || !monitoring || !frequency || !responsible || !lastCheck) {
            app.showToast('Veuillez remplir tous les champs', 'warning');
            return false;
        }

        DataStore.updateItem('haccpPoints', pointId, {
            name, type, criticalLimit, monitoring, frequency, responsible, lastCheck, status
        });

        app.showToast('Point de controle mis a jour', 'success');
        app.loadView('haccp');
        return true;
    }

    function deletePoint(pointId) {
        if (confirm('Supprimer ce point de controle ?')) {
            DataStore.deleteItem('haccpPoints', pointId);
            app.showToast('Point supprime', 'warning');
            app.loadView('haccp');
        }
    }

    function openAddLogModal() {
        const points = DataStore.getAll('haccpPoints');

        const content = `
            <form id=\"logForm\" onsubmit=\"event.preventDefault(); HaccpView.saveLog();\">
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>Point de controle</label>
                        <select class=\"form-control\" id=\"logPointId\" required>
                            <option value=\"\">Selectionner...</option>
                            ${points.map(p => `<option value=\"${p.id}\">${p.id} - ${app.escapeHtml(p.name)}</option>`).join('')}
                        </select>
                    </div>
                    <div class=\"form-group\">
                        <label>Date et heure</label>
                        <input type=\"datetime-local\" class=\"form-control\" id=\"logDate\" required value=\"${new Date().toISOString().slice(0,16)}\">\n                    </div>\n                </div>\n                <div class=\"form-row\">\n                    <div class=\"form-group\">\n                        <label>Valeur mesuree</label>\n                        <input type=\"text\" class=\"form-control\" id=\"logValue\" required placeholder=\"Ex: 72.5C\">\n                    </div>\n                    <div class=\"form-group\">\n                        <label>Resultat</label>\n                        <select class=\"form-control\" id=\"logResult\" required onchange=\"HaccpView.toggleActionField()\">\n                            <option value=\"Conforme\">Conforme</option>\n                            <option value=\"Non-conforme\">Non-conforme</option>\n                        </select>\n                    </div>\n                </div>\n                <div class=\"form-group\" id=\"logActionGroup\" style=\"display: none;\">\n                    <label>Action corrective</label>\n                    <input type=\"text\" class=\"form-control\" id=\"logAction\" placeholder=\"Decrire l'action corrective...\">\n                </div>\n                <div class=\"form-group\">\n                    <label>Operateur</label>\n                    <input type=\"text\" class=\"form-control\" id=\"logOperator\" required placeholder=\"Nom de l'operateur\">\n                </div>\n            </form>\n        `;

        app.openModal('Nouvel Enregistrement de Surveillance', content, () => HaccpView.saveLog());
    }

    function toggleActionField() {
        const result = document.getElementById('logResult').value;
        const actionGroup = document.getElementById('logActionGroup');
        if (actionGroup) {
            actionGroup.style.display = result === 'Non-conforme' ? 'block' : 'none';
            if (result === 'Non-conforme') {
                document.getElementById('logAction').setAttribute('required', 'required');
            } else {
                document.getElementById('logAction').removeAttribute('required');
            }
        }
    }

    function editLog(logId) {
        const log = DataStore.getById('haccpLogs', logId);
        if (!log) return;

        const points = DataStore.getAll('haccpPoints');

        const dtLocal = (() => {
            // log.date is stored like: 'YYYY-MM-DD HH:mm'
            // datetime-local expects: 'YYYY-MM-DDTHH:mm'
            if (!log.date) return new Date().toISOString().slice(0, 16).replace(' ', 'T');
            return log.date.replace(' ', 'T');
        })();

        const content = `
            <form id="logEditForm" onsubmit="event.preventDefault(); HaccpView.updateLog('${logId}');">
                <div class="form-group">
                    <label>ID Log (non modifiable)</label>
                    <input type="text" class="form-control" value="${log.id}" disabled>
                </div>

                <div class="form-group">
                    <label>Point de controle</label>
                    <select class="form-control" id="editLogPointId" required>
                        ${points.map(p => {
                            const selected = p.id === log.ccpId ? 'selected' : '';
                            return `<option value="${p.id}" ${selected}>${p.id} - ${app.escapeHtml(p.name)}</option>`;
                        }).join('')}
                    </select>
                </div>

                <div class="form-group">
                    <label>Date et heure</label>
                    <input type="datetime-local" class="form-control" id="editLogDate" required value="${dtLocal}">
                </div>

                <div class="form-row">
                    <div class="form-group" style="flex: 1;">
                        <label>Valeur mesuree</label>
                        <input type="text" class="form-control" id="editLogValue" required value="${app.escapeHtml(log.value)}">
                    </div>
                    <div class="form-group" style="flex: 1;">
                        <label>Resultat</label>
                        <select class="form-control" id="editLogResult" required onchange="HaccpView.toggleEditActionField()">
                            <option value="Conforme" ${log.result === 'Conforme' ? 'selected' : ''}>Conforme</option>
                            <option value="Non-conforme" ${log.result === 'Non-conforme' ? 'selected' : ''}>Non-conforme</option>
                        </select>
                    </div>
                </div>

                <div class="form-group" id="editLogActionGroup" style="${log.result === 'Non-conforme' ? 'display:block;' : 'display:none;'}">
                    <label>Action corrective</label>
                    <input type="text" class="form-control" id="editLogAction" value="${app.escapeHtml(log.action)}" placeholder="Decrire l'action corrective...">
                </div>

                <div class="form-group">
                    <label>Operateur</label>
                    <input type="text" class="form-control" id="editLogOperator" required value="${app.escapeHtml(log.operator)}" placeholder="Nom de l'operateur">
                </div>
            </form>
        `;

        app.openModal('Modifier le enregistrement de surveillance', content, () => HaccpView.updateLog(logId));
    }

    function toggleEditActionField() {
        const result = document.getElementById('editLogResult').value;
        const actionGroup = document.getElementById('editLogActionGroup');
        if (!actionGroup) return;

        actionGroup.style.display = result === 'Non-conforme' ? 'block' : 'none';
        const actionInput = document.getElementById('editLogAction');
        if (result === 'Non-conforme') {
            actionInput.setAttribute('required', 'required');
        } else {
            actionInput.removeAttribute('required');
        }
    }

    function updateLog(logId) {
        const log = DataStore.getById('haccpLogs', logId);
        if (!log) return;

        const ccpId = document.getElementById('editLogPointId').value;
        const date = document.getElementById('editLogDate').value.replace('T', ' ');
        const value = document.getElementById('editLogValue').value.trim();
        const result = document.getElementById('editLogResult').value;
        const action = document.getElementById('editLogAction').value.trim() || 'Aucune';
        const operator = document.getElementById('editLogOperator').value.trim();

        if (!ccpId || !date || !value || !operator) {
            app.showToast('Veuillez remplir tous les champs', 'warning');
            return false;
        }

        if (result === 'Non-conforme' && action === 'Aucune') {
            app.showToast('Une action corrective est requise pour une deviation', 'warning');
            return false;
        }

        DataStore.updateItem('haccpLogs', logId, {
            ccpId,
            date,
            value,
            result,
            action,
            operator
        });

        DataStore.updateItem('haccpPoints', ccpId, { lastCheck: date.slice(0, 10) });

        if (result === 'Non-conforme') {
            app.showToast('DEVIATION mise a jour', 'error');
        } else {
            app.showToast('Enregistrement mis a jour', 'success');
        }

        app.loadView('haccp');
        return true;
    }

    function deleteLog(logId) {
        if (confirm('Supprimer cet enregistrement de surveillance ?')) {
            DataStore.deleteItem('haccpLogs', logId);
            app.showToast('Enregistrement supprime', 'warning');
            app.loadView('haccp');
        }
    }

    function saveLog() {
        const ccpId = document.getElementById('logPointId').value;
        const date = document.getElementById('logDate').value.replace('T', ' ');
        const value = document.getElementById('logValue').value.trim();
        const result = document.getElementById('logResult').value;
        const action = document.getElementById('logAction').value.trim() || 'Aucune';
        const operator = document.getElementById('logOperator').value.trim();

        if (!ccpId || !date || !value || !operator) {
            app.showToast('Veuillez remplir tous les champs', 'warning');
            return false;
        }

        if (result === 'Non-conforme' && action === 'Aucune') {
            app.showToast('Une action corrective est requise pour une deviation', 'warning');
            return false;
        }

        DataStore.addItem('haccpLogs', {
            id: DataStore.generateId('LOG'),
            ccpId, date, value, result, action, operator
        });

        DataStore.updateItem('haccpPoints', ccpId, { lastCheck: date.slice(0, 10) });

        if (result === 'Non-conforme') {
            app.showToast('DEVIATION enregistree - Action corrective requise', 'error');
        } else {
            app.showToast('Enregistrement sauvegarde', 'success');
        }

        app.loadView('haccp');
        return true;
    }

    return {
        render,
        init,
        openAddPointModal,
        savePoint,
        editPoint,
        updatePoint,
        deletePoint,
        openAddLogModal,
        toggleActionField,
        saveLog,
        editLog,
        updateLog,
        deleteLog
    };
})();
