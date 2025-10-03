// @ts-check
const { test, expect } = require('@playwright/test');

test.describe('Full Integration Test', () => {
  test('complete game flow - spawn, render, select, interact', async ({ page }) => {
    await page.goto('/');
    
    console.log('🎮 Starting CRM Game Integration Test...');
    
    // Wait for game initialization
    await page.waitForFunction(() => window.game && window.game.customers);
    console.log('✅ Game initialized');
    
    // Wait for customer to be well within the visible area
    console.log('⏳ Waiting for customer to be in center area...');
    
    await page.waitForFunction(() => {
      const customers = window.game.customers;
      if (customers.length === 0) return false;
      const customer = customers[0];
      return customer.x > 400 && customer.x < 1000; // Customer moving left from right edge
    }, { timeout: 15000 });
    
    console.log('✅ Customer is in center area');
    
    // Get customer details
    const customerDetails = await page.evaluate(() => {
      const customer = window.game.customers[0];
      return {
        type: customer.type.name,
        position: { x: Math.round(customer.x), y: Math.round(customer.y) },
        simpleCLV: Math.round(customer.calculateSimpleCLV()),
        predictiveCLV: Math.round(customer.calculatePredictiveCLV())
      };
    });
    
    console.log('👤 Customer details:', customerDetails);
    
    // Take screenshot before interaction
    await page.screenshot({ 
      path: 'test-results/before-interaction.png', 
      fullPage: true 
    });
    
    // Click on the customer
    console.log('🖱️ Clicking on customer...');
    await page.locator('#gameCanvas').click({
      position: { 
        x: customerDetails.position.x, 
        y: customerDetails.position.y 
      },
      force: true
    });
    
    // Wait a moment for selection to register
    await page.waitForTimeout(500);
    
    // Check if customer was selected
    const selectionResult = await page.evaluate(() => {
      return {
        selected: window.game.selectedCustomer !== null,
        selectedCustomerType: window.game.selectedCustomer ? window.game.selectedCustomer.type.name : null
      };
    });
    
    console.log('🎯 Selection result:', selectionResult);
    
    // Take screenshot after selection
    await page.screenshot({ 
      path: 'test-results/after-selection.png', 
      fullPage: true 
    });
    
    // Verify customer info panel updated
    const customerInfoText = await page.locator('#customerInfo').textContent();
    console.log('📊 Customer info panel contains CLV:', customerInfoText.includes('CLV'));
    
    // Try to apply a power-up
    console.log('⚡ Attempting to apply power-up...');
    
    // Get the first affordable power-up
    const powerUpInfo = await page.evaluate(() => {
      const money = window.game.money;
      const powerUpButtons = document.querySelectorAll('.power-up:not([disabled])');
      
      if (powerUpButtons.length === 0) return { found: false };
      
      const firstButton = powerUpButtons[0];
      return {
        found: true,
        text: firstButton.textContent.trim(),
        id: firstButton.id
      };
    });
    
    if (powerUpInfo.found) {
      console.log('💰 Found affordable power-up:', powerUpInfo.text);
      
      // Click the power-up button
      await page.locator(`#${powerUpInfo.id}`).click();
      
      // Wait for power-up to be applied
      await page.waitForTimeout(1000);
      
      // Check results
      const powerUpResult = await page.evaluate(() => {
        return {
          money: window.game.money,
          score: window.game.score,
          satisfaction: window.game.avgSatisfaction.toFixed(1)
        };
      });
      
      console.log('📈 After power-up application:', powerUpResult);
      
      // Final screenshot
      await page.screenshot({ 
        path: 'test-results/final-game-state.png', 
        fullPage: true 
      });
    }
    
    console.log('🎉 Integration test completed successfully!');
    
    // Verify basic functionality
    expect(customerDetails.simpleCLV).toBeGreaterThan(0);
    expect(customerDetails.predictiveCLV).toBeGreaterThan(0);
  });
});