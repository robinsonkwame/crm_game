const { test, expect } = require('@playwright/test');

test.describe('Click Debug Test', () => {
    test('debug customer clicking with detailed coordinate logging', async ({ page }) => {
        await page.goto('/');
        
        console.log('🎮 Starting click debug test...');
        
        // Wait for game to be ready
        await page.waitForFunction(() => {
            return window.game && window.game.canvas;
        });
        
        console.log('✅ Game initialized');
        
        // Wait for customer to spawn and be visible
        await page.waitForFunction(() => {
            const customers = window.game.customers;
            if (customers.length === 0) return false;
            const customer = customers[0];
            return customer.x > 300 && customer.x < 1000; // Customer in visible area
        }, { timeout: 15000 });
        
        console.log('✅ Customer is visible');
        
        // Get detailed customer info
        const customerInfo = await page.evaluate(() => {
            const customer = window.game.customers[0];
            return {
                x: customer.x,
                y: customer.y,
                zdogCanvasWidth: customer.zdogCanvas.width,
                zdogCanvasHeight: customer.zdogCanvas.height,
                scale: customer.scale
            };
        });
        
        console.log('👤 Customer info:', customerInfo);
        
        // Get canvas dimensions and position
        const canvasInfo = await page.evaluate(() => {
            const canvas = window.game.canvas;
            const rect = canvas.getBoundingClientRect();
            return {
                width: canvas.width,
                height: canvas.height,
                rectLeft: rect.left,
                rectTop: rect.top,
                rectWidth: rect.width,
                rectHeight: rect.height
            };
        });
        
        console.log('📐 Canvas info:', canvasInfo);
        
        // Calculate click coordinates
        const clickX = customerInfo.x;
        const clickY = customerInfo.y;
        
        console.log(`🎯 Planned click at customer position: (${clickX}, ${clickY})`);
        
        // Convert to browser coordinates
        const browserClickX = canvasInfo.rectLeft + clickX;
        const browserClickY = canvasInfo.rectTop + clickY;
        
        console.log(`🖱️ Browser click coordinates: (${browserClickX}, ${browserClickY})`);
        
        // Test the contains method directly
        const containsTest = await page.evaluate(({ mouseX, mouseY }) => {
            const customer = window.game.customers[0];
            const distance = Math.sqrt((mouseX - customer.x) ** 2 + (mouseY - customer.y) ** 2);
            return {
                mouseX,
                mouseY,
                customerX: customer.x,
                customerY: customer.y,
                distance,
                clickRadius: 50,
                contains: customer.contains(mouseX, mouseY)
            };
        }, { mouseX: clickX, mouseY: clickY });
        
        console.log('🧮 Contains test:', containsTest);
        
        // Try clicking at the customer's exact position
        await page.click('canvas#gameCanvas', { 
            position: { x: clickX, y: clickY }
        });
        
        // Check if selection worked
        const selectionResult = await page.evaluate(() => {
            return {
                selectedCustomer: !!window.game.selectedCustomer,
                selectedCustomerType: window.game.selectedCustomer ? window.game.selectedCustomer.type.name : null,
                numCustomers: window.game.customers.length
            };
        });
        
        console.log('🎯 Selection result after exact position click:', selectionResult);
        
        // Try clicking with a larger area
        const attempts = [
            { x: clickX, y: clickY }, // Exact position
            { x: clickX - 25, y: clickY }, // Left
            { x: clickX + 25, y: clickY }, // Right  
            { x: clickX, y: clickY - 25 }, // Above
            { x: clickX, y: clickY + 25 }, // Below
        ];
        
        for (let i = 0; i < attempts.length; i++) {
            const attempt = attempts[i];
            console.log(`🎯 Attempt ${i + 1}: clicking at (${attempt.x}, ${attempt.y})`);
            
            await page.click('canvas#gameCanvas', { 
                position: { x: attempt.x, y: attempt.y }
            });
            
            const result = await page.evaluate(() => {
                return !!window.game.selectedCustomer;
            });
            
            console.log(`   Result: ${result ? '✅ Selected' : '❌ Not selected'}`);
            
            if (result) {
                console.log('🎉 Found working click position!');
                break;
            }
        }
        
        // Final debug of canvas click handling
        console.log('🔍 Testing canvas click handler...');
        
        const handlerTest = await page.evaluate(({ testX, testY }) => {
            // Simulate the handleCanvasClick method directly
            let clickedCustomer = null;
            for (let customer of window.game.customers) {
                if (customer.contains(testX, testY)) {
                    clickedCustomer = customer;
                    break;
                }
            }
            
            return {
                testCoordinates: { x: testX, y: testY },
                foundCustomer: !!clickedCustomer,
                customersCount: window.game.customers.length,
                firstCustomerPos: window.game.customers.length > 0 ? 
                    { x: window.game.customers[0].x, y: window.game.customers[0].y } : null
            };
        }, { testX: clickX, testY: clickY });
        
        console.log('🔧 Handler test result:', handlerTest);
        
        console.log('🏁 Click debug test completed');
    });
});