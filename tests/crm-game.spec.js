// @ts-check
const { test, expect } = require('@playwright/test');

test.describe('CRM Game', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load the game successfully', async ({ page }) => {
    // Check if the page title is correct
    await expect(page).toHaveTitle(/CRM Simulator Game/);
    
    // Check if main elements are present
    await expect(page.locator('h1')).toContainText('CRM Customer Simulator');
    
    // Check if game canvases are present
    await expect(page.locator('#gameCanvas')).toBeVisible();
    await expect(page.locator('#uiCanvas')).toBeVisible();
    
    // Check if power-up grid is present
    await expect(page.locator('#powerUpGrid')).toBeVisible();
  });

  test('should initialize Zdog library', async ({ page }) => {
    // Wait for Zdog to load and check console for success message
    await page.waitForFunction(() => typeof window.Zdog !== 'undefined');
    
    // Check if game initializes
    await page.waitForFunction(() => typeof window.game !== 'undefined');
    
    // Log console messages
    page.on('console', msg => {
      if (msg.type() === 'log') {
        console.log('PAGE LOG:', msg.text());
      }
    });
  });

  test('should spawn customers after initialization', async ({ page }) => {
    // Wait for game to initialize
    await page.waitForFunction(() => window.game && window.game.customers);
    
    // Wait a few seconds for customers to spawn
    await page.waitForTimeout(5000);
    
    // Check if customers have spawned
    const customerCount = await page.evaluate(() => {
      return window.game ? window.game.customers.length : 0;
    });
    
    console.log('Customer count:', customerCount);
    expect(customerCount).toBeGreaterThan(0);
  });

  test('should render Zdog characters on canvas', async ({ page }) => {
    // Wait for game initialization
    await page.waitForFunction(() => window.game && window.game.customers);
    
    // Wait for customers to spawn
    await page.waitForTimeout(5000);
    
    // Take a screenshot to see what's rendered
    await page.screenshot({ 
      path: 'test-results/game-state.png', 
      fullPage: true 
    });
    
    // Check if canvas has any content (not completely blank)
    const canvasContent = await page.evaluate(() => {
      const canvas = document.getElementById('gameCanvas');
      const ctx = canvas.getContext('2d');
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      
      // Check if any pixels are not transparent
      for (let i = 3; i < imageData.data.length; i += 4) {
        if (imageData.data[i] !== 0) { // Alpha channel not 0
          return true;
        }
      }
      return false;
    });
    
    console.log('Canvas has content:', canvasContent);
    expect(canvasContent).toBe(true);
  });

  test('should allow customer selection', async ({ page }) => {
    // Wait for customers to spawn
    await page.waitForFunction(() => window.game && window.game.customers.length > 0);
    await page.waitForTimeout(2000);
    
    // Get the first customer position
    const customerPosition = await page.evaluate(() => {
      const customer = window.game.customers[0];
      return customer ? { x: customer.x, y: customer.y } : null;
    });
    
    if (customerPosition) {
      // Click on the customer
      await page.locator('#gameCanvas').click({
        position: { x: customerPosition.x, y: customerPosition.y }
      });
      
      // Check if customer is selected
      const isSelected = await page.evaluate(() => {
        return window.game.selectedCustomer !== null;
      });
      
      expect(isSelected).toBe(true);
      
      // Check if customer info is displayed
      await expect(page.locator('#customerInfo')).toContainText('CLV');
    }
  });

  test('should display power-ups with correct costs', async ({ page }) => {
    // Check if power-ups are loaded
    const powerUpCount = await page.locator('.power-up').count();
    expect(powerUpCount).toBeGreaterThan(0);
    
    // Check if first power-up has cost information
    const firstPowerUp = page.locator('.power-up').first();
    await expect(firstPowerUp).toContainText('$');
    
    // Take screenshot of power-ups
    await page.screenshot({ 
      path: 'test-results/powerups.png',
      clip: { x: 0, y: 200, width: 1200, height: 400 }
    });
  });

  test('should calculate CLV correctly', async ({ page }) => {
    // Wait for customers to spawn
    await page.waitForFunction(() => window.game && window.game.customers.length > 0);
    await page.waitForTimeout(2000);
    
    // Get CLV calculations from first customer
    const clvData = await page.evaluate(() => {
      const customer = window.game.customers[0];
      if (!customer) return null;
      
      return {
        simpleCLV: customer.calculateSimpleCLV(),
        predictiveCLV: customer.calculatePredictiveCLV(),
        monthlyTransactions: customer.monthlyTransactions,
        orderValue: customer.orderValue,
        grossMargin: customer.grossMargin,
        lifespan: customer.lifespan,
        retentionRate: customer.retentionRate,
        discountRate: customer.discountRate
      };
    });
    
    if (clvData) {
      console.log('CLV Data:', clvData);
      
      // Verify Simple CLV calculation
      const expectedSimpleCLV = clvData.monthlyTransactions * clvData.orderValue * clvData.grossMargin * clvData.lifespan;
      expect(Math.abs(clvData.simpleCLV - expectedSimpleCLV)).toBeLessThan(0.01);
      
      // Verify Predictive CLV is different from Simple CLV
      expect(clvData.predictiveCLV).not.toEqual(clvData.simpleCLV);
      
      // Both CLV values should be positive
      expect(clvData.simpleCLV).toBeGreaterThan(0);
      expect(clvData.predictiveCLV).toBeGreaterThan(0);
    }
  });
});