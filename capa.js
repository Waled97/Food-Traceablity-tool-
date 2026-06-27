/**
 * CAPA VIEW
 * Corrective actions and non-conformity register
 * FSSC 22000 v6 Food Traceability Tool
 */

const CapaView = (function() {
    'use strict';

    function render() {
        const capa = DataStore.getAll('capa');

        const openCount = capa.filter(c => c.status === 'Ouvert').length;
        const closedCount = capa.filter(c => c.status === 'Clôturé').length;
        const criticalCount = capa.filter(c => c.severity === 'Critique').length;

        return `
            <div class="capa-view">
                <div class="flex flex-between flex-wrap" style="margin-bottom: 20px; align-items: center;">
                    <h2 class="section-title mb-0"><i class="fas fa-exclamation-triangle"></i> CAPA & Non-Conformites</h2>
                    <button class="btn btn-primary" onclick="CapaView.openAddCapaModal()">
                        <i class="fas fa-plus"></i> Nouvelle NC
                    </button>
                </div>

                <div class="kpi-grid" style="margin-bottom: 20px;">
                    <div class="kpi-card">
                        <div class="kpi-icon orange"><i class="fas fa-folder-open"></i></div>
                        <div class="kpi-info"><h4>${openCount}</h4><p>NC Ouvertes</p></div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-icon green"><i class="fas fa-check-circle"></i></div>
                        <div class="kpi-info"><h4>${closedCount}</h4><p>NC Cloturees</p></div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-icon red"><i class="fas fa-skull-crossbones"></i></div>
                        <div class="kpi-info"><h4>${criticalCount}</h4><p>Critiques</p></div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-icon blue"><i class="fas fa-clock"></i></div>
                        <div class="kpi-info"><h4>${capa.length}</h4><p>Total NC</p></div>
                    </div>
                </div>

                <div class="card">
                    <div class="card-header flex flex-between flex-wrap" style="gap: 12px;">
                        <h3><i class="fas fa-list"></i> Registre des Non-Conformites</h3>
                        <div class="filters-bar" style="margin-bottom: 0;">
                            <div class="form-group" style="margin-bottom: 0; min-width: 150px;">
                                <select id="capaStatusFilter" class="form-control" onchange="CapaView.filterCapa()">
                                    <option value="">Tous statuts</option>
                                    <option value="Ouvert">Ouvert</option>
                                    <option value="Clôturé">Cloture</option>
                                </select>
                            </div>
                            <div class="form-group" style="margin-bottom: 0; min-width: 150px;">
                                <select id="capaSeverityFilter" class="form-control" onchange="CapaView.filterCapa()">
                                    <option value="">Toutes gravités</option>
                                    <option value="Critique">Critique</option>
                                    <option value="Majeure">Majeure</option>
                                    <option value="Mineure">Mineure</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div class="card-body" style="padding: 0;">
                        <div class="table-responsive">
                            <table class="data-table" id="capaTable">
                                <thead>
                                    <tr>
                                        <th>ID</th><th>Date</th><th>Type</th><th>Description</th>
                                        <th>Gravite</th><th>Statut</th><th>Cause racine</th><th>Action corrective</th>
                                        <th>Echeance</th><th>Responsable</th><th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${capa.map(c => renderCapaRow(c)).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderCapaRow(c) {
        const severityClass = c.severity === 'Critique' ? 'badge-danger' : c.severity === 'Majeure' ? 'badge-warning' : 'badge-info';
        const isOverdue = c.status === 'Ouvert' && new Date(c.dueDate) < new Date();
        const rowClass = isOverdue ? 'alert-row' : '';
        return `
            <tr class="${rowClass}" data-id="${c.id}" data-status="${c.status}" data-severity="${c.severity}">
                <td><strong>${c.id}</strong></td>
                <td>${app.formatDate(c.date)}</td>
                <td>${app.escapeHtml(c.type)}</td>
                <td>${app.escapeHtml(c.description)}</td>
                <td><span class="badge ${severityClass}">${c.severity}</span></td>
                <td>${app.getStatusBadge(c.status)}</td>
                <td>${app.escapeHtml(c.rootCause)}</td>
                <td>${app.escapeHtml(c.correctiveAction)}</td>
                <td>${isOverdue ? '<i class="fas fa-exclamation-circle" style="color: var(--danger);"></i> ' : ''}${app.formatDate(c.dueDate)}</td>
                <td>${app.escapeHtml(c.responsible)}</td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="CapaView.editCapa('${c.id}')"><i class="fas fa-edit"></i></button>
                    ${c.status === 'Ouvert' ? `<button class="btn btn-sm btn-success" onclick="CapaView.closeCapa('${c.id}')" title="Cloturer"><i class="fas fa-check"></i></button>` : ''}
                    <button class="btn btn-sm btn-danger" onclick="CapaView.deleteCapa('${c.id}')"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `;
    }

    function init() {}

    function filterCapa() {
        const status = document.getElementById('capaStatusFilter').value;
        const severity = document.getElementById('capaSeverityFilter').value;

        document.querySelectorAll('#capaTable tbody tr').forEach(row => {
            const matchesStatus = !status || row.dataset.status === status;
            const matchesSeverity = !severity || row.dataset.severity === severity;
            row.style.display = (matchesStatus && matchesSeverity) ? '' : 'none';
        });
    }

    function openAddCapaModal() {
        const content = `
            <form id="capaForm" onsubmit="event.preventDefault(); CapaView.saveCapa();">
                <div class="form-row">
                    <div class="form-group">
                        <label>Type de non-conformite</label>
                        <select class="form-control" id="capaType" required>
                            <option value="Microbiologie">Microbiologie</option>
                            <option value="Physico-chimique">Physico-chimique</option>
                            <option value="Documentaire">Documentaire</option>
                            <option value="Equipement">Equipement</option>
                            <option value="Fournisseur">Fournisseur</option>
                            <option value="Allergene">Allergene</option>
                            <option value="Autre">Autre</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Gravite</label>
                        <select class="form-control" id="capaSeverity" required>
                            <option value="Mineure">Mineure</option>
                            <option value="Majeure">Majeure</option>
                            <option value="Critique">Critique</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Date de detection</label>
                        <input type="date" class="form-control" id="capaDate" required value="${new Date().toISOString().slice(0,10)}">
                    </div>
                </div>
                <div class="form-group">
                    <label>Description de la non-conformite</label>
                    <textarea class="form-control" id="capaDescription" rows="3" required placeholder="Decrire la non-conformite en detail..."></textarea>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Cause racine</label>
                        <input type="text" class="form-control" id="capaRootCause" placeholder="Analyse cause racine">
                    </div>
                    <div class="form-group">
                        <label>Action corrective</label>
                        <input type="text" class="form-control" id="capaCorrective" placeholder="Action corrective / preventive">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Echeance</label>
                        <input type="date" class="form-control" id="capaDueDate" required>
                    </div>
                    <div class="form-group">
                        <label>Responsable</label>
                        <input type="text" class="form-control" id="capaResponsible" required placeholder="Nom du responsable">
                    </div>
                </div>
            </form>
        `;

        app.openModal('Nouvelle Non-Conformite / CAPA', content, () => CapaView.saveCapa());
    }

    function saveCapa() {
        const type = document.getElementById('capaType').value;
        const severity = document.getElementById('capaSeverity').value;
        const date = document.getElementById('capaDate').value;
        const description = document.getElementById('capaDescription').value.trim();
        const rootCause = document.getElementById('capaRootCause').value.trim() || 'En cours';
        const correctiveAction = document.getElementById('capaCorrective').value.trim() || 'En cours';
        const dueDate = document.getElementById('capaDueDate').value;
        const responsible = document.getElementById('capaResponsible').value.trim();

        if (!description || !dueDate || !responsible) {
            app.showToast('Veuillez remplir tous les champs obligatoires', 'warning');
            return false;
        }

        DataStore.addItem('capa', {
            id: DataStore.generateId('NC'),
            date, type, description, severity, status: 'Ouvert',
            rootCause, correctiveAction, dueDate, responsible
        });

        app.showToast('Non-conformite enregistree', 'success');
        app.loadView('capa');
        return true;
    }

    function editCapa(capaId) {
        const c = DataStore.getById('capa', capaId);
        if (!c) return;

        const content = `
            <form id="capaEditForm" onsubmit="event.preventDefault(); CapaView.updateCapa('${capaId}');">
                <div class="form-row">
                    <div class="form-group">
                        <label>ID (non modifiable)</label>
                        <input type="text" class="form-control" value="${c.id}" disabled>
                    </div>
                    <div class="form-group">
                        <label>Type</label>
                        <select class="form-control" id="editCapaType" required>
                            <option value="Microbiologie" ${c.type === 'Microbiologie' ? 'selected' : ''}>Microbiologie</option>
                            <option value="Physico-chimique" ${c.type === 'Physico-chimique' ? 'selected' : ''}>Physico-chimique</option>
                            <option value="Documentaire" ${c.type === 'Documentaire' ? 'selected' : ''}>Documentaire</option>
                            <option value="Equipement" ${c.type === 'Equipement' ? 'selected' : ''}>Equipement</option>
                            <option value="Fournisseur" ${c.type === 'Fournisseur' ? 'selected' : ''}>Fournisseur</option>
                            <option value="Allergene" ${c.type === 'Allergene' ? 'selected' : ''}>Allergene</option>
                            <option value="Autre" ${c.type === 'Autre' ? 'selected' : ''}>Autre</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Gravite</label>
                        <select class="form-control" id="editCapaSeverity" required>
                            <option value="Mineure" ${c.severity === 'Mineure' ? 'selected' : ''}>Mineure</option>
                            <option value="Majeure" ${c.severity === 'Majeure' ? 'selected' : ''}>Majeure</option>
                            <option value="Critique" ${c.severity === 'Critique' ? 'selected' : ''}>Critique</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label>Description</label>
                    <textarea class="form-control" id="editCapaDescription" rows="3" required>${app.escapeHtml(c.description)}</textarea>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Cause racine</label>
                        <input type="text" class="form-control" id="editCapaRootCause" value="${app.escapeHtml(c.rootCause)}">
                    </div>
                    <div class="form-group">
                        <label>Action corrective</label>
                        <input type="text" class="form-control" id="editCapaCorrective" value="${app.escapeHtml(c.correctiveAction)}">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Statut</label>
                        <select class="form-control" id="editCapaStatus" required>
                            <option value="Ouvert" ${c.status === 'Ouvert' ? 'selected' : ''}>Ouvert</option>
                            <option value="Clôturé" ${c.status === 'Clôturé' ? 'selected' : ''}>Cloture</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Echeance</label>
                        <input type="date" class="form-control" id="editCapaDueDate" value="${c.dueDate}" required>
                    </div>
                    <div class="form-group">
                        <label>Responsable</label>
                        <input type="text" class="form-control" id="editCapaResponsible" value="${app.escapeHtml(c.responsible)}" required>
                    </div>
                </div>
            </form>
        `;

        app.openModal('Modifier la Non-Conformite', content, () => CapaView.updateCapa(capaId));
    }

    function updateCapa(capaId) {
        const type = document.getElementById('editCapaType').value;
        const severity = document.getElementById('editCapaSeverity').value;
        const description = document.getElementById('editCapaDescription').value.trim();
        const rootCause = document.getElementById('editCapaRootCause').value.trim();
        const correctiveAction = document.getElementById('editCapaCorrective').value.trim();
        const status = document.getElementById('editCapaStatus').value;
        const dueDate = document.getElementById('editCapaDueDate').value;
        const responsible = document.getElementById('editCapaResponsible').value.trim();

        if (!description || !dueDate || !responsible) {
            app.showToast('Veuillez remplir tous les champs obligatoires', 'warning');
            return false;
        }

        DataStore.updateItem('capa', capaId, {
            type, severity, description, rootCause, correctiveAction, status, dueDate, responsible
        });

        app.showToast('NC mise a jour', 'success');
        app.loadView('capa');
        return true;
    }

    function closeCapa(capaId) {
        if (confirm('Marquer cette NC comme cloturee ?')) {
            DataStore.updateItem('capa', capaId, { status: 'Clôturé' });
            app.showToast('NC cloturee', 'success');
            app.loadView('capa');
        }
    }

    function deleteCapa(capaId) {
        if (confirm('Supprimer cette NC ?')) {
            DataStore.deleteItem('capa', capaId);
            app.showToast('NC supprimee', 'warning');
            app.loadView('capa');
        }
    }

    return {
        render, init, filterCapa, openAddCapaModal, saveCapa, editCapa, updateCapa, closeCapa, deleteCapa
    };
})();
