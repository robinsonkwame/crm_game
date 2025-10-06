// Campaign definitions based on real CRM strategies that affect CLV components
const CAMPAIGNS = {
    // Low-cost acquisition campaigns
    welcome_discount: {
        id: 'welcome_discount',
        name: '🎁 Welcome Discount Campaign',
        description: 'Offer 20% discount to new customers to drive initial purchase',
        type: 'acquisition',
        cost: 800,
        effects: {
            initialTransactions: 0.4, // +40% initial conversion
            orderValue: -0.2, // -20% due to discount
            acquisitionRate: 0.5 // +50% new customer acquisition
        },
        bestFor: ['new_subscribers', 'price_sensitive'],
        duration: 'monthly',
        educationalNote: 'Lower margins but higher acquisition - watch your CLV:CAC ratio!'
    },
    
    content_marketing: {
        id: 'content_marketing',
        name: '📝 Content Marketing Campaign',
        description: 'Educational blog posts, videos, and guides to build trust',
        type: 'retention',
        cost: 1200,
        effects: {
            retentionRate: 0.15, // +15% retention
            brandAwareness: 0.3, // +30% brand awareness
            customerLifespan: 0.2 // +20% average lifespan
        },
        bestFor: ['high_value', 'professional_buyers'],
        duration: 'monthly',
        educationalNote: 'Builds long-term relationships and extends customer lifespan'
    },
    
    loyalty_program: {
        id: 'loyalty_program',
        name: '⭐ Premium Loyalty Program',
        description: 'Points-based rewards system with exclusive benefits',
        type: 'retention',
        cost: 2000,
        effects: {
            retentionRate: 0.25, // +25% retention
            monthlyTransactions: 0.15, // +15% purchase frequency
            customerLifespan: 0.4, // +40% lifespan
            satisfactionScore: 0.3 // +30% satisfaction
        },
        bestFor: ['frequent_buyers', 'high_value'],
        duration: 'monthly',
        educationalNote: 'High upfront cost but dramatically improves CLV through retention'
    },
    
    social_media_engagement: {
        id: 'social_media_engagement',
        name: '📱 Social Media Blitz',
        description: 'Targeted social media ads and influencer partnerships',
        type: 'acquisition',
        cost: 600,
        effects: {
            brandVisibility: 0.5, // +50% visibility
            acquisitionRate: 0.3, // +30% new customers
            youngDemographic: 0.6 // +60% appeal to younger customers
        },
        bestFor: ['seasonal_shoppers', 'new_subscribers'],
        duration: 'monthly',
        educationalNote: 'Great for awareness but may attract lower-value customers'
    },
    
    upsell_campaign: {
        id: 'upsell_campaign',
        name: '📈 Premium Upselling',
        description: 'Encourage existing customers to upgrade to higher-value products',
        type: 'value',
        cost: 1000,
        effects: {
            orderValue: 0.35, // +35% average order value
            grossMargin: 0.15, // +15% margin on premium products
            premiumAdoption: 0.4 // +40% premium product adoption
        },
        bestFor: ['frequent_buyers', 'high_value'],
        duration: 'monthly',
        educationalNote: 'Maximizes value from existing customers - high ROI potential'
    },
    
    email_automation: {
        id: 'email_automation',
        name: '📧 Smart Email Automation',
        description: 'Personalized email sequences based on customer behavior',
        type: 'retention',
        cost: 400,
        effects: {
            monthlyTransactions: 0.20, // +20% purchase frequency
            retentionRate: 0.10, // +10% retention
            personalizationScore: 0.4 // +40% personalization
        },
        bestFor: ['frequent_buyers', 'seasonal_shoppers'],
        duration: 'monthly',
        educationalNote: 'Cost-effective way to stay top-of-mind and drive repeat purchases'
    },
    
    referral_program: {
        id: 'referral_program',
        name: '👥 Customer Referral Program',
        description: 'Incentivize existing customers to refer friends and family',
        type: 'acquisition',
        cost: 1500,
        effects: {
            acquisitionRate: 0.4, // +40% through referrals
            referralQuality: 0.5, // +50% higher value referrals
            networkEffect: 0.3, // +30% viral growth
            customerLifespan: 0.15 // +15% lifespan (referred customers stay longer)
        },
        bestFor: ['high_value', 'brand_advocates'],
        duration: 'monthly',
        educationalNote: 'Leverages satisfied customers to acquire high-quality new customers'
    },
    
    customer_service_boost: {
        id: 'customer_service_boost',
        name: '🎧 Premium Customer Support',
        description: '24/7 support, dedicated account managers, and priority service',
        type: 'retention',
        cost: 1800,
        effects: {
            satisfactionScore: 0.4, // +40% satisfaction
            retentionRate: 0.20, // +20% retention
            churnReduction: 0.35, // -35% churn risk
            wordOfMouth: 0.25 // +25% positive word of mouth
        },
        bestFor: ['high_value', 'professional_buyers'],
        duration: 'monthly',
        educationalNote: 'Premium service reduces churn and creates brand advocates'
    }
};

