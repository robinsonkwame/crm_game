// Contextual coaching system for just-in-time learning
class GameCoach {
    constructor() {
        this.tipsShown = new Set();
        this.gamePhase = 'welcome';
        this.tipElement = document.getElementById('coachTip');
        this.tipHistory = [];
        
        this.tips = {
            welcome: {
                text: "👋 Welcome! Select a campaign strategy to begin your first month as CRM Campaign Manager.",
                trigger: 'game_start',
                priority: 1
            },
            
            first_persona: {
                text: "📊 This is a 'Customer Persona' - a group of customers with similar behaviors. Your campaign choice will affect their lifetime value!",
                trigger: 'persona_displayed',
                priority: 2,
                conditions: ['first_persona_seen']
            },
            
            clv_explanation: {
                text: "💡 CLV (Customer Lifetime Value) = Monthly Transactions × Order Value × Gross Margin × Customer Lifespan. This shows how much a customer is worth over time.",
                trigger: 'clv_calculated',
                priority: 3,
                conditions: ['first_clv_shown']
            },
            
            clv_cac_ratio: {
                text: "🎯 Your CLV:CAC Ratio shows lifetime value vs acquisition cost. A ratio of 3:1 is considered healthy. Aim higher for better profitability!",
                trigger: 'first_campaign_completed',
                priority: 3,
                conditions: ['first_campaign_launched']
            },
            
            campaign_strategy: {
                text: "🧠 Different customer personas respond to different campaigns. Check the 'Best For' indicators to match strategies with personas!",
                trigger: 'campaign_mismatch',
                priority: 2,
                conditions: ['campaign_selected']
            },
            
            budget_warning: {
                text: "💰 Your budget is tight! Consider lower-cost campaigns like 'Email Automation' or 'Social Media Blitz' this month.",
                trigger: 'low_budget',
                priority: 4,
                conditions: ['budget_below_threshold']
            },
            
            high_roi_tip: {
                text: "📈 Great choice! This campaign has excellent ROI potential for this persona. ROI above 100% means you'll earn more than you spend!",
                trigger: 'high_roi_campaign',
                priority: 3,
                conditions: ['roi_above_100']
            },
            
            retention_focus: {
                text: "🔒 Retention campaigns often have the highest CLV impact. Keeping existing customers is typically 5-25x cheaper than acquiring new ones!",
                trigger: 'retention_campaign_selected',
                priority: 3,
                conditions: ['retention_type_selected']
            },
            
            acquisition_balance: {
                text: "🆕 Acquisition campaigns bring in new customers, but watch your margins. New customers often have lower initial CLV than loyal ones.",
                trigger: 'acquisition_campaign_selected',
                priority: 3,
                conditions: ['acquisition_type_selected']
            },
            
            quarter_approaching: {
                text: "📅 Quarter ending soon! Your performance will be reviewed based on total revenue, marketing efficiency, and CLV:CAC ratio.",
                trigger: 'quarter_ending',
                priority: 2,
                conditions: ['month_2_of_quarter']
            },
            
            predictive_clv_unlock: {
                text: "🔓 Advanced CLV Formula Unlocked! Predictive CLV considers retention rates and discount rates for more accurate forecasting.",
                trigger: 'predictive_unlocked',
                priority: 3,
                conditions: ['level_2_reached']
            },
            
            seasonal_timing: {
                text: "🌸 Seasonal customers have timing-dependent value. Plan campaigns around their peak periods for maximum impact!",
                trigger: 'seasonal_persona',
                priority: 2,
                conditions: ['seasonal_persona_active']
            },
            
            value_optimization: {
                text: "💎 Focus on order value and margin improvements with existing customers. It's often easier than finding new ones!",
                trigger: 'value_campaign_selected',
                priority: 3,
                conditions: ['value_type_selected']
            }
        };
    }
    
    // Show a specific tip based on game events
    showTip(tipId, forceShow = false) {
        const tip = this.tips[tipId];
        if (!tip) return false;
        
        // Check if tip was already shown (unless forced)
        if (!forceShow && this.tipsShown.has(tipId)) {
            return false;
        }
        
        // Check conditions if they exist
        if (tip.conditions && !this.checkConditions(tip.conditions)) {
            return false;
        }
        
        this.displayTip(tip.text);
        this.tipsShown.add(tipId);
        this.tipHistory.push({
            tipId,
            timestamp: Date.now(),
            text: tip.text
        });
        
        return true;
    }
    
    // Check multiple conditions for tip display
    checkConditions(conditions) {
        // This would integrate with game state to check conditions
        // For now, return true for basic implementation
        return true;
    }
    
