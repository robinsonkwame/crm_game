// Customer types based on CLV characteristics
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
        
        // Animation properties
        this.bobOffset = Math.random() * Math.PI * 2;
        this.scale = 0.6 + Math.random() * 0.3;
        
        // Create Zdog illustration
        this.createZdogCharacter();
    }
    
    createZdogCharacter() {
        // Higher-resolution offscreen canvas for sharper rendering
        this.zdogCanvas = document.createElement('canvas');
        this.zdogCanvas.width = 200;
        this.zdogCanvas.height = 240;

        // Create the Zdog illustration
        this.illo = new Zdog.Illustration({
            element: this.zdogCanvas,
            zoom: 2,
            rotate: { x: -0.2, y: 0 }
        });

        // Root anchor for the character
        this.character = new Zdog.Anchor({
            addTo: this.illo,
            scale: this.scale,
            translate: { y: -10 }
        });

        const bodyColor = this.type.color;
        const accent = this.darkenColor(bodyColor, 20);
        const skin = this.lightenColor('#e0b089', 5);

        // Torso - cylinder to give 3D feel
        this.torso = new Zdog.Cylinder({
            addTo: this.character,
            diameter: 30,
            length: 36,
            translate: { y: -8, z: 0 },
            color: bodyColor,
            backface: accent,
            stroke: 2
        });

        // Head - hemisphere + ellipse face front
        this.headAnchor = new Zdog.Anchor({ addTo: this.character, translate: { y: -40, z: 12 } });

        this.headTop = new Zdog.Hemisphere({
            addTo: this.headAnchor,
            diameter: 26,
            color: skin,
            backface: skin,
            stroke: false,
            translate: { z: 0 }
        });

        // Hair cap
        this.hair = new Zdog.Hemisphere({
            addTo: this.headAnchor,
            diameter: 26,
            color: accent,
            backface: accent,
            rotate: { x: Zdog.TAU/2 },
            translate: { y: -2, z: -1 }
        });

        // Eyes
        const eyeOffset = 6;
        this.leftEye = new Zdog.Ellipse({
            addTo: this.headAnchor,
            diameter: 3,
            quarters: 2,
            rotate: { z: Zdog.TAU/4 },
            translate: { x: -eyeOffset, y: -2, z: 14 },
            color: '#2c3e50',
            fill: true,
            stroke: 1
        });
        this.rightEye = this.leftEye.copy({ translate: { x: eyeOffset, y: -2, z: 14 } });

        // Nose
        this.nose = new Zdog.Shape({
            addTo: this.headAnchor,
            path: [ { z: 12, y: 0 }, { z: 16, y: 1 } ],
            color: '#c06c3e',
            stroke: 2
        });

        // Smile
        this.smile = new Zdog.Ellipse({
            addTo: this.headAnchor,
            diameter: 7,
            quarters: 2,
            rotate: { z: Zdog.TAU/4 },
            translate: { y: 5, z: 14 },
            color: '#e74c3c',
            stroke: 1
        });

        // Arms - slightly forward
        this.leftArm = new Zdog.Shape({
            addTo: this.character,
            path: [ { x: -18, y: -8, z: 8 }, { x: -26, y: 6, z: 10 } ],
            color: bodyColor,
            stroke: 4
        });
        this.rightArm = this.leftArm.copy({ path: [ { x: 18, y: -8, z: 8 }, { x: 26, y: 6, z: 10 } ] });

        // Legs
        this.leftLeg = new Zdog.Shape({
            addTo: this.character,
            path: [ { x: -7, y: 18, z: 0 }, { x: -9, y: 40, z: 2 } ],
            color: accent,
            stroke: 6
        });
        this.rightLeg = this.leftLeg.copy({ path: [ { x: 7, y: 18, z: 0 }, { x: 9, y: 40, z: 2 } ] });

        // Accessory based on customer type
        if (this.typeName === 'HIGH_VALUE') {
            // Tie
            this.tie = new Zdog.Shape({
                addTo: this.character,
                path: [ { y: -20, z: 16 }, { y: -2, z: 16 } ],
                stroke: 3,
                color: '#c0392b'
            });
        } else if (this.typeName === 'FREQUENT_BUYER') {
            // Shopping bag
            this.bag = new Zdog.RoundedRect({
                addTo: this.character,
                width: 12,
                height: 14,
                cornerRadius: 2,
                translate: { x: 22, y: 10, z: 10 },
                color: '#f1c40f',
                stroke: 2
            });
        } else if (this.typeName === 'BARGAIN_HUNTER') {
            // Tag
            this.tag = new Zdog.RoundedRect({
                addTo: this.character,
                width: 10,
                height: 6,
                cornerRadius: 1,
                translate: { x: -22, y: 0, z: 10 },
                color: '#e67e22',
                stroke: 2
            });
        }

        // Floating label under feet
        this.label = new Zdog.RoundedRect({
            addTo: this.character,
            width: 18,
            height: 6,
            cornerRadius: 2,
            translate: { y: 54, z: 0 },
            color: accent,
            stroke: 1
        });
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
        
        // Update Zdog illustration
        if (this.illo) {
            this.illo.updateRenderGraph();
        }
        
        // Animate facial expression based on satisfaction
        if (this.satisfactionBoost > 0) {
            // Happy expression
            if (this.smile) {
                this.smile.color = '#27ae60';
            }
        } else {
            // Neutral expression
            if (this.smile) {
                this.smile.color = '#e74c3c';
            }
        }
    }
    
    render(ctx) {
        if (!this.illo || !this.character) return;
        
        ctx.save();
        
        // Draw the Zdog character at the customer's position
        const zdogCanvas = this.illo.element;
        ctx.drawImage(
            zdogCanvas,
            this.x - zdogCanvas.width/2,
            this.y - zdogCanvas.height + 20
        );
        
        // Draw selection indicator
        if (this.isSelected) {
            this.drawSelectionIndicator(ctx);
        }
        
        // Draw CLV calculation bubble if selected
        if (this.isSelected) {
            this.drawCLVBubble(ctx);
        }
        
        // Draw customer type label
        this.drawTypeLabel(ctx);
        
        ctx.restore();
    }
    
    drawSelectionIndicator(ctx) {
        // Draw selection circle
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
        const bubbleX = this.x + 80;
        const bubbleY = this.y - 120;
        
        // Calculate CLV values
        const simpleCLV = this.calculateSimpleCLV();
        const predictiveCLV = this.calculatePredictiveCLV();
        
        ctx.save();
        ctx.strokeStyle = '#3498db';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.lineWidth = 2;
        
        // Rounded rectangle bubble
        const bubbleWidth = 160;
        const bubbleHeight = 100;
        const cornerRadius = 10;
        
        ctx.beginPath();
        ctx.roundRect(bubbleX - bubbleWidth/2, bubbleY - bubbleHeight/2, bubbleWidth, bubbleHeight, cornerRadius);
        ctx.fill();
        ctx.stroke();
        
        // Simple triangle tail
        ctx.beginPath();
        ctx.moveTo(this.x + 20, this.y - 60);
        ctx.lineTo(bubbleX - 40, bubbleY + 30);
        ctx.lineTo(this.x + 40, this.y - 50);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Draw text
        ctx.fillStyle = '#2c3e50';
        ctx.textAlign = 'center';
        
        ctx.font = 'bold 14px Arial';
        ctx.fillText('CLV Analysis', bubbleX, bubbleY - 35);
        
        ctx.font = '12px "Courier New", monospace';
        ctx.fillText('Simple CLV:', bubbleX, bubbleY - 15);
        ctx.fillText(`$${simpleCLV.toFixed(0)}`, bubbleX, bubbleY - 2);
        
        ctx.fillText('Predictive CLV:', bubbleX, bubbleY + 18);
        ctx.fillText(`$${predictiveCLV.toFixed(0)}`, bubbleX, bubbleY + 31);
        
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
    
    contains(mouseX, mouseY) {
        const distance = Math.sqrt((mouseX - this.x) ** 2 + (mouseY - this.y) ** 2);
        return distance < 50; // Click radius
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