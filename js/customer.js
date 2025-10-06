// Import CodePen characters
// Note: This will be loaded via script tag in HTML

// Customer types with sophisticated behavioral dynamics
// Each type is mapped to a specific CodePen character for visual consistency
const CUSTOMER_CHARACTER_MAP = {
    HIGH_VALUE: 'kirby',      // Premium customers = Kirby (iconic, special)
    FREQUENT_BUYER: 'bear',   // Loyal customers = Bear (reliable, steady)
    SEASONAL: 'star',         // Flaky customers = Star (unpredictable, intermittent)
    NEW_CUSTOMER: 'kirby',    // New customers = Kirby (potential, engaging)
    BARGAIN_HUNTER: 'bear'    // Bargain hunters = Bear (practical, grounded)
};

// Behavioral dynamics for each customer type
const CUSTOMER_BEHAVIORS = {
    HIGH_VALUE: {
        description: "High-value but impatient - will leave for clearly better value unless recently engaged",
        churnRisk: 'medium-high',
        loyaltyDriver: 'value_and_novelty',
        retentionStrategy: 'premium_attention',
        switchingCost: 'low',
        expectationLevel: 'very_high'
    },
    FREQUENT_BUYER: {
        description: "Steady and reliable - builds habits but responds to consistent value",
        churnRisk: 'low',
        loyaltyDriver: 'consistency',
        retentionStrategy: 'routine_reinforcement',
        switchingCost: 'medium',
        expectationLevel: 'medium'
    },
    SEASONAL: {
        description: "Unpredictable timing but valuable when active - follows external triggers",
        churnRisk: 'variable',
        loyaltyDriver: 'timing_and_relevance',
        retentionStrategy: 'contextual_engagement',
        switchingCost: 'low',
        expectationLevel: 'context_dependent'
    }
};

const CUSTOMER_TYPES = {
    HIGH_VALUE: {
        name: "💰 High Value",
        color: '#ff6b6b',
        avgMonthlyTransactions: 8,
        avgOrderValue: 120,
        avgGrossMargin: 0.6,
        avgLifespan: 36,
        baseRetentionRate: 0.85,
        baseDiscountRate: 0.1,
        description: "Premium customers with high spending power"
    },
    FREQUENT_BUYER: {
        name: "🛍️ Frequent Buyer", 
        color: '#4ecdc4',
        avgMonthlyTransactions: 12,
        avgOrderValue: 45,
        avgGrossMargin: 0.4,
        avgLifespan: 24,
        baseRetentionRate: 0.7,
        baseDiscountRate: 0.08,
        description: "Loyal customers who buy often but smaller amounts"
    },
    SEASONAL: {
        name: "🌸 Seasonal",
        color: '#45b7d1',
        avgMonthlyTransactions: 2,
        avgOrderValue: 85,
        avgGrossMargin: 0.5,
        avgLifespan: 18,
        baseRetentionRate: 0.6,
        baseDiscountRate: 0.12,
        description: "Customers who shop during specific seasons"
    },
    NEW_CUSTOMER: {
        name: "✨ New Customer",
        color: '#96ceb4',
        avgMonthlyTransactions: 1.5,
        avgOrderValue: 35,
        avgGrossMargin: 0.35,
        avgLifespan: 12,
        baseRetentionRate: 0.45,
        baseDiscountRate: 0.15,
        description: "Recently acquired customers with potential"
    },
    BARGAIN_HUNTER: {
        name: "🎯 Bargain Hunter",
        color: '#feca57',
        avgMonthlyTransactions: 3,
        avgOrderValue: 25,
        avgGrossMargin: 0.25,
        avgLifespan: 15,
        baseRetentionRate: 0.5,
        baseDiscountRate: 0.2,
        description: "Price-sensitive customers who wait for deals"
    }
};

class Customer {
    constructor(canvas, type, x = -100) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.type = CUSTOMER_TYPES[type];
        this.typeName = type;
        
        // Position and movement
        this.x = x;
        this.y = Math.random() * 200 + 250; // Random height in middle area
        this.speed = -(0.5 + Math.random() * 1); // NEGATIVE speed for left movement
        this.targetY = this.y;
        
        // Customer attributes (with some randomness)
        this.monthlyTransactions = this.type.avgMonthlyTransactions * (0.8 + Math.random() * 0.4);
        this.orderValue = this.type.avgOrderValue * (0.8 + Math.random() * 0.4);
        this.grossMargin = this.type.avgGrossMargin * (0.9 + Math.random() * 0.2);
        this.lifespan = this.type.avgLifespan * (0.7 + Math.random() * 0.6);
        this.retentionRate = this.type.baseRetentionRate;
        this.discountRate = this.type.baseDiscountRate;
        
