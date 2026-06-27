/**
 * SUPPLIERS VIEW
 * Supplier management and fraud vulnerability assessment
 * FSSC 22000 v6 Food Traceability Tool
 */

const SuppliersView = (function() {
    'use strict';

    function render() {
        const suppliers = DataStore.getAll('suppliers');

        const approved = suppliers.filter(s => s.status === 'Approuvé').length;
        const surveillance = suppliers.filter(s => s.status === 'Sous surveillance').length;
        const highRisk = suppliers.filter(s => s.fraudRisk === 'Élevé').length;
        const avgScore = suppliers.length > 0 ? Math.round(suppliers.reduce((a, s) => a + s.score, 0) / suppliers.length) : 0;

        return `
            <div class="suppliers-view">
                <div class="flex flex-between flex-wrap" style="margin-bottom: 20px; align-items: center;">
                    <h2 class="section-title mb-0"><i class="fas fa-truck"></i> Fournisseurs & Fraude</h2>
                    <button class="btn btn-primary" onclick="SuppliersView.openAddSupplierModal()">
                        <i class="fas fa-plus"></i> Nouveau Fournisseur
                    </button>
                </div>

                <div class="kpi-grid" style="margin-bottom: 20px;">
                    <div class="kpi-card">
                        <div class="kpi-icon green"><i class="fas fa-check-circle"></i></div>
                        <div class="kpi-info"><h4>${approved}</h4><p>Approuves</p></div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-icon orange"><i class="fas fa-eye"></i></div>
                        <div class="kpi-info"><h4>${surveillance}</h4><p>Sous Surveillance</p></div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-icon red"><i class="fas fa-exclamation-triangle"></i></div>
                        <div class="kpi-info"><h4>${highRisk}</h4><p>Risque Fraude Eleve</p></div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-icon blue"><i class="fas fa-chart-pie"></i></div>
                        <div class="kpi-info"><h4>${avgScore}%</h4><p>Score Moyen Audit</p></div>
                    </div>
                </div>

                <div class="card">
                    <div class="card-header"><h3><i class="fas fa-list"></i> Liste des Fournisseurs</h3></div>
                    <div class="card-body" style="padding: 0;">
                        <div class="table-responsive">
                            <table class="data-table" id="suppliersTable">
                                <thead>
                                    <tr>
                                        <th>ID</th><th>Nom</th><th>Categorie</th><th>Niveau Risque</th>
                                        <th>Statut</th><th>Dernier Audit</th><th>Score</th><th>Risque Fraude</th><th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${suppliers.map(s => renderSupplierRow(s)).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div class="card" style="margin-top: 20px;">
                    <div class="card-header"><h3><i class="fas fa-shield-alt"></i> Evaluation Vulnerabilite Fraude (TACCP)</h3></div>
                    <div class="card-body">
                        <p style="margin-bottom: 16px; color: var(--gray-dark);">
                            Evaluation des vulnerabilites a la fraude alimentaire selon PAS 96:2017 et FSSC 22000 v6.
                        </p>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px;">
                            <div style="padding: 16px; background: #d4edda; border-radius: var(--radius); border-left: 4px solid var(--secondary);">
                                <h4 style="color: #155724; margin-bottom: 8px;"><i class="fas fa-check"></i> Faible Risque</h4>
                                <p style="font-size: 0.85rem; color: #155724;">Fournisseurs historiques, audits reguliers, chaine courte et transparente.</p>
                            </div>
                            <div style="padding: 16px; background: #fff3cd; border-radius: var(--radius); border-left: 4px solid var(--warning);">
                                <h4 style="color: #856404; margin-bottom: 8px;"><i class="fas fa-exclamation-circle"></i> Risque Moyen</h4>
                                <p style="font-size: 0.85rem; color: #856404;">Nouveaux fournisseurs, produits complexes, surveillance renforcee.</p>
                            </div>
                            <div style="padding: 16px; background: #f8d7da; border-radius: var(--radius); border-left: 4px solid var(--danger);">
                                <h4 style="color: #721c24; margin-bottom: 8px;"><i class="fas fa-times-circle"></i> Risque Eleve</h4>
                                <p style="font-size: 0.85rem; color: #721c24;">Fournisseurs a haute valeur, matieres premieres sensibles, audits non conformes.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderSupplierRow(s) {
        const scoreColor = s.score >= 85 ? 'green' : s.score >= 75 ? 'orange' : 'red';
        return `
            <tr data-id="${s.id}">
                <td><strong>${s.id}</strong></td>
                <td>${app.escapeHtml(s.name)}</td>
                <td>${app.escapeHtml(s.category)}</td>
                <td>${app.getStatusBadge(s.riskLevel)}</td>
                <td>${app.getStatusBadge(s.status)}</td>
                <td>${app.formatDate(s.lastAudit)}</td>
                <td><strong style="color: var(--${scoreColor === 'green' ? 'secondary' : scoreColor === 'orange' ? 'warning' : 'danger'});">${s.score}%</strong></td>
                <td>${app.getStatusBadge(s.fraudRisk)}</td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="SuppliersView.editSupplier('${s.id}')"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-sm btn-danger" onclick="SuppliersView.deleteSupplier('${s.id}')"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `;
    }

    function init() {}

    function openAddSupplierModal() {
        const content = `
            <form id="supplierForm" onsubmit="event.preventDefault(); SuppliersView.saveSupplier();">
                <div class="form-row">
                    <div class="form-group">
                        <label>ID Fournisseur</label>
                        <input type="text" class="form-control" id="supplierId" required placeholder="Ex: F-006">
                    </div>
                    <div class="form-group">
                        <label>Nom</label>
                        <input type="text" class="form-control" id="supplierName" required placeholder="Nom du fournisseur">
                    </div>
                    <div class="form-group">
                        <label>Categorie</label>
                        <select class="form-control" id="supplierCategory" required>
                            <option value="Matieres premieres">Matieres premieres</option>
                            <option value="Ingredients">Ingredients</option>
                            <option value="Emballages">Emballages</option>
                            <option value="Additifs">Additifs</option>
                            <option value="Logistique">Logistique</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Niveau de risque</label>
                        <select class="form-control" id="supplierRisk" required>
                            <option value="Faible">Faible</option>
                            <option value="Moyen">Moyen</option>
                            <option value="Eleve">Eleve</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Statut</label>
                        <select class="form-control" id="supplierStatus" required>
                            <option value="Approuvé">Approuvé</option>
                            <option value="Sous surveillance">Sous surveillance</option>
                            <option value="Refusé">Refusé</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Dernier audit</label>
                        <input type="date" class="form-control" id="supplierAudit" required value="${new Date().toISOString().slice(0,10)}">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Score audit (%)</label>
                        <input type="number" class="form-control" id="supplierScore" required min="0" max="100" placeholder="0-100">
                    </div>
                    <div class="form-group">
                        <label>Risque fraude</label>
                        <select class="form-control" id="supplierFraudRisk" required>
                            <option value="Faible">Faible</option>
                            <option value="Moyen">Moyen</option>
                            <option value="Eleve">Eleve</option>
                        </select>
                    </div>
                </div>
            </form>
        `;

        app.openModal('Nouveau Fournisseur', content, () => SuppliersView.saveSupplier());
    }

    function saveSupplier() {
        const id = document.getElementById('supplierId').value.trim();
        const name = document.getElementById('supplierName').value.trim();
        const category = document.getElementById('supplierCategory').value;
        const riskLevel = document.getElementById('supplierRisk').value;
        const status = document.getElementById('supplierStatus').value;
        const lastAudit = document.getElementById('supplierAudit').value;
        const score = parseInt(document.getElementById('supplierScore').value);
        const fraudRisk = document.getElementById('supplierFraudRisk').value;

        if (!id || !name || isNaN(score)) {
            app.showToast('Veuillez remplir tous les champs', 'warning');
            return false;
        }

        const existing = DataStore.getById('suppliers', id);
        if (existing) {
            app.showToast('Cet ID existe deja', 'error');
            return false;
        }

        DataStore.addItem('suppliers', { id, name, category, riskLevel, status, lastAudit, score, fraudRisk });
        app.showToast('Fournisseur ajoute', 'success');
        app.loadView('suppliers');
        return true;
    }

    function editSupplier(supplierId) {
        const s = DataStore.getById('suppliers', supplierId);
        if (!s) return;

        const content = `
            <form id="supplierEditForm" onsubmit="event.preventDefault(); SuppliersView.updateSupplier('${supplierId}');">
                <div class="form-row">
                    <div class="form-group">
                        <label>ID (non modifiable)</label>
                        <input type="text" class="form-control" value="${s.id}" disabled>
                    </div>
                    <div class="form-group">
                        <label>Nom</label>
                        <input type="text" class="form-control" id="editSupplierName" value="${app.escapeHtml(s.name)}" required>
                    </div>
                    <div class="form-group">
                        <label>Categorie</label>
                        <select class="form-control" id="editSupplierCategory" required>
                            <option value="Matieres premieres" ${s.category === 'Matieres premieres' ? 'selected' : ''}>Matieres premieres</option>
                            <option value="Ingredients" ${s.category === 'Ingredients' ? 'selected' : ''}>Ingredients</option>
                            <option value="Emballages" ${s.category === 'Emballages' ? 'selected' : ''}>Emballages</option>
                            <option value="Additifs" ${s.category === 'Additifs' ? 'selected' : ''}>Additifs</option>
                            <option value="Logistique" ${s.category === 'Logistique' ? 'selected' : ''}>Logistique</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Niveau de risque</label>
                        <select class="form-control" id="editSupplierRisk" required>
                            <option value="Faible" ${s.riskLevel === 'Faible' ? 'selected' : ''}>Faible</option>
                            <option value="Moyen" ${s.riskLevel === 'Moyen' ? 'selected' : ''}>Moyen</option>
                            <option value="Eleve" ${s.riskLevel === 'Eleve' ? 'selected' : ''}>Eleve</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Statut</label>
                        <select class="form-control" id="editSupplierStatus" required>
                            <option value="Approuvé" ${s.status === 'Approuvé' ? 'selected' : ''}>Approuvé</option>
                            <option value="Sous surveillance" ${s.status === 'Sous surveillance' ? 'selected' : ''}>Sous surveillance</option>
                            <option value="Refusé" ${s.status === 'Refusé' ? 'selected' : ''}>Refusé</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Dernier audit</label>
                        <input type="date" class="form-control" id="editSupplierAudit" value="${s.lastAudit}" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Score audit (%)</label>
                        <input type="number" class="form-control" id="editSupplierScore" value="${s.score}" required min="0" max="100">
                    </div>
                    <div class="form-group">
                        <label>Risque fraude</label>
                        <select class="form-control" id="editSupplierFraudRisk" required>
                            <option value="Faible" ${s.fraudRisk === 'Faible' ? 'selected' : ''}>Faible</option>
                            <option value="Moyen" ${s.fraudRisk === 'Moyen' ? 'selected' : ''}>Moyen</option>
                            <option value="Eleve" ${s.fraudRisk === 'Eleve' ? 'selected' : ''}>Eleve</option>
                        </select>
                    </div>
                </div>
            </form>
        `;

        app.openModal('Modifier le Fournisseur', content, () => SuppliersView.updateSupplier(supplierId));
    }

    function updateSupplier(supplierId) {
        const name = document.getElementById('editSupplierName').value.trim();
        const category = document.getElementById('editSupplierCategory').value;
        const riskLevel = document.getElementById('editSupplierRisk').value;
        const status = document.getElementById('editSupplierStatus').value;
        const lastAudit = document.getElementById('editSupplierAudit').value;
        const score = parseInt(document.getElementById('editSupplierScore').value);
        const fraudRisk = document.getElementById('editSupplierFraudRisk').value;

        if (!name || isNaN(score)) {
            app.showToast('Veuillez remplir tous les champs correctement', 'warning');
            return false;
        }

        DataStore.updateItem('suppliers', supplierId, { name, category, riskLevel, status, lastAudit, score, fraudRisk });
        app.showToast('Fournisseur mis a jour', 'success');
        app.loadView('suppliers');
        return true;
    }

    function deleteSupplier(supplierId) {
        if (confirm('Supprimer ce fournisseur ?')) {
            DataStore.deleteItem('suppliers', supplierId);
            app.showToast('Fournisseur supprime', 'warning');
            app.loadView('suppliers');
        }
    }

    return {
        render, init, openAddSupplierModal, saveSupplier, editSupplier, updateSupplier, deleteSupplier
    };
})();