// Customer persona definitions with realistic CLV components
const CUSTOMER_PERSONAS = {
    new_subscribers: {
        id: 'new_subscribers',
        name: 'New Subscribers',
        description: 'Recently signed up customers exploring your offerings',
        baseMetrics: {
            monthlyTransactions: 0.8,
            orderValue: 45,
            grossMargin: 0.35,
            customerLifespan: 8, // months
            retentionRate: 0.65,
            discountRate: 0.10
        },
        characteristics: [
            'High potential but uncertain',
            'Price-sensitive initially',
            'Need onboarding and education'
        ],
        riskFactors: ['High early churn risk', 'Discount dependency'],
        opportunities: ['Build habits', 'Exceed expectations']
    },
    
    frequent_buyers: {
        id: 'frequent_buyers',
        name: 'Frequent Buyers',
        description: 'Loyal customers who purchase regularly',
        baseMetrics: {
            monthlyTransactions: 2.5,
            orderValue: 65,
            grossMargin: 0.40,
            customerLifespan: 24,
            retentionRate: 0.85,
            discountRate: 0.08
        },
        characteristics: [
            'Established purchase habits',
            'Higher lifetime value',
            'Responsive to loyalty programs'
        ],
        riskFactors: ['May plateau', 'Competitor targeting'],
        opportunities: ['Upsell potential', 'Referral source']
    },
    
    high_value: {
        id: 'high_value',
        name: 'High-Value Customers',
        description: 'Premium customers with large order values',
        baseMetrics: {
            monthlyTransactions: 1.8,
            orderValue: 150,
            grossMargin: 0.50,
            customerLifespan: 30,
            retentionRate: 0.80,
            discountRate: 0.06
        },
        characteristics: [
            'High revenue per customer',
            'Quality and service focused',
            'Long-term relationships'
        ],
        riskFactors: ['High expectations', 'Significant loss if churned'],
        opportunities: ['Premium services', 'Exclusive offerings']
    },
    
    seasonal_shoppers: {
        id: 'seasonal_shoppers',
        name: 'Seasonal Shoppers',
        description: 'Customers who purchase primarily during specific periods',
        baseMetrics: {
            monthlyTransactions: 0.4, // Low average, high seasonality
            orderValue: 85,
            grossMargin: 0.30,
            customerLifespan: 15,
            retentionRate: 0.45, // Lower retention between seasons
            discountRate: 0.12
        },
        characteristics: [
            'Seasonal purchase patterns',
            'Event-driven behavior',
            'Price-conscious timing'
        ],
        riskFactors: ['Long inactive periods', 'Competition during peak season'],
        opportunities: ['Off-season engagement', 'Expand to other seasons']
    },
    
    price_sensitive: {
        id: 'price_sensitive',
        name: 'Deal Hunters',
        description: 'Bargain-focused customers who follow promotions',
        baseMetrics: {
            monthlyTransactions: 1.2,
            orderValue: 35,
            grossMargin: 0.25, // Lower due to discounts
            customerLifespan: 12,
            retentionRate: 0.55,
            discountRate: 0.15
        },
        characteristics: [
            'Promotion-driven purchases',
            'High price sensitivity',
            'Opportunistic buying'
        ],
        riskFactors: ['Low loyalty', 'Margin pressure'],
        opportunities: ['Volume sales', 'Convert to value perception']
    }
};

