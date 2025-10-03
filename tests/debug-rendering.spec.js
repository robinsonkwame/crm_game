// @ts-check
const { test, expect } = require('@playwright/test');

test.describe('Debug Rendering', () => {
  test('debug Zdog character rendering', async ({ page }) => {
    await page.goto('/');
    
    // Enable console logging
    page.on('console', msg => {
      console.log(`BROWSER: ${msg.text()}`);
    });
    
    page.on('pageerror', exception => {
      console.log(`PAGE ERROR: ${exception.message}`);
    });
    
    // Wait for game initialization
    await page.waitForFunction(() => window.game && window.game.customers);
    console.log('Game initialized');
    
    // Wait for customers to spawn
    await page.waitForTimeout(3000);
    
    // Get detailed customer info
    const customerInfo = await page.evaluate(() => {
      const customers = window.game.customers;
      if (customers.length === 0) return { count: 0 };
      
      const customer = customers[0];
      return {
        count: customers.length,
        position: { x: customer.x, y: customer.y },
        hasIllo: !!customer.illo,
        hasZdogCanvas: !!customer.zdogCanvas,
        hasCharacter: !!customer.character,
        zdogCanvasSize: customer.zdogCanvas ? {
          width: customer.zdogCanvas.width,
          height: customer.zdogCanvas.height
        } : null,
        type: customer.type.name
      };
    });
    
    console.log('Customer Info:', JSON.stringify(customerInfo, null, 2));
    
    // Check if Zdog canvas has content
    const zdogCanvasHasContent = await page.evaluate(() => {
      const customer = window.game.customers[0];
      if (!customer || !customer.zdogCanvas) return false;
      
      const ctx = customer.zdogCanvas.getContext('2d');
      const imageData = ctx.getImageData(0, 0, customer.zdogCanvas.width, customer.zdogCanvas.height);
      
      // Check if any pixels are not transparent
      for (let i = 3; i < imageData.data.length; i += 4) {
        if (imageData.data[i] !== 0) { // Alpha channel not 0
          return true;
        }
      }
      return false;
    });
    
    console.log('Zdog canvas has content:', zdogCanvasHasContent);
    
    // Test manual Zdog rendering
    const manualZdogTest = await page.evaluate(() => {
      try {
        // Create a test canvas
        const testCanvas = document.createElement('canvas');
        testCanvas.width = 100;
        testCanvas.height = 100;
        
        // Create a simple Zdog illustration
        const illo = new Zdog.Illustration({
          element: testCanvas,
          zoom: 2
        });
        
        // Add a simple shape
        new Zdog.Ellipse({
          addTo: illo,
          diameter: 20,
          color: '#ff0000'
        });
        
        // Render
        illo.updateRenderGraph();
        
        // Check if it has content
        const ctx = testCanvas.getContext('2d');
        const imageData = ctx.getImageData(0, 0, testCanvas.width, testCanvas.height);
        
        for (let i = 3; i < imageData.data.length; i += 4) {
          if (imageData.data[i] !== 0) {
            return { success: true, message: 'Manual Zdog test successful' };
          }
        }
        
        return { success: false, message: 'Manual Zdog test failed - no content' };
      } catch (error) {
        return { success: false, message: `Manual Zdog test error: ${error.message}` };
      }
    });
    
    console.log('Manual Zdog test:', manualZdogTest);
    
    // Take screenshot for visual debugging
    await page.screenshot({ 
      path: 'test-results/debug-rendering.png', 
      fullPage: true 
    });
    
    // Debug the render method step by step
    const renderDebug = await page.evaluate(() => {
      if (window.game.customers.length === 0) return { error: 'No customers' };
      
      const customer = window.game.customers[0];
      const gameCanvas = document.getElementById('gameCanvas');
      const ctx = gameCanvas.getContext('2d');
      
      try {
        // Check if customer render method exists
        if (typeof customer.render !== 'function') {
          return { error: 'Customer render method missing' };
        }
        
        // Try to call render method directly
        customer.render(ctx);
        
        // Check if game canvas has any content after render
        const gameImageData = ctx.getImageData(0, 0, gameCanvas.width, gameCanvas.height);
        let gameHasContent = false;
        for (let i = 3; i < gameImageData.data.length; i += 4) {
          if (gameImageData.data[i] !== 0) {
            gameHasContent = true;
            break;
          }
        }
        
        // Also check if zdogCanvas element exists and log its properties
        const zdogCanvasInfo = {
          exists: !!customer.zdogCanvas,
          width: customer.zdogCanvas ? customer.zdogCanvas.width : null,
          height: customer.zdogCanvas ? customer.zdogCanvas.height : null,
          hasContext: customer.zdogCanvas ? !!customer.zdogCanvas.getContext('2d') : false
        };
        
        return {
          success: true,
          gameCanvasHasContentAfterRender: gameHasContent,
          zdogCanvasInfo,
          customerPosition: { x: customer.x, y: customer.y },
          customerVisible: customer.x > -50 && customer.x < gameCanvas.width + 50
        };
        
      } catch (error) {
        return { 
          error: `Render failed: ${error.message}`,
          stack: error.stack
        };
      }
    });
    
    console.log('Render Debug:', JSON.stringify(renderDebug, null, 2));
    
    // Try a simple test - draw something directly to game canvas
    const directDrawTest = await page.evaluate(() => {
      const gameCanvas = document.getElementById('gameCanvas');
      const ctx = gameCanvas.getContext('2d');
      
      // Clear and draw a simple test shape
      ctx.fillStyle = 'red';
      ctx.fillRect(100, 100, 50, 50);
      
      // Check if it's there
      const imageData = ctx.getImageData(100, 100, 50, 50);
      for (let i = 0; i < imageData.data.length; i += 4) {
        if (imageData.data[i] > 0) { // Red channel
          return { success: true, message: 'Direct drawing works' };
        }
      }
      
      return { success: false, message: 'Direct drawing failed' };
    });
    
    console.log('Direct Draw Test:', directDrawTest);
    
    // Force game loop to run once
    const gameLoopTest = await page.evaluate(() => {
      if (!window.game || !window.game.gameLoop) {
        return { error: 'Game loop not available' };
      }
      
      try {
        // Force one game loop iteration
        window.game.gameLoop(performance.now());
        return { success: true, message: 'Game loop executed' };
      } catch (error) {
        return { error: `Game loop failed: ${error.message}` };
      }
    });
    
    console.log('Game Loop Test:', gameLoopTest);
    
    expect(customerInfo.count).toBeGreaterThan(0);
  });
});