// Power-up definitions based on CRM strategies that affect CLV components
const POWER_UPS = {
    // Retention Rate Boosters
    loyalty_program: {
        id: 'loyalty_program',
        name: '🎁 Loyalty Program',
        description: 'Rewards program that increases customer retention',
        type: 'retention',
        cost: 200,
        effect: 0.1, // +10% retention rate
        satisfaction: 15,
        bestFor: ['HIGH_VALUE', 'FREQUENT_BUYER'],
        cooldown: 0,
        roi_multiplier: 1.8,
        duration: 'permanent'
    },
    
    personalization: {
        id: 'personalization',
        name: '🎯 AI Personalization',
        description: 'Personalized recommendations increase retention',
        type: 'retention',
        cost: 350,
        effect: 0.15,
        satisfaction: 20,
        bestFor: ['HIGH_VALUE', 'SEASONAL'],
        cooldown: 0,
        roi_multiplier: 2.2,
        duration: 'permanent'
    },
    
    customer_service: {
        id: 'customer_service',
        name: '🎧 Premium Support',
        description: 'Excellent customer service reduces churn',
        type: 'retention',
        cost: 150,
        effect: 0.08,
        satisfaction: 12,
        bestFor: ['HIGH_VALUE', 'NEW_CUSTOMER'],
        cooldown: 0,
        roi_multiplier: 1.5,
        duration: 'permanent'
    },
    
    // Gross Margin Improvements
    premium_upsell: {
        id: 'premium_upsell',
        name: '⭐ Premium Upselling',
        description: 'Encourage higher-margin product purchases',
        type: 'margin',
        cost: 180,
        effect: 0.12, // +12% gross margin
        satisfaction: 8,
        bestFor: ['HIGH_VALUE', 'FREQUENT_BUYER'],
        cooldown: 0,
        roi_multiplier: 2.0,
        duration: 'permanent'
    },
    
    cost_optimization: {
        id: 'cost_optimization',
        name: '⚡ Process Automation',
        description: 'Reduce operational costs, improve margins',
        type: 'margin',
        cost: 400,
        effect: 0.15,
        satisfaction: 5,
        bestFor: ['BARGAIN_HUNTER', 'SEASONAL'],
        cooldown: 0,
        roi_multiplier: 2.5,
        duration: 'permanent'
    },
    
    // Transaction Frequency Boosters
    email_campaigns: {
        id: 'email_campaigns',
        name: '📧 Smart Email Marketing',
        description: 'Targeted campaigns increase purchase frequency',
        type: 'frequency',
        cost: 100,
        effect: 0.25, // +25% transaction frequency
        satisfaction: 10,
        bestFor: ['FREQUENT_BUYER', 'SEASONAL'],
        cooldown: 30000, // 30 seconds
        roi_multiplier: 1.6,
        duration: 'temporary'
    },
    
    social_media: {
        id: 'social_media',
        name: '📱 Social Engagement',
        description: 'Social media presence drives more purchases',
        type: 'frequency',
        cost: 120,
        effect: 0.2,
        satisfaction: 15,
        bestFor: ['NEW_CUSTOMER', 'SEASONAL'],
        cooldown: 45000,
        roi_multiplier: 1.4,
        duration: 'temporary'
    },
    
    flash_sales: {
        id: 'flash_sales',
        name: '⚡ Flash Sales',
        description: 'Limited-time offers create urgency',
        type: 'frequency',
        cost: 80,
        effect: 0.4, // High frequency boost but temporary
        satisfaction: 5,
        bestFor: ['BARGAIN_HUNTER', 'SEASONAL'],
        cooldown: 60000,
        roi_multiplier: 1.2,
        duration: 'temporary'
    },
    
    // Order Value Enhancers
    bundle_deals: {
        id: 'bundle_deals',
        name: '📦 Product Bundles',
        description: 'Bundle products to increase average order value',
        type: 'value',
        cost: 160,
        effect: 0.3, // +30% order value
        satisfaction: 12,
        bestFor: ['HIGH_VALUE', 'FREQUENT_BUYER'],
        cooldown: 0,
        roi_multiplier: 1.8,
        duration: 'permanent'
    },
    
    cross_selling: {
        id: 'cross_selling',
        name: '🔄 Smart Cross-selling',
        description: 'AI-powered product recommendations',
        type: 'value',
        cost: 250,
        effect: 0.35,
        satisfaction: 8,
        bestFor: ['HIGH_VALUE', 'SEASONAL'],
        cooldown: 0,
        roi_multiplier: 2.1,
        duration: 'permanent'
    },
    
    // Customer Lifespan Extenders
    community_building: {
        id: 'community_building',
        name: '👥 Brand Community',
        description: 'Build customer communities for longer engagement',
        type: 'lifespan',
        cost: 300,
        effect: 0.4, // +40% lifespan
        satisfaction: 25,
        bestFor: ['HIGH_VALUE', 'FREQUENT_BUYER'],
        cooldown: 0,
        roi_multiplier: 2.3,
        duration: 'permanent'
    },
    
    subscription_model: {
        id: 'subscription_model',
        name: '🔄 Subscription Service',
        description: 'Convert to subscription for predictable revenue',
        type: 'lifespan',
        cost: 450,
        effect: 0.6,
        satisfaction: 20,
        bestFor: ['FREQUENT_BUYER', 'SEASONAL'],
        cooldown: 0,
        roi_multiplier: 2.8,
        duration: 'permanent'
    },
    
    // Discount Rate Reducers (improve financial efficiency)
    inventory_optimization: {
        id: 'inventory_optimization',
        name: '📊 Inventory AI',
        description: 'Optimize inventory to reduce carrying costs',
        type: 'discount',
        cost: 280,
        effect: 0.03, // Reduce discount rate by 3%
        satisfaction: 5,
        bestFor: ['HIGH_VALUE', 'FREQUENT_BUYER'],
        cooldown: 0,
        roi_multiplier: 1.9,
        duration: 'permanent'
    },
    
    payment_optimization: {
        id: 'payment_optimization',
        name: '💳 Payment Solutions',
        description: 'Better payment terms and processing',
        type: 'discount',
        cost: 200,
        effect: 0.02,
        satisfaction: 8,
        bestFor: ['BARGAIN_HUNTER', 'NEW_CUSTOMER'],
        cooldown: 0,
        roi_multiplier: 1.6,
        duration: 'permanent'
    }
};