        // Applied power-ups tracking
        this.appliedPowerUps = [];
        this.satisfactionBoost = 0;
        this.isSelected = false;
        this.isProcessed = false;
        
        // Behavioral dynamics
        this.behavior = CUSTOMER_BEHAVIORS[this.typeName] || CUSTOMER_BEHAVIORS.HIGH_VALUE;
        this.lastEngagementTime = 0; // Track when customer was last engaged
        this.engagementDecay = this.calculateEngagementDecay();
        this.churnProbability = this.calculateInitialChurnRisk();
        this.valueSeekingBehavior = this.typeName === 'HIGH_VALUE' ? 0.8 : 0.3;
        this.noveltySeekingBehavior = this.typeName === 'HIGH_VALUE' ? 0.7 : 0.2;
        
        // Animation properties
        this.bobOffset = Math.random() * Math.PI * 2;
        this.scale = 0.6 + Math.random() * 0.3;
        
        // Create CodePen character
        this.createCodePenCharacter();
        
        // Animation state for anime.js
        this.animationState = {
            scale: this.scale,
            rotation: 0,
            opacity: 1,
            bounce: 0
        };
    }
    
    createCodePenCharacter() {
        // Initialize CodePen characters if not available
        if (typeof CodePenCharacters === 'undefined') {
            console.error('CodePenCharacters not loaded!');
            return;
        }
        
        this.codePenCharacters = new CodePenCharacters();
        
        // Higher-resolution offscreen canvas for sharper rendering
        this.zdogCanvas = document.createElement('canvas');
        this.zdogCanvas.width = 200;
        this.zdogCanvas.height = 240;

        // Get character type and create appropriate CodePen character
        const characterType = CUSTOMER_CHARACTER_MAP[this.typeName] || 'kirby';
        
        // Set default zoom based on character type
        let characterZoom = 1.5; // Base zoom
        if (characterType === 'kirby') {
            characterZoom = 3.0; // 2x larger zoom for Kirby
        }
        
        // Create the Zdog illustration with character-specific zoom
        this.illo = new Zdog.Illustration({
            element: this.zdogCanvas,
            zoom: characterZoom,
            rotate: { x: -0.2, y: 0 }
        });
        
        const characterOptions = {
            ...this.getCharacterColors()
        };
        
        // Create the CodePen character
        this.character = this.codePenCharacters.createRandomCharacter(
            this.illo, 
            0, 0, 
            { type: characterType, ...characterOptions }
        );
    }
    
    getCharacterColors() {
        // Map customer type colors to character parts
        const baseColor = this.type.color;
        
        // Return color options based on character type
        switch (CUSTOMER_CHARACTER_MAP[this.typeName]) {
            case 'kirby':
                return {
                    pink: baseColor,
                    shoe: this.darkenColor(baseColor, 30)
                };
            case 'bear':
                return {
                    bodyColor: baseColor,
                    armColor: this.darkenColor(baseColor, 20),
                    legColor: this.darkenColor(baseColor, 40)
                };
            case 'star':
                return {
                    starColor: baseColor
                };
            default:
                return {};
        }
    }
    
    lightenColor(color, percent) {
        const num = parseInt(color.replace("#",""), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const B = (num >> 8 & 0x00FF) + amt;
        const G = (num & 0x0000FF) + amt;
        return "#" + (0x1000000 + (R<255?(R<1?0:R):255)*0x10000 + (B<255?(B<1?0:B):255)*0x100 + (G<255?(G<1?0:G):255)).toString(16).slice(1);
    }
    
    darkenColor(color, percent) {
        const num = parseInt(color.replace("#",""), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) - amt;
        const B = (num >> 8 & 0x00FF) - amt;
        const G = (num & 0x0000FF) - amt;
        return "#" + (0x1000000 + (R>255?255:(R<0?0:R))*0x10000 + (B>255?255:(B<0?0:B))*0x100 + (G>255?255:(G<0?0:G))).toString(16).slice(1);
    }
    
    update(deltaTime) {
        // Move horizontally
        this.x += this.speed;
        
        // Bob up and down gently
        this.bobOffset += deltaTime * 0.002;
        const bobAmount = Math.sin(this.bobOffset) * 5;
        this.y = this.targetY + bobAmount;
        
        // Update character rotation for walking animation
        if (this.character) {
            this.character.rotate.y = Math.sin(this.bobOffset * 0.5) * 0.1;
        }
        
        // Update behavioral dynamics
        this.updateBehavioralDynamics(deltaTime);
        
        // Update CodePen character animation
        if (this.codePenCharacters && this.character) {
            this.codePenCharacters.updateCharacter(this.character, deltaTime / 1000);
        }
        
        // Update Zdog illustration
        if (this.illo) {
            this.illo.updateRenderGraph();
        }
    }
    
    // Animate customer selection with anime.js
    animateSelection() {
        if (typeof anime === 'undefined') return;
        
        // Scale up animation with bounce
        anime({
            targets: this.animationState,
            scale: this.scale * 1.3,
            duration: 400,
            easing: 'easeOutElastic(1, .6)',
            complete: () => {
                // Scale back down
                anime({
                    targets: this.animationState,
                    scale: this.scale,
                    duration: 200,
                    easing: 'easeOutQuad'
                });
            }
        });
        
        // Rotate slightly
        anime({
            targets: this.animationState,
            rotation: Math.PI * 0.1,
            duration: 300,
            easing: 'easeOutQuad',
            direction: 'alternate'
        });
    }
    
    // Animate satisfaction boost
    animateSatisfactionBoost() {
        if (typeof anime === 'undefined') return;
        
        // Happy bounce animation
        anime({
            targets: this.animationState,
            bounce: -20,
            duration: 300,
            easing: 'easeOutBounce',
            complete: () => {
                anime({
                    targets: this.animationState,
                    bounce: 0,
                    duration: 400,
                    easing: 'easeOutBounce'
                });
            }
        });
        
        // Glow effect
        anime({
            targets: this.animationState,
            opacity: 1.2,
            duration: 200,
            direction: 'alternate',
            easing: 'easeInOutSine'
        });
    }
    
    // Calculate engagement decay rate based on customer type
    calculateEngagementDecay() {
        switch (this.typeName) {
            case 'HIGH_VALUE': return 0.05; // High decay - needs frequent attention
            case 'FREQUENT_BUYER': return 0.02; // Low decay - builds habits
            case 'SEASONAL': return 0.08; // Very high decay - context-dependent
            default: return 0.03;
        }
    }
    
    // Calculate initial churn risk
    calculateInitialChurnRisk() {
        switch (this.typeName) {
            case 'HIGH_VALUE': return 0.4; // Medium-high risk
            case 'FREQUENT_BUYER': return 0.1; // Low risk
            case 'SEASONAL': return 0.6; // Variable but potentially high
            default: return 0.3;
        }
    }
    
    // Update behavioral state over time
    updateBehavioralDynamics(deltaTime) {
        const timeSinceLastEngagement = (performance.now() - this.lastEngagementTime) / 1000;
        
        // High-value customers become more likely to churn if not engaged
        if (this.typeName === 'HIGH_VALUE') {
            // Increase churn probability if no recent engagement
            if (timeSinceLastEngagement > 5) { // 5 seconds = "a while" in game time
                this.churnProbability = Math.min(0.8, 0.4 + (timeSinceLastEngagement - 5) * 0.1);
            } else {
                // Recent engagement reduces churn risk
                this.churnProbability = Math.max(0.2, 0.4 - timeSinceLastEngagement * 0.05);
            }
        }
        
        // Seasonal customers have context-dependent churn (more stable)
        if (this.typeName === 'SEASONAL') {
            // Simulate seasonal/contextual triggers with slower, more stable changes
            const seasonalCycle = Math.sin(performance.now() * 0.0003); // Slower cycle
            const contextualTrigger = seasonalCycle > -0.3; // Less frequent flipping
            
            // Smooth transition instead of instant flipping
            const targetChurn = contextualTrigger ? 0.25 : 0.65;
            this.churnProbability += (targetChurn - this.churnProbability) * 0.02; // Smooth interpolation
        }
    }
    
    // Engage customer (reset engagement timer)
    engage(engagementType = 'generic') {
        this.lastEngagementTime = performance.now();
        
        // Different engagement types have different effects
        if (this.typeName === 'HIGH_VALUE' && engagementType === 'premium') {
            this.churnProbability *= 0.5; // Premium engagement significantly reduces churn
        }
        
        return {
            success: true,
            message: `Engaged ${this.typeName} customer with ${engagementType} approach`,
            newChurnRisk: this.churnProbability
        };
    }
    
    // Check if point is within character bounds for click detection
    contains(mouseX, mouseY) {
        const characterRadius = 60; // Approximate character size
        const dx = mouseX - this.x;
        const dy = mouseY - (this.y - 60); // Adjust for character height
        return (dx * dx + dy * dy) <= (characterRadius * characterRadius);
    }
    
    render(ctx) {
        if (!this.illo || !this.character) return;
        
        ctx.save();
        
        // Apply anime.js animation transforms
        const centerX = this.x;
        const centerY = this.y - 60 + this.animationState.bounce;
        
        ctx.translate(centerX, centerY);
        ctx.rotate(this.animationState.rotation);
        ctx.scale(this.animationState.scale, this.animationState.scale);
        ctx.globalAlpha = Math.min(1, this.animationState.opacity);
        
        // Draw the Zdog character centered
        const zdogCanvas = this.illo.element;
        ctx.drawImage(
            zdogCanvas,
            -zdogCanvas.width/2,
            -zdogCanvas.height/2
        );
        
        ctx.restore();
        
        // Draw UI elements without transforms (after restore)
        if (this.isSelected) {
            this.drawSelectionIndicator(ctx);
            this.drawCLVBubble(ctx);
        }
        
        this.drawTypeLabel(ctx);
    }
    
    drawSelectionIndicator(ctx) {
        // Draw selection circle at customer position
        ctx.save();
        ctx.strokeStyle = '#f39c12';
        ctx.fillStyle = 'rgba(243, 156, 18, 0.1)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(this.x, this.y - 30, 60, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
    
    drawCLVBubble(ctx) {
        const bubbleX = this.x + 120;
        const bubbleY = this.y - 140;
        
        // Calculate CLV values and behavioral data
        const simpleCLV = this.calculateSimpleCLV();
        const predictiveCLV = this.calculatePredictiveCLV();
        const churnRisk = Math.round(this.churnProbability * 100);
        const timeSinceEngagement = Math.round((performance.now() - this.lastEngagementTime) / 1000);
        
        ctx.save();
        
        // Modern glass morphism style bubble
        const bubbleWidth = 280;
        const bubbleHeight = 180;
        const cornerRadius = 16;
        
        // Gradient background
        const gradient = ctx.createLinearGradient(
            bubbleX - bubbleWidth/2, bubbleY - bubbleHeight/2,
            bubbleX + bubbleWidth/2, bubbleY + bubbleHeight/2
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
        gradient.addColorStop(1, 'rgba(240, 248, 255, 0.85)');
        
        // Draw main bubble with shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetY = 8;
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(bubbleX - bubbleWidth/2, bubbleY - bubbleHeight/2, bubbleWidth, bubbleHeight, cornerRadius);
        ctx.fill();
        
        // Border with subtle glow
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        
        // Clean pointer (no weird triangle)
        const pointerSize = 12;
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(bubbleX - 60, bubbleY + bubbleHeight/2);
        ctx.lineTo(this.x + 20, this.y - 40);
        ctx.lineTo(bubbleX - 40, bubbleY + bubbleHeight/2 - 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Header with icon
        ctx.fillStyle = '#1e40af';
        ctx.textAlign = 'center';
        ctx.font = 'bold 16px "Segoe UI", Arial, sans-serif';
        ctx.fillText('📊 Customer Analytics', bubbleX, bubbleY - 70);
        
        // CLV section with better formatting
        ctx.font = 'bold 12px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = '#374151';
        ctx.fillText('Customer Lifetime Value', bubbleX, bubbleY - 45);
        
        ctx.font = '11px "SF Mono", "Courier New", monospace';
        ctx.fillText(`Simple: $${simpleCLV.toFixed(0)} | Predictive: $${predictiveCLV.toFixed(0)}`, bubbleX, bubbleY - 30);
        
        // Churn risk with dynamic styling
        const riskColor = churnRisk > 50 ? '#dc2626' : (churnRisk > 30 ? '#f59e0b' : '#16a34a');
        const riskLabel = churnRisk > 50 ? '🔴 High Risk' : (churnRisk > 30 ? '🟡 Medium Risk' : '🟢 Low Risk');
        
        ctx.font = 'bold 14px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = riskColor;
        ctx.fillText(`${riskLabel}: ${churnRisk}%`, bubbleX, bubbleY - 5);
        
        // Behavioral description - word wrap for full text
        ctx.font = '10px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = '#6b7280';
        
        const description = this.behavior.description;
        const words = description.split(' ');
        let line = '';
        let yOffset = 15;
        const maxWidth = bubbleWidth - 40;
        
        for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n] + ' ';
            const metrics = ctx.measureText(testLine);
            const testWidth = metrics.width;
            
            if (testWidth > maxWidth && n > 0) {
                ctx.fillText(line, bubbleX, bubbleY + yOffset);
                line = words[n] + ' ';
                yOffset += 12;
            } else {
                line = testLine;
            }
        }
        ctx.fillText(line, bubbleX, bubbleY + yOffset);
        
        // Engagement status
        if (timeSinceEngagement > 0) {
            ctx.font = '9px "SF Mono", monospace';
            ctx.fillStyle = timeSinceEngagement > 10 ? '#dc2626' : '#374151';
            ctx.fillText(`⏱️ Last engaged: ${timeSinceEngagement}s ago`, bubbleX, bubbleY + yOffset + 20);
        } else {
            ctx.font = '9px "SF Mono", monospace';
            ctx.fillStyle = '#16a34a';
            ctx.fillText('✨ Recently engaged', bubbleX, bubbleY + yOffset + 20);
        }
        
        ctx.restore();
    }
    
    drawTypeLabel(ctx) {
        ctx.save();
        
        // Draw rounded label background
        const labelWidth = 90;
        const labelHeight = 25;
        const labelX = this.x - labelWidth/2;
        const labelY = this.y + 50;
        
        ctx.fillStyle = this.type.color;
        ctx.strokeStyle = this.darkenColor(this.type.color, 20);
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.roundRect(labelX, labelY, labelWidth, labelHeight, 12);
        ctx.fill();
        ctx.stroke();
        
        // Draw text
        ctx.font = 'bold 11px Arial';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText(this.type.name, this.x, labelY + 16);
        
        ctx.restore();
    }
    
    // CLV Calculation methods based on the slide
    calculateSimpleCLV() {
        // Simple Predictive CLV = (Average Monthly Transactions × Average Order) × Average Gross Margin × Average Customer Lifespan
        return this.monthlyTransactions * this.orderValue * this.grossMargin * this.lifespan;
    }
    
    calculatePredictiveCLV() {
        // Predictive CLV = Simple Predictive CLV × (r / (1 + d - r))
        // where r = retention rate, d = discount rate
        const simpleCLV = this.calculateSimpleCLV();
        const retentionFactor = this.retentionRate / (1 + this.discountRate - this.retentionRate);
        return simpleCLV * retentionFactor;
    }
    
    applyPowerUp(powerUp) {
        if (this.appliedPowerUps.includes(powerUp.id)) {
            return false; // Already applied
        }
        
        this.appliedPowerUps.push(powerUp.id);
        
        // Apply effects based on power-up type
        switch (powerUp.type) {
            case 'retention':
                this.retentionRate = Math.min(0.95, this.retentionRate + powerUp.effect);
                break;
            case 'margin':
                this.grossMargin = Math.min(0.8, this.grossMargin + powerUp.effect);
                break;
            case 'frequency':
                this.monthlyTransactions *= (1 + powerUp.effect);
                break;
            case 'value':
                this.orderValue *= (1 + powerUp.effect);
                break;
            case 'lifespan':
                this.lifespan *= (1 + powerUp.effect);
                break;
            case 'discount':
                this.discountRate = Math.max(0.01, this.discountRate - powerUp.effect);
                break;
        }
        
        this.satisfactionBoost += powerUp.satisfaction || 0;
        return true;
    }
    
    isOffScreen(canvasWidth) {
        return this.x < -100; // Off screen on the LEFT side
    }
    
    getStats() {
        return {
            type: this.type.name,
            monthlyTransactions: this.monthlyTransactions.toFixed(1),
            orderValue: this.orderValue.toFixed(2),
            grossMargin: (this.grossMargin * 100).toFixed(1) + '%',
            lifespan: this.lifespan.toFixed(1) + ' months',
            retentionRate: (this.retentionRate * 100).toFixed(1) + '%',
            discountRate: (this.discountRate * 100).toFixed(1) + '%',
            simpleCLV: this.calculateSimpleCLV().toFixed(2),
            predictiveCLV: this.calculatePredictiveCLV().toFixed(2),
            appliedPowerUps: this.appliedPowerUps.length,
            satisfactionBoost: this.satisfactionBoost
        };
    }
}

// Export for use in other modules
window.Customer = Customer;
window.CUSTOMER_TYPES = CUSTOMER_TYPES;