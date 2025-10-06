class CRMGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.uiCanvas = document.getElementById('uiCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.uiCtx = this.uiCanvas.getContext('2d');
        
        // Game state
        this.gameState = 'playing'; // playing, paused, gameOver
        this.mode = 'card'; // 'card' or 'side-scroll' (default to card)
        this.score = 0;
        this.money = 5000; // Updated to match new budget
        this.quarterlyRevenue = 0;
        this.totalMarketingCosts = 0;
        this.totalCLVGenerated = 0;
        this.customersServed = 0;
        this.avgSatisfaction = 0;
        this.currentMonth = 1;
        
        // Customer management
        this.customers = [];
        this.selectedCustomer = null;
        this.customerSpawnTimer = 0;
        this.customerSpawnInterval = 3000; // 3 seconds
        
        // Card mode state
        this.cardCycleActive = true;
        this.cardCycleTimer = 0;
        this.cardCycleInterval = 120; // ms between flips
        this.cardCycleDuration = 2000; // ms until settle
        this.cardSettleAt = performance.now() + this.cardCycleDuration;
        
        // Power-up system
        this.powerUpManager = new PowerUpManager();
        
        // Game timing
        this.lastFrameTime = 0;
        this.deltaTime = 0;
        this.gameTime = 0;
        
        // Background elements
        this.backgroundElements = [];
        this.initBackground();
        
        // Initialize first customer based on mode
        if (this.mode === 'card') {
            this.spawnCenteredCustomer();
        }
        
        // Event listeners
        this.setupEventListeners();
        
        // UI elements
        this.updateUI();
        this.generatePowerUpButtons();
        
        // Start game loop
        this.gameLoop();
        
        console.log('🎮 CRM Game initialized!');
    }
    
    initBackground() {
        // Create parallax background elements using Zdog
        for (let i = 0; i < 15; i++) {
            this.backgroundElements.push({
                x: Math.random() * this.canvas.width * 2,
                y: Math.random() * this.canvas.height,
                speed: 0.1 + Math.random() * 0.3,
                type: Math.random() > 0.5 ? 'cloud' : 'building',
                scale: 0.3 + Math.random() * 0.7,
                color: ['#ecf0f1', '#bdc3c7', '#95a5a6'][Math.floor(Math.random() * 3)]
            });
        }
    }
    
    setupEventListeners() {
        // Mouse events for customer selection
        this.canvas.addEventListener('click', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            
            if (this.mode === 'card' && this.cardCycleActive) {
                // Settle immediately on click during cycling
                this.settleCardSelection();
                return;
            }
            this.handleCanvasClick(mouseX, mouseY);
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            switch (e.key) {
                case ' ':
                    e.preventDefault();
                    this.togglePause();
                    break;
                case 'Escape':
                    this.selectedCustomer = null;
                    this.updateCustomerInfo();
                    break;
            }
        });
    }
    
    handleCanvasClick(mouseX, mouseY) {
        // In card mode, there's only ever 0 or 1 customer centered
        if (this.mode === 'card') {
            const customer = this.customers[0];
            if (customer && customer.contains(mouseX, mouseY)) {
                this.selectCustomer(customer);
            }
            return;
        }
        // Check if clicking on a customer (side-scroll)
        let clickedCustomer = null;
        for (let customer of this.customers) {
            if (customer.contains(mouseX, mouseY)) {
                clickedCustomer = customer;
                break;
            }
        }
        
        // Update selection
        if (this.selectedCustomer) {
            this.selectedCustomer.isSelected = false;
        }
        
        this.selectedCustomer = clickedCustomer;
        if (this.selectedCustomer) {
            this.selectedCustomer.isSelected = true;
        }
        
        this.updateCustomerInfo();
    }
    
    spawnCustomer() {
        const customerTypes = Object.keys(CUSTOMER_TYPES);
        const randomType = customerTypes[Math.floor(Math.random() * customerTypes.length)];
        
        // Spawn customers on the RIGHT side of screen (side-scroller style)
        const customer = new Customer(this.canvas, randomType, this.canvas.width + 50);
        this.customers.push(customer);
    }

    spawnCenteredCustomer() {
        // Create a single centered customer (card mode)
        const customerTypes = Object.keys(CUSTOMER_TYPES);
        const randomType = customerTypes[Math.floor(Math.random() * customerTypes.length)];
        const customer = new Customer(this.canvas, randomType, this.canvas.width / 2);
        customer.y = this.canvas.height / 2 + 20;
        customer.speed = 0;
        this.customers = [customer];
    }
    
    updateCustomers(deltaTime) {
        if (this.mode === 'card') {
            this.updateCardMode(deltaTime);
            return;
        }
        // Side-scroll mode
        this.customerSpawnTimer += deltaTime;
        if (this.customerSpawnTimer >= this.customerSpawnInterval) {
            this.spawnCustomer();
            this.customerSpawnTimer = 0;
            // Slightly decrease spawn interval over time
            this.customerSpawnInterval = Math.max(2000, this.customerSpawnInterval - 50);
        }
        
        // Update existing customers
        for (let i = this.customers.length - 1; i >= 0; i--) {
            const customer = this.customers[i];
            customer.update(deltaTime);
            
            // Remove customers that are off-screen
            if (customer.isOffScreen(this.canvas.width)) {
                // If customer left without being processed, lose potential CLV
                if (!customer.isProcessed) {
                    const missedCLV = customer.calculatePredictiveCLV();
                    console.log(`❌ Missed customer worth $${missedCLV.toFixed(0)}`);
                }
                
                // Remove from selection if selected
                if (customer === this.selectedCustomer) {
                    this.selectedCustomer = null;
                    this.updateCustomerInfo();
                }
                
                this.customers.splice(i, 1);
            }
        }
    }

    updateCardMode(deltaTime) {
        // Ensure a single centered customer exists
        if (this.customers.length === 0) {
            this.spawnCenteredCustomer();
        }
        const now = performance.now();
        if (this.cardCycleActive) {
            // Flip through random types at a fixed interval until settle time
            this.cardCycleTimer += deltaTime;
            if (this.cardCycleTimer >= this.cardCycleInterval) {
                this.cardCycleTimer = 0;
                // Replace current customer with a new random type, keep position
                const centerX = this.canvas.width / 2;
                const centerY = this.canvas.height / 2 + 20;
                const customerTypes = Object.keys(CUSTOMER_TYPES);
                const randomType = customerTypes[Math.floor(Math.random() * customerTypes.length)];
                const newCustomer = new Customer(this.canvas, randomType, centerX);
                newCustomer.y = centerY;
                newCustomer.speed = 0;
                this.customers = [newCustomer];
            }
            if (now >= this.cardSettleAt) {
                this.settleCardSelection();
            }
        } else {
            // Gentle bob animation only
            const c = this.customers[0];
            if (c) c.update(deltaTime);
        }
    }

    settleCardSelection() {
        this.cardCycleActive = false;
        this.cardSettleAt = performance.now() + this.cardCycleDuration; // for next round if needed
        // Auto-select the centered customer and show info
        const c = this.customers[0];
        this.selectCustomer(c);
    }

    selectCustomer(customer) {
        if (!customer) return;
        if (this.selectedCustomer) this.selectedCustomer.isSelected = false;
        this.selectedCustomer = customer;
        this.selectedCustomer.isSelected = true;
        this.updateCustomerInfo();
    }
    
    updateBackground(deltaTime) {
        if (this.mode === 'card') {
            // In card mode, keep background subtly drifting for ambience
            for (let element of this.backgroundElements) {
                element.x -= element.speed * deltaTime * 0.01;
                if (element.x < -100) {
                    element.x = this.canvas.width + Math.random() * 200;
                    element.y = Math.random() * this.canvas.height;
                }
            }
            return;
        }
        // Side-scroll parallax
        for (let element of this.backgroundElements) {
            element.x -= element.speed * deltaTime * 0.05; // Slower background movement
            
            // Reset position when off-screen (spawn from right)
            if (element.x < -100) {
                element.x = this.canvas.width + Math.random() * 200;
                element.y = Math.random() * this.canvas.height;
            }
        }
    }
    
    renderBackground() {
        // Draw parallax background elements
        this.ctx.save();
        
        for (let element of this.backgroundElements) {
            this.ctx.fillStyle = element.color;
            this.ctx.strokeStyle = this.darkenColor(element.color, 10);
            this.ctx.lineWidth = 1;
            
            if (element.type === 'cloud') {
                // Draw cloud shapes
                this.ctx.beginPath();
                this.ctx.ellipse(
                    element.x, element.y,
                    30 * element.scale, 20 * element.scale,
                    0, 0, 2 * Math.PI
                );
                this.ctx.fill();
                this.ctx.stroke();
            } else {
                // Draw building shapes
                this.ctx.fillRect(
                    element.x, element.y,
                    40 * element.scale, 80 * element.scale
                );
                this.ctx.strokeRect(
                    element.x, element.y,
                    40 * element.scale, 80 * element.scale
                );
            }
        }
        
        this.ctx.restore();
    }
    
    darkenColor(color, percent) {
        const num = parseInt(color.replace("#",""), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) - amt;
        const B = (num >> 8 & 0x00FF) - amt;
        const G = (num & 0x0000FF) - amt;
        return "#" + (0x1000000 + (R>255?255:(R<0?0:R))*0x10000 + (B>255?255:(B<0?0:B))*0x100 + (G>255?255:(G<0?0:G))).toString(16).slice(1);
    }
    
    renderCustomers() {
        for (let customer of this.customers) {
            customer.render(this.ctx);
        }
    }
    
    renderUI() {
        this.uiCtx.clearRect(0, 0, this.uiCanvas.width, this.uiCanvas.height);
        
        // Draw game info overlay
        this.uiCtx.save();
        this.uiCtx.strokeStyle = '#3498db';
        this.uiCtx.fillStyle = 'rgba(52, 152, 219, 0.1)';
        this.uiCtx.lineWidth = 2;
        this.uiCtx.beginPath();
        this.uiCtx.roundRect(20, 20, 300, 100, 10);
        this.uiCtx.fill();
        this.uiCtx.stroke();
        this.uiCtx.restore();
        
        // Game stats text
        this.uiCtx.font = '14px Arial';
        this.uiCtx.fillStyle = '#2c3e50';
        this.uiCtx.fillText(`👥 Active: ${this.customers.length}`, 30, 45);
        this.uiCtx.fillText(`💰 CLV Generated: ${formatCurrency(this.totalCLVGenerated)}`, 30, 65);
        this.uiCtx.fillText(`✅ Served: ${this.customersServed}`, 30, 85);
        this.uiCtx.fillText(`😊 Satisfaction: ${this.avgSatisfaction.toFixed(1)}%`, 30, 105);
        
        // Instructions
        if (this.customers.length > 0 && !this.selectedCustomer) {
            this.uiCtx.save();
            this.uiCtx.fillStyle = 'rgba(231, 76, 60, 0.9)';
            this.uiCtx.strokeStyle = '#e74c3c';
            this.uiCtx.lineWidth = 2;
            
            const instructionX = this.uiCanvas.width / 2 - 150;
            const instructionY = 50;
            
            this.uiCtx.beginPath();
            this.uiCtx.roundRect(instructionX, instructionY, 300, 60, 10);
            this.uiCtx.fill();
            this.uiCtx.stroke();
            
            this.uiCtx.font = 'bold 16px Arial';
            this.uiCtx.fillStyle = 'white';
            this.uiCtx.textAlign = 'center';
            this.uiCtx.fillText('👆 Click on a customer to select them!', this.uiCanvas.width / 2, 75);
            this.uiCtx.fillText('Choose power-ups to maximize their CLV', this.uiCanvas.width / 2, 95);
            this.uiCtx.restore();
        }
    }
    
    gameLoop(timestamp = 0) {
        if (this.gameState !== 'playing') {
            requestAnimationFrame((ts) => this.gameLoop(ts));
            return;
        }
        
        this.deltaTime = timestamp - this.lastFrameTime;
        this.lastFrameTime = timestamp;
        this.gameTime += this.deltaTime;
        
        // Update game systems
        this.powerUpManager.update();
        this.updateBackground(this.deltaTime);
        this.updateCustomers(this.deltaTime);
        
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Render game
        this.renderBackground();
        this.renderCustomers();
        this.renderUI();
        
        // Continue loop
        requestAnimationFrame((ts) => this.gameLoop(ts));
    }
    
    applyPowerUp(powerUpId) {
        if (!this.selectedCustomer) {
            alert('Please select a customer first!');
            return;
        }
        
        const result = this.powerUpManager.applyPowerUp(powerUpId, this.selectedCustomer, this.money);
        
        if (result.success) {
            // Deduct cost
            this.money -= result.cost;
            
            // Calculate CLV improvement
            const newCLV = this.selectedCustomer.calculatePredictiveCLV();
            const clvIncrease = newCLV - this.selectedCustomer.calculateSimpleCLV();
            
            // Update score
            this.score += Math.floor(clvIncrease);
            this.totalCLVGenerated += clvIncrease;
            
            // Update customer as processed
            this.selectedCustomer.isProcessed = true;
            this.customersServed++;
            
            // Update satisfaction average
            this.avgSatisfaction = (this.avgSatisfaction * (this.customersServed - 1) + this.selectedCustomer.satisfactionBoost) / this.customersServed;
            
            // Update UI
            this.updateUI();
            this.updateCustomerInfo();
            this.updatePowerUpButtons();
            
            console.log(`✅ Applied ${result.powerUp.name} for $${result.cost}`);
            console.log(`📈 CLV increased by $${clvIncrease.toFixed(2)}`);
        } else {
            let message = 'Failed to apply power-up: ';
            switch (result.reason) {
                case 'insufficient_funds':
                    message += 'Not enough money!';
                    break;
                case 'on_cooldown':
                    message += 'Power-up is on cooldown!';
                    break;
                case 'already_applied':
                    message += 'Already applied to this customer!';
                    break;
                default:
                    message += 'Unknown error.';
            }
            alert(message);
        }
    }
    
    updateUI() {
        // Update new dashboard elements
        document.getElementById('money').textContent = formatCurrency(this.money);
        const revenueEl = document.getElementById('revenue');
        if (revenueEl) revenueEl.textContent = formatCurrency(this.quarterlyRevenue || 0);
        const costsEl = document.getElementById('marketingCosts');
        if (costsEl) costsEl.textContent = formatCurrency(this.totalMarketingCosts || 0);
        const ratioEl = document.getElementById('clvCacRatio');
        if (ratioEl) ratioEl.textContent = this.calculateCLVCACRatio() + ':1';
        const monthEl = document.getElementById('currentMonth');
        if (monthEl) monthEl.textContent = this.getMonthName(this.currentMonth || 1);
    }
    
    updateCustomerInfo() {
        const infoDiv = document.getElementById('customerPersona');
        
        if (!this.selectedCustomer) {
            infoDiv.innerHTML = '<p>Analyzing behavior patterns...</p>';
            return;
        }
        
        const stats = this.selectedCustomer.getStats();
        const recommendations = this.powerUpManager.generateRecommendations(this.selectedCustomer, this.money);
        
        let html = `
            <div class="customer-details">
                <h4>${stats.type}</h4>
                <div class="customer-stat"><span>Monthly Transactions:</span><span>${stats.monthlyTransactions}</span></div>
                <div class="customer-stat"><span>Avg Order Value:</span><span>$${stats.orderValue}</span></div>
                <div class="customer-stat"><span>Gross Margin:</span><span>${stats.grossMargin}</span></div>
                <div class="customer-stat"><span>Lifespan:</span><span>${stats.lifespan}</span></div>
                <div class="customer-stat"><span>Retention Rate:</span><span>${stats.retentionRate}</span></div>
                <div class="customer-stat"><span>Discount Rate:</span><span>${stats.discountRate}</span></div>
            </div>
            
            <div class="clv-calculation">
                <div class="clv-formula">Simple CLV = Transactions × Order Value × Margin × Lifespan</div>
                <div class="clv-formula">= ${stats.monthlyTransactions} × $${stats.orderValue} × ${stats.grossMargin} × ${stats.lifespan}</div>
                <div class="clv-result">Simple CLV: $${stats.simpleCLV}</div>
                
                <div class="clv-formula">Predictive CLV = Simple CLV × (r / (1 + d - r))</div>
                <div class="clv-formula">= $${stats.simpleCLV} × (${stats.retentionRate} / (1 + ${stats.discountRate} - ${stats.retentionRate}))</div>
                <div class="clv-result">Predictive CLV: $${stats.predictiveCLV}</div>
            </div>`;
            
        if (recommendations.length > 0) {
            html += '<h5>💡 Top Recommendations:</h5>';
            recommendations.slice(0, 3).forEach(rec => {
                const roiClass = rec.roi > 100 ? 'excellent' : rec.roi > 50 ? 'good' : 'okay';
                html += `
                    <div class="recommendation ${roiClass}">
                        <strong>${rec.powerUp.name}</strong> (${formatCurrency(rec.powerUp.cost)})<br>
                        <small>ROI: ${rec.roi.toFixed(1)}% | CLV Increase: ${formatCurrency(rec.clvIncrease)}</small>
                    </div>`;
            });
        }
        
        infoDiv.innerHTML = html;
    }
    
    generatePowerUpButtons() {
        const grid = document.getElementById('campaignGrid');
        
        Object.entries(POWER_UPS).forEach(([id, powerUp]) => {
            const button = document.createElement('button');
            button.className = 'power-up';
            button.id = `powerup-${id}`;
            
            // Add cost-based styling
            if (powerUp.cost > 300) {
                button.classList.add('expensive');
            } else if (powerUp.cost < 150) {
                button.classList.add('affordable');
            }
            
            button.innerHTML = `
                <div>${powerUp.name}</div>
                <div class="cost">${formatCurrency(powerUp.cost)}</div>
                <div class="effect">${powerUp.description}</div>
            `;
            
            button.addEventListener('click', () => this.applyPowerUp(id));
            
            grid.appendChild(button);
        });
    }
    
    updatePowerUpButtons() {
        Object.entries(POWER_UPS).forEach(([id, powerUp]) => {
            const button = document.getElementById(`powerup-${id}`);
            if (!button) return;
            
            // Update button state based on affordability and cooldown
            const canAfford = this.powerUpManager.canAfford(id, this.money);
            const onCooldown = this.powerUpManager.isOnCooldown(id);
            
            button.disabled = !canAfford || onCooldown;
            
            // Show cooldown timer
            if (onCooldown) {
                const remainingTime = this.powerUpManager.getRemainingCooldown(id);
                button.innerHTML = button.innerHTML.replace(
                    /<div class="effect">.*<\/div>/,
                    `<div class="effect">Cooldown: ${formatTime(remainingTime)}</div>`
                );
            } else {
                // Reset to original description
                button.innerHTML = `
                    <div>${powerUp.name}</div>
                    <div class="cost">${formatCurrency(powerUp.cost)}</div>
                    <div class="effect">${powerUp.description}</div>
                `;
            }
            
            // Show ROI if customer selected
            if (this.selectedCustomer && canAfford && !onCooldown) {
                const roi = this.powerUpManager.calculateROI(id, this.selectedCustomer);
                if (roi && roi.roi > 0) {
                    const roiText = `ROI: ${roi.roi.toFixed(1)}%`;
                    button.innerHTML += `<div class="roi">${roiText}</div>`;
                }
            }
        });
    }
    
    togglePause() {
        this.gameState = this.gameState === 'playing' ? 'paused' : 'playing';
    }
    
    calculateCLVCACRatio() {
        if (!this.totalMarketingCosts || this.totalMarketingCosts === 0) return 0;
        const avgCLV = this.totalCLVGenerated / Math.max(this.customersServed, 1);
        const avgCAC = this.totalMarketingCosts / Math.max(this.customersServed, 1);
        return avgCAC > 0 ? Math.round((avgCLV / avgCAC) * 10) / 10 : 0;
    }
    
    getMonthName(monthNumber) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                       'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return months[(monthNumber - 1) % 12];
    }
}
