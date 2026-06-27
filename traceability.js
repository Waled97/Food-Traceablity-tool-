/**
 * TRACEABILITY VIEW
 * Supply chain visualization and batch genealogy
 * FSSC 22000 v6 Food Traceability Tool
 */

const TraceabilityView = (function() {
    'use strict';

    function render() {
        const batches = DataStore.getAll('batches');

        return `
            <div class=\"traceability-view\">
                <div class=\"flex flex-between flex-wrap\" style=\"margin-bottom: 20px; align-items: center;\">
                    <h2 class=\"section-title mb-0\"><i class=\"fas fa-project-diagram\"></i> Chaîne de Traçabilité</h2>
                    <button class=\"btn btn-primary\" onclick=\"TraceabilityView.openAddBatchModal()\">
                        <i class=\"fas fa-plus\"></i> Nouveau Lot
                    </button>
                </div>

                <div class=\"card\">
                    <div class=\"card-header flex flex-between flex-wrap\">
                        <h3>Lots en production</h3>
                        <div class=\"filters-bar\" style=\"margin-bottom: 0;\">
                            <div class=\"form-group\" style=\"margin-bottom: 0; min-width: 180px;\">
                                <input type=\"text\" id=\"batchFilter\" class=\"form-control\" placeholder=\"Filtrer par lot ou produit...\" onkeyup=\"TraceabilityView.filterBatches()\">
                            </div>
                        </div>
                    </div>
                    <div class=\"card-body\">
                        <div class=\"table-responsive\">
                            <table class=\"data-table\" id=\"batchTable\">
                                <thead>
                                    <tr>
                                        <th>Lot</th>
                                        <th>Produit</th>
                                        <th>Quantité</th>
                                        <th>Date</th>
                                        <th>Lot Fournisseur</th>
                                        <th>Statut</th>
                                        <th>Avancement</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${batches.map(b => renderBatchRow(b)).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div id=\"batchDetail\" style=\"margin-top: 20px;\"></div>
            </div>
        `;
    }

    function renderBatchRow(batch) {
        const stepLabels = ['reception', 'production', 'qc', 'storage', 'shipping'];
        const stepNames = ['Réception', 'Production', 'QC', 'Stockage', 'Expédition'];
        const completedSteps = stepLabels.filter(s => batch.steps[s]).length;
        const progress = Math.round((completedSteps / stepLabels.length) * 100);

        return `
            <tr data-id=\"${batch.id}\" data-product=\"${app.escapeHtml(batch.product)}\">
                <td><strong>${batch.id}</strong></td>
                <td>${app.escapeHtml(batch.product)}</td>
                <td>${batch.quantity} ${batch.unit}</td>
                <td>${app.formatDate(batch.date)}</td>
                <td>${batch.supplierLot}</td>
                <td>${app.getStatusBadge(batch.status)}</td>
                <td>
                    <div style=\"background: #e9ecef; border-radius: 4px; height: 20px; overflow: hidden; width: 120px; display: inline-block; vertical-align: middle;\">
                        <div style=\"background: linear-gradient(90deg, #27ae60, #2ecc71); height: 100%; width: ${progress}%; border-radius: 4px; transition: width 0.5s;\"></div>
                    </div>
                    <span style=\"font-size: 0.8rem; margin-left: 6px;\">${progress}%</span>
                </td>
                <td>
                    <button class=\"btn btn-sm btn-primary\" onclick=\"TraceabilityView.showBatchDetail('${batch.id}')\">
                        <i class=\"fas fa-eye\"></i>
                    </button>
                    <button class=\"btn btn-sm btn-secondary\" onclick=\"TraceabilityView.editBatch('${batch.id}')\">
                        <i class=\"fas fa-edit\"></i>
                    </button>
                </td>
            </tr>
        `;
    }

    function init() {
        // Any dynamic initialization
    }

    function filterBatches() {
        const term = document.getElementById('batchFilter').value.toLowerCase();
        document.querySelectorAll('#batchTable tbody tr').forEach(row => {
            const id = row.dataset.id.toLowerCase();
            const product = row.dataset.product.toLowerCase();
            row.style.display = (id.includes(term) || product.includes(term)) ? '' : 'none';
        });
    }

    function showBatchDetail(batchId) {
        const batch = DataStore.getById('batches', batchId);
        if (!batch) return;

        const stepLabels = ['reception', 'production', 'qc', 'storage', 'shipping'];
        const stepNames = ['Réception', 'Production', 'Contrôle Qualité', 'Stockage', 'Expédition'];
        const stepIcons = ['fa-truck-loading', 'fa-industry', 'fa-flask', 'fa-warehouse', 'fa-shipping-fast'];

        const detailHtml = `
            <div class=\"card\">
                <div class=\"card-header flex flex-between flex-wrap\" style=\"gap: 12px;\">
                    <div>
                        <h3 style=\"margin-bottom: 4px;\"><i class=\"fas fa-box-open\"></i> Détails du Lot ${batch.id}</h3>
                        <span style=\"font-size: 0.9rem; color: var(--gray-dark);\">${app.escapeHtml(batch.product)} — ${batch.quantity} ${batch.unit}</span>
                    </div>
                    <button class=\"btn btn-outline\" style=\"color: var(--dark); border-color: var(--gray-light);\" onclick=\"TraceabilityView.printBatch('${batch.id}')\">
                        <i class=\"fas fa-print\"></i> Imprimer Fiche
                    </button>
                </div>
                <div class=\"card-body\">

                    <!-- Traceability Chain -->
                    <h4 style=\"font-size: 1rem; color: var(--primary-dark); margin-bottom: 16px;\"><i class=\"fas fa-link\"></i> Chaîne de Traçabilité</h4>
                    <div class=\"traceability-chain\" style=\"margin-bottom: 30px; padding: 20px; background: #f8f9fa; border-radius: var(--radius);\">
                        ${stepLabels.map((step, idx) => {
                            const isCompleted = batch.steps[step];
                            const isActive = !isCompleted && (idx === 0 || batch.steps[stepLabels[idx-1]]);
                            const cls = isCompleted ? 'completed' : (isActive ? 'active' : '');
                            return `
                                <div class=\"chain-step ${cls}\">
                                    <div class=\"step-icon\"><i class=\"fas ${stepIcons[idx]}\"></i></div>
                                    <div class=\"step-label\">${stepNames[idx]}</div>
                                    <div class=\"step-date\">${isCompleted ? '✓ Terminé' : isActive ? '▶ En cours' : '○ En attente'}</div>
                                </div>
                            `;
                        }).join('')}
                    </div>

                    <!-- Genealogy Timeline -->
                    <h4 style=\"font-size: 1rem; color: var(--primary-dark); margin-bottom: 16px;\"><i class=\"fas fa-history\"></i> Généalogie du Lot</h4>
                    <div class=\"timeline\" style=\"max-width: 700px;\">
                        <div class=\"timeline-item success\">
                            <strong>Réception matières premières</strong><br>
                            Lot fournisseur: <strong>${batch.supplierLot}</strong><br>
                            <small>Contrôle documentaire OK — Température conforme</small>
                        </div>
                        <div class=\"timeline-item ${batch.steps.production ? 'success' : 'warning'}\">
                            <strong>Production</strong><br>
                            Produit: ${app.escapeHtml(batch.product)}<br>
                            <small>${batch.steps.production ? 'Terminé — Enregistrements complets' : 'En cours de production'}</small>
                        </div>
                        <div class=\"timeline-item ${batch.steps.qc ? (batch.status === 'qc-failed' ? 'danger' : 'success') : 'warning'}\">
                            <strong>Contrôle Qualité</strong><br>
                            ${batch.status === 'qc-failed'
                                ? '<span style=\"color: var(--danger);\"><i class=\"fas fa-times-circle\"></i> Non-conforme — voir CAPA NC-2024-001</span>'
                                : (batch.steps.qc ? 'Tests microbiologiques et physico-chimiques conformes' : 'En attente de prélèvement')}
                        </div>
                        <div class=\"timeline-item ${batch.steps.storage ? 'success' : 'warning'}\">
                            <strong>Stockage</strong><br>
                            ${batch.steps.storage ? 'Stocké à température contrôlée (2-4°C)' : 'En attente de libération QC'}
                        </div>
                        ${batch.steps.shipping ? `
                            <div class=\"timeline-item success\">
                                <strong>Expédition</strong><br>
                                Livraison client effectuée<br>
                                <small>Document de transport joint</small>
                            </div>
                        ` : ''}
                    </div>

                    <!-- Action buttons -->
                    <div style=\"margin-top: 24px; display: flex; gap: 12px; flex-wrap: wrap;\">
                        ${!batch.steps.qc ? `<button class=\"btn btn-secondary\" onclick=\"TraceabilityView.advanceStep('${batch.id}', 'qc')\"><i class=\"fas fa-flask\"></i> Lancer QC</button>` : ''}
                        ${batch.steps.qc && !batch.steps.storage ? `<button class=\"btn btn-secondary\" onclick=\"TraceabilityView.advanceStep('${batch.id}', 'storage')\"><i class=\"fas fa-warehouse\"></i> Mettre en stock</button>` : ''}
                        ${batch.steps.storage && !batch.steps.shipping ? `<button class=\"btn btn-secondary\" onclick=\"TraceabilityView.advanceStep('${batch.id}', 'shipping')\"><i class=\"fas fa-shipping-fast\"></i> Expédier</button>` : ''}
                        <button class=\"btn btn-danger\" onclick=\"TraceabilityView.deleteBatch('${batch.id}')\"><i class=\"fas fa-trash\"></i> Supprimer</button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('batchDetail').innerHTML = detailHtml;
        document.getElementById('batchDetail').scrollIntoView({ behavior: 'smooth' });
    }

    function advanceStep(batchId, step) {
        const batch = DataStore.getById('batches', batchId);
        if (!batch) return;

        const updatedSteps = { ...batch.steps, [step]: true };
        let newStatus = batch.status;

        if (step === 'qc') {
            // Simulate QC result
            const passed = Math.random() > 0.1; // 90% pass rate
            newStatus = passed ? 'in-progress' : 'qc-failed';
            if (!passed) {
                app.showToast('QC non-conforme détecté — CAPA générée', 'error');
            }
        } else if (step === 'shipping') {
            newStatus = 'completed';
        }

        DataStore.updateItem('batches', batchId, { steps: updatedSteps, status: newStatus });
        app.showToast(`Étape \"${step}\" validée pour ${batchId}`, 'success');

        // Refresh view
        app.loadView('traceability');
        setTimeout(() => showBatchDetail(batchId), 100);
    }

    function openAddBatchModal() {
        const suppliers = DataStore.getAll('suppliers');

        const content = `
            <form id=\"batchForm\" onsubmit=\"event.preventDefault(); TraceabilityView.saveBatch();\">
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>LOT ID</label>
                        <input type=\"text\" class=\"form-control\" id=\"batchLotId\" required placeholder=\"Ex: LOT-2024-006\">
                    </div>
                    <div class=\"form-group\">
                        <label>Produit</label>
                        <input type=\"text\" class=\"form-control\" id=\"batchProduct\" required placeholder=\"Ex: Yaourt Nature\">
                    </div>

                    <div class=\"form-group\">
                        <label>Quantité</label>
                        <input type=\"number\" class=\"form-control\" id=\"batchQuantity\" required min=\"1\" placeholder=\"Ex: 500\">
                    </div>
                    <div class=\"form-group\">
                        <label>Unité</label>
                        <select class=\"form-control\" id=\"batchUnit\">
                            <option value=\"pots\">pots</option>
                            <option value=\"barquettes\">barquettes</option>
                            <option value=\"moules\">moules</option>
                            <option value=\"kg\">kg</option>
                            <option value=\"L\">L</option>
                        </select>
                    </div>
                </div>
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>Date de production</label>
                        <input type=\"date\" class=\"form-control\" id=\"batchDate\" required value=\"${new Date().toISOString().slice(0,10)}\">
                    </div>
                    <div class=\"form-group\">
                        <label>Lot Fournisseur</label>
                        <input type=\"text\" class=\"form-control\" id=\"batchSupplierLot\" required placeholder=\"Ex: LAIT-2024-XXX\">
                    </div>
                </div>
            </form>
        `;

        app.openModal('Nouveau Lot de Production', content, () => {
            return TraceabilityView.saveBatch();
        });
    }

    function saveBatch() {
        const product = document.getElementById('batchProduct').value.trim();
        const quantity = parseInt(document.getElementById('batchQuantity').value);
        const unit = document.getElementById('batchUnit').value;
        const date = document.getElementById('batchDate').value;
        const supplierLot = document.getElementById('batchSupplierLot').value.trim();

        if (!product || !quantity || !date || !supplierLot) {
            app.showToast('Veuillez remplir tous les champs', 'warning');
            return false;
        }

        const lotId = document.getElementById('batchLotId').value.trim();
        const existingBatch = DataStore.getById('batches', lotId);
        if (existingBatch) {
            app.showToast('Ce LOT ID existe déjà', 'error');
            return false;
        }

        const newBatch = {
            id: lotId,
            product,
            quantity,
            unit,
            date,
            supplierLot,
            status: 'in-progress',
            steps: { reception: true, production: true, qc: false, storage: false, shipping: false }
        };


        DataStore.addItem('batches', newBatch);
        app.showToast(`Lot ${newBatch.id} créé avec succès`, 'success');
        app.loadView('traceability');
        return true;
    }

    function editBatch(batchId) {
        const batch = DataStore.getById('batches', batchId);
        if (!batch) return;

        const content = `
            <form id=\"batchEditForm\" onsubmit=\"event.preventDefault(); TraceabilityView.updateBatch('${batchId}');\">
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>LOT ID</label>
                        <input type=\"text\" class=\"form-control\" id=\"editLotId\" value=\"${batch.id}\" required>
                    </div>
                    <div class=\"form-group\">
                        <label>Produit</label>
                        <input type=\"text\" class=\"form-control\" id=\"editProduct\" value=\"${app.escapeHtml(batch.product)}\" required>
                    </div>

                    <div class=\"form-group\">
                        <label>Quantité</label>
                        <input type=\"number\" class=\"form-control\" id=\"editQuantity\" value=\"${batch.quantity}\" required min=\"1\">
                    </div>
                    <div class=\"form-group\">
                        <label>Unité</label>
                        <select class=\"form-control\" id=\"editUnit\">
                            <option value=\"pots\" ${batch.unit === 'pots' ? 'selected' : ''}>pots</option>
                            <option value=\"barquettes\" ${batch.unit === 'barquettes' ? 'selected' : ''}>barquettes</option>
                            <option value=\"moules\" ${batch.unit === 'moules' ? 'selected' : ''}>moules</option>
                            <option value=\"kg\" ${batch.unit === 'kg' ? 'selected' : ''}>kg</option>
                            <option value=\"L\" ${batch.unit === 'L' ? 'selected' : ''}>L</option>
                        </select>
                    </div>
                </div>
                <div class=\"form-row\">
                    <div class=\"form-group\">
                        <label>Date</label>
                        <input type=\"date\" class=\"form-control\" id=\"editDate\" value=\"${batch.date}\" required>
                    </div>
                    <div class=\"form-group\">
                        <label>Lot Fournisseur</label>
                        <input type=\"text\" class=\"form-control\" id=\"editSupplierLot\" value=\"${batch.supplierLot}\" required>
                    </div>
                </div>
            </form>
        `;

        app.openModal('Modifier le Lot', content, () => {
            return TraceabilityView.updateBatch(batchId);
        });
    }

    function updateBatch(batchId) {
        const product = document.getElementById('editProduct').value.trim();
        const quantity = parseInt(document.getElementById('editQuantity').value);
        const unit = document.getElementById('editUnit').value;
        const date = document.getElementById('editDate').value;
        const supplierLot = document.getElementById('editSupplierLot').value.trim();
        const newLotId = document.getElementById('editLotId').value.trim();

        if (!product || !quantity || !date || !supplierLot || !newLotId) {
            app.showToast('Veuillez remplir tous les champs', 'warning');
            return false;
        }

        if (newLotId !== batchId) {
            // Check if new ID already exists
            const existing = DataStore.getById('batches', newLotId);
            if (existing) {
                app.showToast('Ce LOT ID existe déjà', 'error');
                return false;
            }

            // Delete old record, create new one with updated ID
            const oldBatch = DataStore.getById('batches', batchId);
            DataStore.deleteItem('batches', batchId);
            const updatedBatch = { ...oldBatch, id: newLotId, product, quantity, unit, date, supplierLot };
            DataStore.addItem('batches', updatedBatch);
            app.showToast(`LOT ID changé vers ${newLotId}`, 'success');
        } else {
            // Just update existing record
            DataStore.updateItem('batches', batchId, { product, quantity, unit, date, supplierLot });
            app.showToast('Lot mis à jour', 'success');
        }

        app.loadView('traceability');
        return true;
    }

    function deleteBatch(batchId) {
        if (confirm(`Supprimer définitivement le lot ${batchId} ?`)) {
            DataStore.deleteItem('batches', batchId);
            app.showToast('Lot supprimé', 'warning');
            app.loadView('traceability');
        }
    }

    function printBatch(batchId) {
        window.print();
    }

    return {
        render,
        init,
        filterBatches,
        showBatchDetail,
        advanceStep,
        openAddBatchModal,
        saveBatch,
        editBatch,
        updateBatch,
        deleteBatch,
        printBatch
    };
})();