class PowerUpManager {
    constructor() {
        this.availablePowerUps = { ...POWER_UPS };
        this.activePowerUps = new Map();
        this.cooldowns = new Map();
        this.lastUpdate = Date.now();
    }
    
    update() {
        const now = Date.now();
        const deltaTime = now - this.lastUpdate;
        this.lastUpdate = now;
        
        // Update cooldowns
        for (let [id, cooldownEnd] of this.cooldowns.entries()) {
            if (now >= cooldownEnd) {
                this.cooldowns.delete(id);
            }
        }
        
        // Update temporary power-up effects
        for (let [id, powerUp] of this.activePowerUps.entries()) {
            if (powerUp.duration === 'temporary' && powerUp.expiresAt && now >= powerUp.expiresAt) {
                this.activePowerUps.delete(id);
            }
        }
    }
    
    canAfford(powerUpId, money) {
        const powerUp = this.availablePowerUps[powerUpId];
        return powerUp && money >= powerUp.cost;
    }
    
    isOnCooldown(powerUpId) {
        return this.cooldowns.has(powerUpId);
    }
    
    calculateROI(powerUpId, customer) {
        const powerUp = this.availablePowerUps[powerUpId];
        if (!powerUp || !customer) return 0;
        
        // Calculate CLV before and after power-up
        const currentCLV = customer.calculatePredictiveCLV();
        
        // Simulate power-up application
        const simulatedCustomer = Object.assign(Object.create(Object.getPrototypeOf(customer)), customer);
        this.simulateApplyPowerUp(simulatedCustomer, powerUp);
        
        const newCLV = simulatedCustomer.calculatePredictiveCLV();
        const clvIncrease = newCLV - currentCLV;
        
        // ROI = (CLV Increase - Cost) / Cost
        const roi = (clvIncrease - powerUp.cost) / powerUp.cost;
        
        return {
            roi: roi * 100, // Return as percentage
            clvIncrease: clvIncrease,
            cost: powerUp.cost,
            currentCLV: currentCLV,
            newCLV: newCLV,
            paybackPeriod: powerUp.cost / (clvIncrease / customer.lifespan) // months to recover cost
        };
    }
    