    // Display tip in the UI with animation
    displayTip(text) {
        if (!this.tipElement) return;
        
        // Add animation class
        this.tipElement.classList.add('tip-updating');
        
        // Update text after a brief pause for animation
        setTimeout(() => {
            this.tipElement.textContent = text;
            this.tipElement.classList.remove('tip-updating');
            this.tipElement.classList.add('tip-fresh');
            
            // Remove fresh class after animation
            setTimeout(() => {
                this.tipElement.classList.remove('tip-fresh');
            }, 2000);
        }, 200);
        
        console.log(`💬 Coach Tip: ${text}`);
    }
    
    // Contextual tip based on game events
    onGameEvent(eventType, eventData = {}) {
        switch (eventType) {
            case 'persona_generated':
                this.showTip('first_persona');
                
                // Check for seasonal persona
                if (eventData.personaType === 'seasonal_shoppers') {
                    setTimeout(() => this.showTip('seasonal_timing'), 3000);
                }
                break;
                
            case 'campaign_selected':
                const campaign = eventData.campaign;
                const persona = eventData.persona;
                
                // Check campaign type tips
                if (campaign.type === 'retention') {
                    this.showTip('retention_focus');
                } else if (campaign.type === 'acquisition') {
                    this.showTip('acquisition_balance');
                } else if (campaign.type === 'value') {
                    this.showTip('value_optimization');
                }
                
                // Check ROI
                const roi = eventData.roi;
                if (roi && roi.roi > 100) {
                    setTimeout(() => this.showTip('high_roi_tip'), 2000);
                }
                
                // Check persona match
                if (!campaign.bestFor.includes(persona.id)) {
                    setTimeout(() => this.showTip('campaign_strategy'), 1500);
                }
                break;
                
            case 'campaign_launched':
                this.showTip('clv_cac_ratio');
                break;
                
            case 'low_budget':
                this.showTip('budget_warning');
                break;
                
            case 'quarter_ending':
                this.showTip('quarter_approaching');
                break;
                
            case 'clv_calculated':
                this.showTip('clv_explanation');
                break;
                
            case 'level_up':
                if (eventData.level === 2) {
                    this.showTip('predictive_clv_unlock');
                }
                break;
        }
    }
    
    // Get contextual recommendations based on current game state
    getContextualRecommendations(gameState) {
        const recommendations = [];
        
        // Budget-based recommendations
        if (gameState.remainingBudget < 1000) {
            recommendations.push({
                type: 'budget',
                text: 'Consider low-cost campaigns like Email Automation ($400) for this month.',
                priority: 'high'
            });
        }
        
        // Persona-based recommendations
        if (gameState.currentPersona) {
            const persona = gameState.currentPersona;
            
            if (persona.id === 'high_value') {
                recommendations.push({
                    type: 'strategy',
                    text: 'High-value customers respond well to Premium Support and Loyalty Programs.',
                    priority: 'medium'
                });
            } else if (persona.id === 'new_subscribers') {
                recommendations.push({
                    type: 'strategy',
                    text: 'New subscribers need onboarding. Try Welcome Discounts or Content Marketing.',
                    priority: 'medium'
                });
            }
        }
        
        // Performance-based recommendations
        if (gameState.clvCacRatio && gameState.clvCacRatio < 2) {
            recommendations.push({
                type: 'performance',
                text: 'Your CLV:CAC ratio is below 2:1. Focus on retention campaigns to improve efficiency.',
                priority: 'high'
            });
        }
        
        return recommendations;
    }
    
    // Show educational content when requested
    showEducationalContent(topic) {
        const content = {
            clv_basics: {
                title: "Understanding CLV",
                text: "Customer Lifetime Value (CLV) predicts how much revenue a customer will generate over their relationship with your company. It's calculated using purchase frequency, order value, margin, and lifespan."
            },
            clv_formula: {
                title: "CLV Calculation",
                text: "Simple CLV = Monthly Transactions × Order Value × Gross Margin × Customer Lifespan (in months). This gives you the total expected revenue from a customer."
            },
            predictive_clv: {
                title: "Predictive CLV",
                text: "Advanced CLV = Simple CLV × (Retention Rate ÷ (1 + Discount Rate - Retention Rate)). This accounts for customer churn and time value of money."
            },
            clv_cac_ratio: {
                title: "CLV:CAC Ratio",
                text: "This ratio compares Customer Lifetime Value to Customer Acquisition Cost. A healthy ratio is 3:1 or higher, meaning customers are worth 3x what you spend to acquire them."
            },
            campaign_types: {
                title: "Campaign Types",
                text: "Acquisition campaigns bring new customers, Retention campaigns keep existing ones, and Value campaigns increase spending per customer. Each affects CLV differently."
            }
        };
        
        const info = content[topic];
        if (info) {
            this.displayTip(`📚 ${info.title}: ${info.text}`);
        }
    }
    
    // Reset coach state (for new games)
    reset() {
        this.tipsShown.clear();
        this.gamePhase = 'welcome';
        this.tipHistory = [];
        this.displayTip("👋 Welcome! Select a campaign strategy to begin your first month as CRM Campaign Manager.");
    }
}

// Export for use in other modules
window.GameCoach = GameCoach;