class CampaignManager {
    constructor() {
        this.availableCampaigns = { ...CAMPAIGNS };
        this.activeCampaigns = new Map();
        this.campaignHistory = [];
        this.currentMonth = 1;
        this.currentQuarter = 1;
        this.monthlyBudget = 5000;
        this.quarterlyRevenue = 0;
        this.totalMarketingCosts = 0;
        this.currentPersona = null;
        
        this.generateMonthlyPersona();
    }
    
    generateMonthlyPersona() {
        const personaIds = Object.keys(CUSTOMER_PERSONAS);
        const randomPersonaId = personaIds[Math.floor(Math.random() * personaIds.length)];
        this.currentPersona = {
            ...CUSTOMER_PERSONAS[randomPersonaId],
            // Add some variation to base metrics
            actualMetrics: this.addVariation(CUSTOMER_PERSONAS[randomPersonaId].baseMetrics)
        };
        
        console.log(`📊 New persona generated: ${this.currentPersona.name}`);
        return this.currentPersona;
    }
    
    addVariation(baseMetrics) {
        const varied = { ...baseMetrics };
        
        // Add ±15% variation to make each persona instance unique
        varied.monthlyTransactions *= (0.85 + Math.random() * 0.3);
        varied.orderValue *= (0.85 + Math.random() * 0.3);
        varied.grossMargin *= (0.90 + Math.random() * 0.2);
        varied.customerLifespan *= (0.80 + Math.random() * 0.4);
        varied.retentionRate *= (0.90 + Math.random() * 0.2);
        
        return varied;
    }
    
    calculateSimpleCLV(metrics = null) {
        const m = metrics || this.currentPersona.actualMetrics;
        return m.monthlyTransactions * m.orderValue * m.grossMargin * m.customerLifespan;
    }
    
    calculatePredictiveCLV(metrics = null) {
        const m = metrics || this.currentPersona.actualMetrics;
        const simpleCLV = this.calculateSimpleCLV(m);
        return simpleCLV * (m.retentionRate / (1 + m.discountRate - m.retentionRate));
    }
    
    canAffordCampaign(campaignId, remainingBudget = null) {
        const budget = remainingBudget || this.monthlyBudget;
        const campaign = this.availableCampaigns[campaignId];
        return campaign && budget >= campaign.cost;
    }
    
    calculateCampaignROI(campaignId) {
        const campaign = this.availableCampaigns[campaignId];
        if (!campaign || !this.currentPersona) return null;
        
        const currentCLV = this.calculatePredictiveCLV();
        const simulatedMetrics = this.simulateCampaignEffects(campaign, this.currentPersona.actualMetrics);
        const newCLV = this.calculatePredictiveCLV(simulatedMetrics);
        
        const clvIncrease = newCLV - currentCLV;
        const roi = ((clvIncrease - campaign.cost) / campaign.cost) * 100;
        
        return {
            roi,
            currentCLV,
            newCLV,
            clvIncrease,
            cost: campaign.cost,
            clvCacRatio: Math.round((newCLV / campaign.cost) * 10) / 10
        };
    }
    
