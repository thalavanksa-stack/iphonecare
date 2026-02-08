/**
 * Gadget Repair Shop Management
 * With Advanced Sales Analytics & Inventory Integration
 */

const app = {
    data: {
        services: [],
        inventory: [],
        sales: [],
        credentials: {},
    },

    currentUser: null,
    selectedRole: null,
    currentManagerTab: 'sales',
    currentTechTab: 'new',
    confirmCallback: null,

    init() {
        this.loadData();
        this.loadCredentials();
        this.setupTouchFeedback();
    },

    loadData() {
        const storedServices = localStorage.getItem('services');
        const storedInventory = localStorage.getItem('inventory');
        const storedSales = localStorage.getItem('sales');

        if (storedServices) {
            this.data.services = JSON.parse(storedServices);
        } else {
            this.seedServices();
        }

        if (storedInventory) {
            this.data.inventory = JSON.parse(storedInventory);
        } else {
            this.seedInventory();
        }

        if (storedSales) {
            this.data.sales = JSON.parse(storedSales);
        } else {
            this.data.sales = [];
        }

        this.saveData();
    },

    loadCredentials() {
        const stored = localStorage.getItem('credentials');
        if (stored) {
            this.data.credentials = JSON.parse(stored);
        } else {
            this.data.credentials = {
                manager: { password: 'manager123', securityQuestion: 'What is your store name?', securityAnswer: 'TechShop' },
                technician: { password: 'tech123', securityQuestion: 'What is your employee ID?', securityAnswer: '001' },
                customer: { password: 'customer123', securityQuestion: 'What is your phone number?', securityAnswer: '555-0000' },
                partner: { password: 'partner123', securityQuestion: 'What is your company name?', securityAnswer: 'TechPartners' }
            };
            localStorage.setItem('credentials', JSON.stringify(this.data.credentials));
        }
    },

    saveData() {
        localStorage.setItem('services', JSON.stringify(this.data.services));
        localStorage.setItem('inventory', JSON.stringify(this.data.inventory));
        localStorage.setItem('sales', JSON.stringify(this.data.sales));
    },

    saveCredentials() {
        localStorage.setItem('credentials', JSON.stringify(this.data.credentials));
    },

    seedServices() {
        this.data.services = [
            {
                id: 'SRV-001',
                customerName: 'John Doe',
                phone: '555-0123',
                deviceModel: 'iPhone 13',
                deviceImei: '123456789',
                issue: 'Screen Replacement',
                priority: 'High',
                status: 'New',
                estimatedCost: 150,
                technicianNotes: '',
                date: new Date().toISOString()
            },
            {
                id: 'SRV-002',
                customerName: 'Jane Smith',
                phone: '555-0124',
                deviceModel: 'Samsung S21',
                deviceImei: '987654321',
                issue: 'Battery Replacement',
                priority: 'Medium',
                status: 'Current',
                estimatedCost: 80,
                technicianNotes: 'Battery ordered',
                date: new Date().toISOString()
            },
            {
                id: 'SRV-003',
                customerName: 'Mike Johnson',
                phone: '555-0125',
                deviceModel: 'Google Pixel 6',
                deviceImei: '456789123',
                issue: 'Charging Port Repair',
                priority: 'Low',
                status: 'Waiting',
                estimatedCost: 60,
                technicianNotes: 'Waiting for part',
                date: new Date().toISOString()
            }
        ];
    },

    seedInventory() {
        this.data.inventory = [
            { id: 'PRD-001', name: 'iPhone 13 Screen', category: 'Screen', price: 100, costPrice: 60, stock: 5, totalSold: 12, description: 'OLED display' },
            { id: 'PRD-002', name: 'Samsung S21 Battery', category: 'Battery', price: 40, costPrice: 25, stock: 2, totalSold: 8, description: '3000mAh' },
            { id: 'PRD-003', name: 'USB-C Cable', category: 'Accessory', price: 15, costPrice: 8, stock: 50, totalSold: 45, description: 'Fast charging' },
            { id: 'PRD-004', name: 'Screen Protector', category: 'Accessory', price: 10, costPrice: 4, stock: 0, totalSold: 35, description: 'Tempered glass' },
            { id: 'PRD-005', name: 'Phone Case', category: 'Accessory', price: 25, costPrice: 12, stock: 15, totalSold: 22, description: 'Shockproof' }
        ];
    },

    setupTouchFeedback() {
        document.addEventListener('click', (e) => {
            if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
                if (navigator.vibrate) navigator.vibrate(10);
            }
        });
    },

    /* Authentication */
    selectRole(role) {
        this.selectedRole = role;
        const modal = document.getElementById('password-modal');
        document.getElementById('password-modal-title').textContent = `${role.charAt(0).toUpperCase() + role.slice(1)} Login`;
        document.getElementById('password-input').value = '';
        this.openModal('password-modal');
    },

    verifyPassword(e) {
        e.preventDefault();
        const password = document.getElementById('password-input').value;
        const correct = this.data.credentials[this.selectedRole].password;

        if (password === correct) {
            this.login(this.selectedRole);
            this.closeModal();
        } else {
            alert('❌ Incorrect password! Try again.');
            document.getElementById('password-input').value = '';
        }
    },

    cancelLogin() {
        this.selectedRole = null;
        this.closeModal();
    },

    showPasswordReset() {
        if (!this.selectedRole) return;

        const cred = this.data.credentials[this.selectedRole];
        document.getElementById('security-question').textContent = cred.securityQuestion;
        document.getElementById('security-answer').value = '';
        document.getElementById('new-password').value = '';
        document.getElementById('confirm-password').value = '';

        this.closeModal();
        this.openModal('reset-modal');
    },

    resetPassword(e) {
        e.preventDefault();
        const answer = document.getElementById('security-answer').value.trim();
        const newPass = document.getElementById('new-password').value;
        const confirmPass = document.getElementById('confirm-password').value;

        const cred = this.data.credentials[this.selectedRole];

        if (answer.toLowerCase() !== cred.securityAnswer.toLowerCase()) {
            alert('❌ Incorrect answer to security question!');
            return;
        }

        if (newPass !== confirmPass) {
            alert('❌ Passwords do not match!');
            return;
        }

        if (newPass.length < 6) {
            alert('❌ Password must be at least 6 characters!');
            return;
        }

        this.data.credentials[this.selectedRole].password = newPass;
        this.saveCredentials();
        alert('✅ Password reset successfully!');
        this.closeResetModal();
    },

    closeResetModal() {
        document.getElementById('reset-modal').classList.remove('active');
        document.getElementById('modal-overlay').classList.remove('active');
        this.selectedRole = null;
    },

    login(role) {
        this.currentUser = role;
        this.hideAllScreens();

        if (role === 'manager') {
            document.getElementById('manager-dashboard').classList.add('active');
            this.currentManagerTab = 'sales';
            this.renderManagerDashboard();
        } else if (role === 'technician') {
            document.getElementById('technician-dashboard').classList.add('active');
            this.currentTechTab = 'new';
            this.renderTechnicianDashboard();
        } else if (role === 'customer') {
            document.getElementById('customer-portal').classList.add('active');
            this.renderCustomerPortal();
        } else if (role === 'partner') {
            document.getElementById('partner-dashboard').classList.add('active');
            this.renderPartnerPortal();
        }
    },

    logout() {
        this.currentUser = null;
        this.selectedRole = null;
        this.hideAllScreens();
        document.getElementById('login-screen').classList.add('active');
    },

    hideAllScreens() {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    },

    /* Manager Dashboard */
    switchManagerTab(tab) {
        this.currentManagerTab = tab;

        // Update sidebar + bottom nav
        document.querySelectorAll('#manager-dashboard .nav-item, #manager-dashboard .sidebar-item').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');

        // Update panels
        document.querySelectorAll('#manager-dashboard .tab-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(`manager-${tab}`).classList.add('active');

        this.renderManagerDashboard();
    },

    renderManagerDashboard() {
        if (this.currentManagerTab === 'sales') this.renderManagerSales();
        if (this.currentManagerTab === 'services') this.renderManagerServices();
        if (this.currentManagerTab === 'inventory') this.renderManagerInventory();
        if (this.currentManagerTab === 'reports') this.renderManagerReports();
    },

    renderManagerSales() {
        const container = document.getElementById('manager-sales');
        const totalRevenue = this.data.sales.reduce((acc, sale) => acc + sale.totalAmount, 0);
        const totalSales = this.data.sales.length;
        const avgSale = totalSales > 0 ? totalRevenue / totalSales : 0;
        const completedServices = this.data.services.filter(s => s.status === 'Completed' || s.status === 'Return').length;

        let html = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                <div class="section-header" style="margin:0;"><h2>Sales Overview</h2></div>
                <button class="btn-primary" style="width:auto; padding:12px 24px; min-height:auto;" onclick="app.openAddSaleModal()">+ Add Sale</button>
            </div>
            
            <div class="stats-container">
                <div class="stat-card">
                    <div class="stat-label">Total Revenue</div>
                    <div class="stat-value">$${totalRevenue.toFixed(2)}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Product Sales</div>
                    <div class="stat-value">${this.data.sales.filter(s => !s.isLegacy).length}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Avg Sale</div>
                    <div class="stat-value">$${avgSale.toFixed(2)}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Services Done</div>
                    <div class="stat-value">${completedServices}</div>
                </div>
            </div>
            
            <div class="section-header">
                <h2>Recent Sales</h2>
            </div>
            <div class="report-list">
                ${this.data.sales.length > 0 ? this.data.sales.map(s => `
                    <div class="report-item">
                        <div style="display:flex; justify-content:space-between; align-items:start; gap:12px;">
                            <div style="flex:1;">
                                <div class="report-date">${new Date(s.date).toLocaleDateString()}</div>
                                <div class="report-desc">
                                    ${s.isLegacy ? `${s.description} <span style="font-size:11px; color:var(--text-secondary);">(Legacy)</span>` :
                `${s.productName} <span style="color:var(--text-secondary); font-size:14px;">× ${s.quantity}</span>`}
                                </div>
                                <div class="report-amount">$${s.totalAmount.toFixed(2)}</div>
                            </div>
                            ${!s.isService ? `<div class="card-actions">
                                <button class="icon-btn delete" onclick="app.deleteSale('${s.id}')" title="Delete">🗑️</button>
                            </div>` : ''}
                        </div>
                    </div>
                `).join('') : '<div class="empty-state"><div class="empty-state-icon">📊</div><div class="empty-state-text">No sales yet</div></div>'}
            </div>
        `;
        container.innerHTML = html;
    },

    renderManagerServices() {
        const container = document.getElementById('manager-services');

        let html = `
            <div class="stats-container">
                <div class="stat-card">
                    <div class="stat-label">Total Services</div>
                    <div class="stat-value">${this.data.services.length}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Active</div>
                    <div class="stat-value">${this.data.services.filter(s => s.status !== 'Completed' && s.status !== 'Return').length}</div>
                </div>
            </div>
            
            <div class="section-header">
                <h2>All Services</h2>
            </div>
            <div class="service-list">
                ${this.data.services.map(s => `
                    <div class="service-item priority-${s.priority}">
                        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                            <div class="task-id">${s.id}</div>
                            <div class="card-actions">
                                <button class="icon-btn" onclick="app.editService('${s.id}')" title="Edit">✏️</button>
                                <button class="icon-btn" onclick="app.openEditTaskModal('${s.id}')" title="Update Status">🔄</button>
                                <button class="icon-btn delete" onclick="app.deleteService('${s.id}')" title="Delete">🗑️</button>
                            </div>
                        </div>
                        <div class="task-title">${s.deviceModel}</div>
                        <div class="task-meta"><strong>Customer:</strong> ${s.customerName}</div>
                        <div class="task-meta"><strong>Issue:</strong> ${s.issue}</div>
                        <div class="task-meta"><strong>Status:</strong> <span class="badge badge-${s.status.toLowerCase()}">${s.status}</span></div>
                        <div class="task-meta"><strong>Priority:</strong> <span class="badge badge-${s.priority.toLowerCase()}">${s.priority}</span></div>
                        <div class="task-meta"><strong>Est. Cost:</strong> $${s.estimatedCost}</div>
                        ${s.technicianNotes ? `<div class="task-meta"><strong>Notes:</strong> ${s.technicianNotes}</div>` : ''}
                    </div>
                `).join('')}
            </div>
        `;
        container.innerHTML = html;
    },

    renderManagerInventory() {
        const container = document.getElementById('manager-inventory');
        const totalValue = this.data.inventory.reduce((acc, p) => acc + (p.price * p.stock), 0);
        const lowStock = this.data.inventory.filter(p => p.stock < 5 && p.stock > 0).length;

        let html = `
            <div class="stats-container">
                <div class="stat-card">
                    <div class="stat-label">Total Products</div>
                    <div class="stat-value">${this.data.inventory.length}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Inventory Value</div>
                    <div class="stat-value">$${totalValue.toFixed(2)}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Low Stock</div>
                    <div class="stat-value">${lowStock}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Out of Stock</div>
                    <div class="stat-value">${this.data.inventory.filter(p => p.stock === 0).length}</div>
                </div>
            </div>
            
            <div class="section-header">
                <h2>Products</h2>
            </div>
            <div class="inventory-list">
                ${this.data.inventory.map(p => `
                    <div class="inventory-item">
                        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                            <div class="product-name">${p.name}</div>
                            <div class="card-actions">
                                <button class="icon-btn" onclick="app.editProduct('${p.id}')" title="Edit">✏️</button>
                                <button class="icon-btn delete" onclick="app.deleteProduct('${p.id}')" title="Delete">🗑️</button>
                            </div>
                        </div>
                        <div class="product-category">${p.category}</div>
                        ${p.supplier ? `<div style="font-size:13px; color:var(--text-secondary); margin-top:4px;">📦 Supplier: ${p.supplier}${p.supplierContact ? ` (${p.supplierContact})` : ''}</div>` : ''}
                        <div class="product-footer">
                            <div class="product-price">$${p.price}</div>
                            <div>
                                <span class="stock-badge ${this.getStockClass(p.stock)}">${this.getStockStatus(p.stock)}</span>
                                <span style="margin-left:8px; font-size:14px; color:var(--text-secondary);">Qty: ${p.stock}</span>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        container.innerHTML = html;
    },

    renderManagerReports() {
        const container = document.getElementById('manager-reports');
        const analytics = this.calculateAnalytics();

        let html = `
            <div class="section-header">
                <h2>📈 Performance Analytics</h2>
            </div>
            
            <div class="stats-container">
                <div class="stat-card">
                    <div class="stat-label">Total Revenue</div>
                    <div class="stat-value">$${analytics.totalRevenue.toFixed(2)}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Total Profit</div>
                    <div class="stat-value" style="color:var(--success);">$${analytics.totalProfit.toFixed(2)}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Items Sold</div>
                    <div class="stat-value">${analytics.totalItemsSold}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Avg Transaction</div>
                    <div class="stat-value">$${analytics.avgTransaction.toFixed(2)}</div>
                </div>
            </div>
            
            <div class="section-header">
                <h2>🏆 Best Selling Products</h2>
            </div>
            <div style="background:var(--bg-secondary); border-radius:var(--radius-md); padding:var(--spacing-lg); box-shadow:var(--shadow-sm); margin-bottom:var(--spacing-lg);">
                ${analytics.bestSellers.length > 0 ? analytics.bestSellers.map((p, idx) => `
                    <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid var(--border);">
                        <div style="display:flex; align-items:center; gap:12px;">
                            <div style="font-size:20px; font-weight:700; color:var(--text-secondary); width:30px;">#${idx + 1}</div>
                            <div>
                                <div style="font-weight:600;">${p.name}</div>
                                <div style="font-size:13px; color:var(--text-secondary);">${p.category}</div>
                            </div>
                        </div>
                        <div style="text-align:right;">
                            <div style="font-weight:700; color:var(--primary);">${p.totalSold} sold</div>
                            <div style="font-size:13px; color:var(--text-secondary);">$${(p.totalSold * p.price).toFixed(2)} revenue</div>
                        </div>
                    </div>
                `).join('') : '<p style="text-align:center; color:var(--text-secondary); padding:20px;">No sales data yet</p>'}
            </div>
            
            <div class="section-header">
                <h2>📦 Inventory Alerts</h2>
            </div>
            <div style="background:var(--bg-secondary); border-radius:var(--radius-md); padding:var(--spacing-lg); box-shadow:var(--shadow-sm); margin-bottom:var(--spacing-lg);">
                ${analytics.stockAlerts.length > 0 ? analytics.stockAlerts.map(p => `
                    <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid var(--border);">
                        <div>
                            <div style="font-weight:600;">${p.name}</div>
                            <div style="font-size:13px; color:var(--text-secondary);">${p.category}</div>
                        </div>
                        <span class="stock-badge ${this.getStockClass(p.stock)}">${this.getStockStatus(p.stock)} (${p.stock})</span>
                    </div>
                `).join('') : '<p style="text-align:center; color:var(--text-secondary); padding:20px;">✅ All products in stock</p>'}
            </div>
            
            <div class="section-header">
                <h2>📊 Sales by Category</h2>
            </div>
            <div style="background:var(--bg-secondary); border-radius:var(--radius-md); padding:var(--spacing-lg); box-shadow:var(--shadow-sm);">
                ${Object.keys(analytics.salesByCategory).length > 0 ? Object.entries(analytics.salesByCategory).map(([cat, data]) => {
            const percentage = (data.revenue / analytics.totalRevenue * 100).toFixed(1);
            return `
                    <div style="margin-bottom:20px;">
                        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                            <span style="font-weight:600;">${cat}</span>
                            <span style="color:var(--primary); font-weight:700;">$${data.revenue.toFixed(2)}</span>
                        </div>
                        <div style="background:var(--bg-primary); height:24px; border-radius:12px; overflow:hidden;">
                            <div style="background:var(--primary); height:100%; width:${percentage}%; display:flex; align-items:center; justify-content:flex-end; padding-right:8px;">
                                <span style="color:white; font-size:12px; font-weight:600;">${percentage}%</span>
                            </div>
                        </div>
                        <div style="font-size:13px; color:var(--text-secondary); margin-top:4px;">${data.quantity} items sold</div>
                    </div>
                `}).join('') : '<p style="text-align:center; color:var(--text-secondary); padding:20px;">No sales data yet</p>'}
            </div>
        `;
        container.innerHTML = html;
    },

    calculateAnalytics() {
        const productSales = this.data.sales.filter(s => !s.isLegacy && !s.isService);

        const totalRevenue = this.data.sales.reduce((sum, s) => sum + s.totalAmount, 0);
        const totalProfit = productSales.reduce((sum, s) => {
            const product = this.data.inventory.find(p => p.id === s.productId);
            if (product) {
                return sum + ((s.unitPrice - product.costPrice) * s.quantity);
            }
            return sum;
        }, 0);

        const totalItemsSold = productSales.reduce((sum, s) => sum + s.quantity, 0);
        const avgTransaction = this.data.sales.length > 0 ? totalRevenue / this.data.sales.length : 0;

        const bestSellers = [...this.data.inventory]
            .filter(p => p.totalSold > 0)
            .sort((a, b) => b.totalSold - a.totalSold)
            .slice(0, 5);

        const stockAlerts = this.data.inventory.filter(p => p.stock < 5).sort((a, b) => a.stock - b.stock);

        const salesByCategory = {};
        productSales.forEach(s => {
            const product = this.data.inventory.find(p => p.id === s.productId);
            if (product) {
                if (!salesByCategory[product.category]) {
                    salesByCategory[product.category] = { revenue: 0, quantity: 0 };
                }
                salesByCategory[product.category].revenue += s.totalAmount;
                salesByCategory[product.category].quantity += s.quantity;
            }
        });

        return {
            totalRevenue,
            totalProfit,
            totalItemsSold,
            avgTransaction,
            bestSellers,
            stockAlerts,
            salesByCategory
        };
    },

    handleManagerFAB() {
        if (this.currentManagerTab === 'services') {
            this.openAddServiceModal();
        } else if (this.currentManagerTab === 'inventory') {
            this.openAddProductModal();
        } else if (this.currentManagerTab === 'sales') {
            this.openAddSaleModal();
        }
    },

    /* CRUD - Sales */
    openAddSaleModal() {
        document.getElementById('sale-modal-title').textContent = 'Add Sale';
        const form = document.querySelector('#modal-sale form');
        form.reset();
        form.querySelector('[name="date"]').value = new Date().toISOString().split('T')[0];

        // Populate product dropdown
        const productSelect = document.getElementById('sale-product-select');
        productSelect.innerHTML = '<option value="">-- Choose a product --</option>';
        this.data.inventory.filter(p => p.stock > 0).forEach(p => {
            const option = document.createElement('option');
            option.value = p.id;
            option.textContent = `${p.name} - $${p.price} (${p.stock} in stock)`;
            productSelect.appendChild(option);
        });

        this.openModal('modal-sale');
    },

    updateSaleCalculation() {
        const productId = document.getElementById('sale-product-select').value;
        const quantity = parseInt(document.getElementById('sale-quantity').value) || 1;

        if (!productId) {
            document.getElementById('sale-unit-price').value = '';
            document.getElementById('sale-total-amount').value = '';
            document.getElementById('stock-warning').style.display = 'none';
            return;
        }

        const product = this.data.inventory.find(p => p.id === productId);
        if (product) {
            document.getElementById('sale-unit-price').value = product.price.toFixed(2);
            document.getElementById('sale-total-amount').value = (product.price * quantity).toFixed(2);

            const warning = document.getElementById('stock-warning');
            if (quantity > product.stock) {
                warning.textContent = `⚠️ Only ${product.stock} units available!`;
                warning.style.display = 'block';
            } else {
                warning.style.display = 'none';
            }
        }
    },

    deleteSale(id) {
        const sale = this.data.sales.find(s => s.id === id);
        this.showConfirmDialog(`Delete this sale?`, () => {
            // Restore stock if product sale
            if (!sale.isLegacy && !sale.isService && sale.productId) {
                const product = this.data.inventory.find(p => p.id === sale.productId);
                if (product) {
                    product.stock += sale.quantity;
                    product.totalSold -= sale.quantity;
                }
            }

            this.data.sales = this.data.sales.filter(s => s.id !== id);
            this.saveData();
            this.renderManagerSales();
        });
    },

    submitSale(e) {
        e.preventDefault();
        const fd = new FormData(e.target);

        const productId = fd.get('productId');
        const quantity = parseInt(fd.get('quantity'));
        const product = this.data.inventory.find(p => p.id === productId);

        if (!product) {
            alert('❌ Please select a product!');
            return;
        }

        if (quantity > product.stock) {
            alert(`❌ Insufficient stock! Only ${product.stock} units available.`);
            return;
        }

        // Reduce stock
        product.stock -= quantity;
        product.totalSold = (product.totalSold || 0) + quantity;

        // Create sale
        const sale = {
            id: 'SALE-' + (this.data.sales.length + 1).toString().padStart(3, '0'),
            productId: product.id,
            productName: product.name,
            category: product.category,
            quantity: quantity,
            unitPrice: product.price,
            totalAmount: product.price * quantity,
            date: new Date(fd.get('date')).toISOString(),
            soldBy: 'manager',
            isLegacy: false,
            isService: false
        };

        this.data.sales.push(sale);
        this.saveData();
        this.closeModal();
        this.renderManagerSales();
        this.renderManagerInventory(); // Update inventory display
        e.target.reset();

        alert(`✅ Sale recorded! ${quantity} × ${product.name} - $${sale.totalAmount.toFixed(2)}`);
    },

    /* CRUD - Services */
    openAddServiceModal() {
        document.getElementById('service-modal-title').textContent = 'New Service';
        const form = document.querySelector('#modal-service form');
        form.reset();
        form.querySelector('[name="serviceId"]').value = '';
        this.openModal('modal-service');
    },

    editService(id) {
        const service = this.data.services.find(s => s.id === id);
        if (!service) return;

        document.getElementById('service-modal-title').textContent = 'Edit Service';
        const form = document.querySelector('#modal-service form');
        form.querySelector('[name="serviceId"]').value = service.id;
        form.querySelector('[name="customerName"]').value = service.customerName;
        form.querySelector('[name="customerPhone"]').value = service.phone;
        form.querySelector('[name="deviceModel"]').value = service.deviceModel;
        form.querySelector('[name="deviceImei"]').value = service.deviceImei || '';
        form.querySelector('[name="issueDescription"]').value = service.issue;
        form.querySelector('[name="priority"]').value = service.priority;
        form.querySelector('[name="estimatedCost"]').value = service.estimatedCost;
        this.openModal('modal-service');
    },

    deleteService(id) {
        const service = this.data.services.find(s => s.id === id);
        this.showConfirmDialog(`Delete service ${service.id} for ${service.customerName}?`, () => {
            this.data.services = this.data.services.filter(s => s.id !== id);
            this.saveData();
            this.renderManagerServices();
        });
    },

    submitService(e) {
        e.preventDefault();
        const fd = new FormData(e.target);
        const id = fd.get('serviceId');

        const serviceData = {
            customerName: fd.get('customerName'),
            phone: fd.get('customerPhone'),
            deviceModel: fd.get('deviceModel'),
            deviceImei: fd.get('deviceImei'),
            issue: fd.get('issueDescription'),
            priority: fd.get('priority'),
            estimatedCost: parseFloat(fd.get('estimatedCost'))
        };

        if (id) {
            const index = this.data.services.findIndex(s => s.id === id);
            this.data.services[index] = { ...this.data.services[index], ...serviceData };
        } else {
            serviceData.id = 'SRV-' + (this.data.services.length + 1).toString().padStart(3, '0');
            serviceData.status = 'New';
            serviceData.technicianNotes = '';
            serviceData.date = new Date().toISOString();
            this.data.services.push(serviceData);
        }

        this.saveData();
        this.closeModal();
        this.renderManagerServices();
        e.target.reset();
    },

    /* CRUD - Products */
    openAddProductModal() {
        document.getElementById('product-modal-title').textContent = 'New Product';
        const form = document.querySelector('#modal-product form');
        form.reset();
        form.querySelector('[name="productId"]').value = '';
        this.openModal('modal-product');
    },

    editProduct(id) {
        const product = this.data.inventory.find(p => p.id === id);
        if (!product) return;

        document.getElementById('product-modal-title').textContent = 'Edit Product';
        const form = document.querySelector('#modal-product form');
        form.querySelector('[name="productId"]').value = product.id;
        form.querySelector('[name="productName"]').value = product.name;
        form.querySelector('[name="category"]').value = product.category;
        form.querySelector('[name="supplier"]').value = product.supplier || '';
        form.querySelector('[name="supplierContact"]').value = product.supplierContact || '';
        form.querySelector('[name="price"]').value = product.price;
        form.querySelector('[name="stock"]').value = product.stock;
        form.querySelector('[name="description"]').value = product.description || '';
        this.openModal('modal-product');
    },

    deleteProduct(id) {
        const product = this.data.inventory.find(p => p.id === id);
        this.showConfirmDialog(`Delete product "${product.name}"?`, () => {
            this.data.inventory = this.data.inventory.filter(p => p.id !== id);
            this.saveData();
            this.renderManagerInventory();
            if (this.currentUser === 'customer') this.renderCustomerProducts();
        });
    },

    submitProduct(e) {
        e.preventDefault();
        const fd = new FormData(e.target);
        const id = fd.get('productId');

        const productData = {
            name: fd.get('productName'),
            category: fd.get('category'),
            supplier: fd.get('supplier') || '',
            supplierContact: fd.get('supplierContact') || '',
            price: parseFloat(fd.get('price')),
            stock: parseInt(fd.get('stock')),
            description: fd.get('description') || ''
        };

        if (id) {
            const index = this.data.inventory.findIndex(p => p.id === id);
            this.data.inventory[index] = { ...this.data.inventory[index], ...productData };
        } else {
            productData.id = 'PRD-' + (this.data.inventory.length + 1).toString().padStart(3, '0');
            productData.costPrice = productData.price * 0.6; // Default 40% margin
            productData.totalSold = 0;
            this.data.inventory.push(productData);
        }

        this.saveData();
        this.closeModal();
        this.renderManagerInventory();
        e.target.reset();
    },

    /* Technician Dashboard */
    switchTechTab(status) {
        this.currentTechTab = status;

        document.querySelectorAll('.chip-tab').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.closest('.chip-tab').classList.add('active');

        this.renderTechnicianDashboard();
    },

    renderTechnicianDashboard() {
        this.updateTaskBadges();

        const container = document.getElementById('tech-task-container');
        const statusMap = {
            'new': 'New',
            'current': 'Current',
            'waiting': 'Waiting',
            'completed': 'Completed',
            'return': 'Return'
        };

        const targetStatus = statusMap[this.currentTechTab];
        const tasks = this.data.services.filter(s => s.status === targetStatus);

        if (tasks.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📋</div>
                    <div class="empty-state-text">No tasks in this category</div>
                </div>
            `;
            return;
        }

        container.innerHTML = tasks.map(t => `
            <div class="task-card priority-${t.priority}">
                <div class="task-id">${t.id}</div>
                <div class="task-title">${t.deviceModel}</div>
                <div class="task-meta"><strong>Customer:</strong> ${t.customerName}</div>
                <div class="task-meta"><strong>Phone:</strong> ${t.phone}</div>
                <div class="task-meta"><strong>Issue:</strong> ${t.issue}</div>
                <div class="task-meta"><strong>Priority:</strong> <span class="badge badge-${t.priority.toLowerCase()}">${t.priority}</span></div>
                <div class="task-meta"><strong>Est. Cost:</strong> $${t.estimatedCost}</div>
                ${t.technicianNotes ? `<div class="task-meta"><strong>Notes:</strong> ${t.technicianNotes}</div>` : ''}
                <div class="task-actions">
                    <button class="btn-primary" onclick="app.openEditTaskModal('${t.id}')">Update Status</button>
                </div>
            </div>
        `).join('');
    },

    updateTaskBadges() {
        const statusMap = {
            'new': 'New',
            'current': 'Current',
            'waiting': 'Waiting',
            'completed': 'Completed',
            'return': 'Return'
        };

        Object.keys(statusMap).forEach(key => {
            const count = this.data.services.filter(s => s.status === statusMap[key]).length;
            const badge = document.getElementById(`badge-${key}`);
            if (badge) badge.textContent = count;
        });
    },

    openEditTaskModal(id) {
        const task = this.data.services.find(s => s.id === id);
        if (!task) return;

        const modal = document.getElementById('modal-edit-task');
        modal.querySelector('[name="serviceId"]').value = task.id;
        modal.querySelector('#task-status-select').value = task.status;
        modal.querySelector('[name="technicianNotes"]').value = task.technicianNotes || '';
        this.handleStatusChange(task.status);

        document.getElementById('modal-task-info').innerHTML = `
            <p><strong>Service ID:</strong> ${task.id}</p>
            <p><strong>Device:</strong> ${task.deviceModel}</p>
            <p><strong>Issue:</strong> ${task.issue}</p>
            <p><strong>Customer:</strong> ${task.customerName}</p>
        `;

        this.openModal('modal-edit-task');
    },

    handleStatusChange(status) {
        const costField = document.getElementById('actual-cost-field');
        if (status === 'Completed' || status === 'Return') {
            costField.style.display = 'flex';
            document.querySelector('[name="actualCost"]').required = true;
        } else {
            costField.style.display = 'none';
            document.querySelector('[name="actualCost"]').required = false;
        }
    },

    submitTaskUpdate(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const id = formData.get('serviceId');
        const status = formData.get('status');
        const notes = formData.get('technicianNotes');
        const actualCost = formData.get('actualCost');

        const taskIndex = this.data.services.findIndex(s => s.id === id);
        if (taskIndex > -1) {
            this.data.services[taskIndex].status = status;
            this.data.services[taskIndex].technicianNotes = notes;

            if ((status === 'Completed' || status === 'Return') && actualCost) {
                const saleExists = this.data.sales.find(s => s.description && s.description.includes(id));
                if (!saleExists) {
                    const sale = {
                        id: 'SALE-' + (this.data.sales.length + 1).toString().padStart(3, '0'),
                        description: `Service ${id} - ${this.data.services[taskIndex].deviceModel}`,
                        totalAmount: parseFloat(actualCost),
                        date: new Date().toISOString(),
                        soldBy: 'technician',
                        isLegacy: true,
                        isService: true
                    };
                    this.data.sales.push(sale);
                }
            }

            this.saveData();
            this.closeModal();
            this.renderTechnicianDashboard();
        }
    },

    /* Customer Portal */
    renderCustomerPortal() {
        this.renderCustomerProducts();
    },

    searchService() {
        const input = document.getElementById('service-search-input').value.trim().toUpperCase();
        const resultDiv = document.getElementById('service-status-result');
        const service = this.data.services.find(s => s.id === input);

        if (service) {
            resultDiv.innerHTML = `
                <div class="card" style="margin-top:16px;">
                    <div class="card-header">
                        <span class="card-title">${service.id}</span>
                        <span class="badge badge-${service.status.toLowerCase()}">${service.status}</span>
                    </div>
                    <div class="task-meta"><strong>Device:</strong> ${service.deviceModel}</div>
                    <div class="task-meta"><strong>Issue:</strong> ${service.issue}</div>
                    <div class="task-meta"><strong>Est. Cost:</strong> $${service.estimatedCost}</div>
                    ${service.technicianNotes ? `<div class="task-meta" style="margin-top:12px;"><strong>Update:</strong> ${service.technicianNotes}</div>` : ''}
                </div>
            `;
        } else {
            resultDiv.innerHTML = `<p style="color:var(--error); margin-top:16px; text-align:center;">Service code not found</p>`;
        }
    },

    renderCustomerProducts() {
        const container = document.getElementById('customer-products');
        container.innerHTML = this.data.inventory.map(p => `
            <div class="product-card">
                <div class="product-name">${p.name}</div>
                <div class="product-category">${p.category}</div>
                ${p.description ? `<p style="font-size:13px; color:var(--text-secondary); margin:8px 0;">${p.description}</p>` : ''}
                <div class="product-footer">
                    <div class="product-price">$${p.price}</div>
                    <span class="stock-badge ${this.getStockClass(p.stock)}">${this.getStockStatus(p.stock)}</span>
                </div>
            </div>
        `).join('');
    },

    filterProducts() {
        const query = document.getElementById('product-search').value.toLowerCase();
        const cards = document.querySelectorAll('.product-card');
        cards.forEach(card => {
            const text = card.textContent.toLowerCase();
            card.style.display = text.includes(query) ? 'block' : 'none';
        });
    },

    submitEnquiry(e) {
        e.preventDefault();
        alert("✅ Enquiry sent successfully! We'll contact you soon.");
        e.target.reset();
    },

    /* Partner Portal */
    renderPartnerPortal() {
        const statsContainer = document.getElementById('partner-stats');
        const salesList = document.getElementById('partner-sales-list');
        const servicesList = document.getElementById('partner-services-list');

        const analytics = this.calculateAnalytics();
        const completedServices = this.data.services.filter(s => s.status === 'Completed' || s.status === 'Return').length;
        const uniqueCustomers = new Set(this.data.services.map(s => s.customerName)).size;

        statsContainer.innerHTML = `
            <div class="stat-card">
                <div class="stat-label">Total Revenue</div>
                <div class="stat-value">$${analytics.totalRevenue.toFixed(2)}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Total Profit</div>
                <div class="stat-value" style="color:var(--success);">$${analytics.totalProfit.toFixed(2)}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Items Sold</div>
                <div class="stat-value">${analytics.totalItemsSold}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Customers</div>
                <div class="stat-value">${uniqueCustomers}</div>
            </div>
        `;

        // Enhanced sales report with product breakdown
        const html = `
            <div class="section-header"><h2>💰 Sales Report</h2></div>
            ${analytics.bestSellers.length > 0 ? `
                <div style="background:var(--bg-secondary); border-radius:var(--radius-md); padding:var(--spacing-lg); box-shadow:var(--shadow-sm); margin-bottom:var(--spacing-lg);">
                    <h3 style="margin-bottom:16px; font-size:16px;">Best Selling Products</h3>
                    ${analytics.bestSellers.map(p => `
                        <div style="display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid var(--border);">
                            <span>${p.name}</span>
                            <span style="font-weight:700; color:var(--primary);">${p.totalSold} sold</span>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
            
            <div class="section-header"><h2>🔧 Service Report</h2></div>
        `;

        salesList.innerHTML = html;

        servicesList.innerHTML = this.data.services.map(s => `
            <div class="report-item">
                <div class="report-date">${new Date(s.date).toLocaleDateString()}</div>
                <div class="report-desc">${s.id} - ${s.customerName} (${s.deviceModel})</div>
                <div style="margin-top:4px;">
                    <span class="badge badge-${s.status.toLowerCase()}">${s.status}</span>
                    <span style="margin-left:8px; font-weight:700; color:var(--primary);">$${s.estimatedCost}</span>
                </div>
            </div>
        `).join('');
    },

    /* Helpers */
    getStockStatus(qty) {
        if (qty === 0) return 'Out of Stock';
        if (qty < 5) return 'Low Stock';
        return 'In Stock';
    },

    getStockClass(qty) {
        if (qty === 0) return 'stock-out';
        if (qty < 5) return 'stock-low';
        return 'stock-in';
    },

    /* Confirmation Dialog */
    showConfirmDialog(message, callback) {
        document.getElementById('confirm-message').textContent = message;
        this.confirmCallback = callback;
        this.openModal('confirm-dialog');
    },

    confirmAction() {
        if (this.confirmCallback) {
            this.confirmCallback();
            this.confirmCallback = null;
        }
        this.closeConfirmDialog();
    },

    closeConfirmDialog() {
        document.getElementById('confirm-dialog').classList.remove('active');
        document.getElementById('modal-overlay').classList.remove('active');
        this.confirmCallback = null;
    },

    /* Modal Management */
    openModal(id) {
        document.getElementById(id).classList.add('active');
        document.getElementById('modal-overlay').classList.add('active');
        document.body.style.overflow = 'hidden';
    },

    closeModal() {
        document.querySelectorAll('.modal-sheet').forEach(m => m.classList.remove('active'));
        document.getElementById('modal-overlay').classList.remove('active');
        document.body.style.overflow = '';
    }
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
