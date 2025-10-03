// @ts-check
const { test, expect } = require('@playwright/test');

test.describe('Movement Debug', () => {
  test('track customer movement over time', async ({ page }) => {
    await page.goto('/');
    
    // Enable console logging
    page.on('console', msg => {
      console.log(`BROWSER: ${msg.text()}`);
    });
    
    // Wait for game initialization
    await page.waitForFunction(() => window.game && window.game.customers);
    console.log('Game initialized, tracking customer movement...');
    
    // Track customer positions over time
    for (let i = 0; i < 15; i++) {
      await page.waitForTimeout(1000); // Wait 1 second
      
      const customerStatus = await page.evaluate(() => {
        const customers = window.game.customers;
        if (customers.length === 0) return { count: 0, message: 'No customers' };
        
        const customer = customers[0];
        return {
          count: customers.length,
          position: { x: Math.round(customer.x), y: Math.round(customer.y) },
          visible: customer.x > -50 && customer.x < 1200,
          speed: customer.speed,
          type: customer.type.name
        };
      });
      
      console.log(`T+${i+1}s:`, JSON.stringify(customerStatus));
      
      // If customer is visible, take a screenshot and break
      if (customerStatus.visible) {
        console.log('✅ Customer is now visible! Taking screenshot...');
        await page.screenshot({ 
          path: `test-results/customer-visible-${i+1}s.png`, 
          fullPage: true 
        });
        break;
      }
    }
    
    // Final screenshot regardless
    await page.screenshot({ 
      path: 'test-results/final-movement-state.png', 
      fullPage: true 
    });
    
    // Test clicking when customer should be visible
    const clickableCustomer = await page.evaluate(() => {
      const customers = window.game.customers;
      if (customers.length === 0) return null;
      
      const customer = customers[0];
      if (customer.x > 50 && customer.x < 1150) {
        return {
          x: customer.x,
          y: customer.y,
          clickable: true
        };
      }
      return { clickable: false };
    });
    
    if (clickableCustomer && clickableCustomer.clickable) {
      console.log('Attempting to click customer at:', clickableCustomer);
      
      // Try clicking on the customer
      await page.locator('#gameCanvas').click({
        position: { 
          x: Math.round(clickableCustomer.x), 
          y: Math.round(clickableCustomer.y) 
        },
        force: true
      });
      
      // Check if customer was selected
      const selectionResult = await page.evaluate(() => {
        return {
          selected: window.game.selectedCustomer !== null,
          customerInfo: window.game.selectedCustomer ? {
            type: window.game.selectedCustomer.type.name,
            position: {
              x: Math.round(window.game.selectedCustomer.x),
              y: Math.round(window.game.selectedCustomer.y)
            }
          } : null
        };
      });
      
      console.log('Selection result:', selectionResult);
      
      // Take screenshot after click
      await page.screenshot({ 
        path: 'test-results/after-click.png', 
        fullPage: true 
      });
    } else {
      console.log('❌ No clickable customer found');
    }
  });
});