    simulateCampaignEffects(campaign, baseMetrics) {
        const metrics = { ...baseMetrics };
        
        // Apply campaign effects based on type
        Object.entries(campaign.effects).forEach(([effect, value]) => {
            switch (effect) {
                case 'retentionRate':
                    metrics.retentionRate = Math.min(0.95, metrics.retentionRate + value);
                    break;
                case 'monthlyTransactions':
                    metrics.monthlyTransactions *= (1 + value);
                    break;
                case 'orderValue':
                    metrics.orderValue *= (1 + value);
                    break;
                case 'grossMargin':
                    metrics.grossMargin = Math.min(0.80, metrics.grossMargin + value);
                    break;
                case 'customerLifespan':
                    metrics.customerLifespan *= (1 + value);
                    break;
                case 'acquisitionRate':
                    // This affects customer volume, not individual CLV
                    metrics.acquisitionMultiplier = (metrics.acquisitionMultiplier || 1) * (1 + value);
                    break;
            }
        });
        
        return metrics;
    }
    
    launchCampaign(campaignId, budget) {
        const campaign = this.availableCampaigns[campaignId];
        
        if (!this.canAffordCampaign(campaignId, budget)) {
            return { success: false, reason: 'insufficient_budget' };
        }
        
        // Apply campaign effects to current persona
        this.currentPersona.actualMetrics = this.simulateCampaignEffects(
            campaign, 
            this.currentPersona.actualMetrics
        );
        
        // Track campaign
        const campaignResult = {
            month: this.currentMonth,
            campaign: campaign,
            cost: campaign.cost,
            persona: this.currentPersona.id,
            roi: this.calculateCampaignROI(campaignId)
        };
        
        this.campaignHistory.push(campaignResult);
        this.totalMarketingCosts += campaign.cost;
        
        // Calculate revenue generated
        const clvIncrease = campaignResult.roi.clvIncrease;
        const acquisitionMultiplier = this.currentPersona.actualMetrics.acquisitionMultiplier || 1;
        const monthlyRevenue = clvIncrease * acquisitionMultiplier;
        this.quarterlyRevenue += monthlyRevenue;
        
        return {
            success: true,
            campaignResult,
            monthlyRevenue,
            remainingBudget: budget - campaign.cost
        };
    }
    
    nextMonth() {
        this.currentMonth++;
        
        // Check if quarter ended
        if (this.currentMonth % 3 === 1) {
            this.currentQuarter++;
            const quarterSummary = this.getQuarterSummary();
            this.quarterlyRevenue = 0; // Reset for new quarter
            return { quarterEnded: true, quarterSummary };
        }
        
        // Generate new persona for new month
        this.generateMonthlyPersona();
        
        return { quarterEnded: false };
    }
    
    getQuarterSummary() {
        const lastThreeMonths = this.campaignHistory.slice(-3);
        const totalSpent = lastThreeMonths.reduce((sum, c) => sum + c.cost, 0);
        const avgCLV = lastThreeMonths.reduce((sum, c) => sum + c.roi.newCLV, 0) / lastThreeMonths.length || 0;
        const avgCAC = totalSpent / lastThreeMonths.length || 0;
        
        return {
            quarter: this.currentQuarter - 1,
            revenue: this.quarterlyRevenue,
            totalSpent,
            avgCLV,
            avgCAC,
            clvCacRatio: avgCAC > 0 ? Math.round((avgCLV / avgCAC) * 10) / 10 : 0,
            campaigns: lastThreeMonths
        };
    }
    
    getRecommendations() {
        if (!this.currentPersona) return [];
        
        const recommendations = [];
        
        Object.entries(this.availableCampaigns).forEach(([id, campaign]) => {
            if (this.canAffordCampaign(id)) {
                const roi = this.calculateCampaignROI(id);
                const fit = campaign.bestFor.includes(this.currentPersona.id) ? 90 : 50;
                
                recommendations.push({
                    campaignId: id,
                    campaign,
                    roi: roi.roi,
                    fit,
                    score: roi.roi * 0.7 + fit * 0.3
                });
            }
        });
        
        return recommendations.sort((a, b) => b.score - a.score);
    }
}

// Utility functions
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

function getMonthName(monthNumber) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                   'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[(monthNumber - 1) % 12];
}

// Export for use in other modules
window.CAMPAIGNS = CAMPAIGNS;
window.CUSTOMER_PERSONAS = CUSTOMER_PERSONAS;
window.CampaignManager = CampaignManager;
window.getMonthName = getMonthName;