    simulateApplyPowerUp(customer, powerUp) {
        // Simulate power-up effects without actually applying them
        switch (powerUp.type) {
            case 'retention':
                customer.retentionRate = Math.min(0.95, customer.retentionRate + powerUp.effect);
                break;
            case 'margin':
                customer.grossMargin = Math.min(0.8, customer.grossMargin + powerUp.effect);
                break;
            case 'frequency':
                customer.monthlyTransactions *= (1 + powerUp.effect);
                break;
            case 'value':
                customer.orderValue *= (1 + powerUp.effect);
                break;
            case 'lifespan':
                customer.lifespan *= (1 + powerUp.effect);
                break;
            case 'discount':
                customer.discountRate = Math.max(0.01, customer.discountRate - powerUp.effect);
                break;
        }
    }
    
    getCustomerFit(powerUpId, customerType) {
        const powerUp = this.availablePowerUps[powerUpId];
        if (!powerUp) return 0;
        
        // Return fit score (0-100) based on how well power-up matches customer type
        if (powerUp.bestFor.includes(customerType)) {
            return 90 + Math.random() * 10; // 90-100% fit
        } else {
            return 30 + Math.random() * 40; // 30-70% fit
        }
    }
    
    applyPowerUp(powerUpId, customer, money) {
        const powerUp = this.availablePowerUps[powerUpId];
        
        if (!this.canAfford(powerUpId, money)) {
            return { success: false, reason: 'insufficient_funds' };
        }
        
        if (this.isOnCooldown(powerUpId)) {
            return { success: false, reason: 'on_cooldown' };
        }
        
        // Apply the power-up to the customer
        const success = customer.applyPowerUp(powerUp);
        
        if (success) {
            // Set cooldown if applicable
            if (powerUp.cooldown > 0) {
                this.cooldowns.set(powerUpId, Date.now() + powerUp.cooldown);
            }
            
            // Track active power-up
            if (powerUp.duration === 'temporary') {
                this.activePowerUps.set(powerUpId, {
                    ...powerUp,
                    appliedAt: Date.now(),
                    expiresAt: Date.now() + (powerUp.cooldown || 30000)
                });
            }
            
            return {
                success: true,
                cost: powerUp.cost,
                powerUp: powerUp
            };
        }
        
        return { success: false, reason: 'already_applied' };
    }
    
    getPowerUpsByEffectiveness(customerType) {
        // Sort power-ups by effectiveness for the given customer type
        return Object.keys(this.availablePowerUps)
            .map(id => ({
                id,
                ...this.availablePowerUps[id],
                fit: this.getCustomerFit(id, customerType)
            }))
            .sort((a, b) => b.fit - a.fit);
    }
    
    generateRecommendations(customer, money) {
        const recommendations = [];
        
        for (let [id, powerUp] of Object.entries(this.availablePowerUps)) {
            if (this.canAfford(id, money) && !this.isOnCooldown(id)) {
                const roi = this.calculateROI(id, customer);
                const fit = this.getCustomerFit(id, customer.typeName);
                
                recommendations.push({
                    id,
                    powerUp,
                    roi: roi.roi,
                    fit,
                    score: roi.roi * 0.7 + fit * 0.3, // Weighted score
                    clvIncrease: roi.clvIncrease,
                    paybackPeriod: roi.paybackPeriod
                });
            }
        }
        
        return recommendations.sort((a, b) => b.score - a.score).slice(0, 5);
    }
    
    getRemainingCooldown(powerUpId) {
        const cooldownEnd = this.cooldowns.get(powerUpId);
        if (!cooldownEnd) return 0;
        
        return Math.max(0, cooldownEnd - Date.now());
    }
}

// Utility functions for UI
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

function formatPercentage(value) {
    return (value * 100).toFixed(1) + '%';
}

function formatTime(milliseconds) {
    const seconds = Math.ceil(milliseconds / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
}

// Export for use in other modules
window.POWER_UPS = POWER_UPS;
window.PowerUpManager = PowerUpManager;
window.formatCurrency = formatCurrency;
window.formatPercentage = formatPercentage;
window.formatTime = formatTime;