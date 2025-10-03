# CRM Customer Lifetime Value Educational Game

A side-scrolling educational game that teaches Customer Lifetime Value (CLV) calculation and CRM strategy optimization.

## 🎮 Game Overview

Interactive side-scroller where players:
- Select customers moving across screen (right-to-left)
- Calculate Simple and Predictive CLV values  
- Apply CRM power-ups/strategies to maximize customer value
- Learn real-world CLV formulas and business optimization

## 🏗️ Architecture

### Core Components
```
├── index.html          # Main game page
├── styles.css          # UI styling and layout
├── js/
│   ├── game.js         # Main game engine and loop
│   ├── customer.js     # Customer class and CLV calculations
│   └── powerups.js     # CRM strategy power-ups
└── tests/              # Playwright test suite
```

### Technology Stack
- **Canvas Rendering**: HTML5 Canvas for game world
- **3D Graphics**: Zdog library for customer character models
- **Testing**: Playwright for automated browser testing
- **Linting**: ESLint for code quality

## 🎯 Key Features

### Side-Scroller Mechanics
- Customers spawn off-screen right (`x = canvas.width + 50`)
- Move left with negative velocity (`speed = -(0.5 + Math.random() * 1)`)
- Exit detection on left side (`x < -100`)
- Parallax background elements for depth

### CLV Calculations
```javascript
// Simple CLV Formula
simpleCLV = monthlyTransactions × orderValue × grossMargin × lifespan

// Predictive CLV Formula  
predictiveCLV = simpleCLV × (retentionRate / (1 + discountRate - retentionRate))
```

### Customer Types
- 💰 **High Value**: Premium customers, high spending
- 🛍️ **Frequent Buyer**: Loyal, frequent small purchases
- 🌸 **Seasonal**: Holiday/event-driven shoppers
- ✨ **New Customer**: Recently acquired, high potential
- 🎯 **Bargain Hunter**: Price-sensitive deal seekers

## 🔧 Development Patterns

### Canvas Click Detection
```javascript
handleCanvasClick(mouseX, mouseY) {
    let clickedCustomer = null;
    for (let customer of this.customers) {
        if (customer.contains(mouseX, mouseY)) {
            clickedCustomer = customer;
            break;
        }
    }
    // Update selection...
}
```

### Zdog Character Creation
```javascript
createZdogCharacter() {
    this.zdogCanvas = document.createElement('canvas');
    this.illo = new Zdog.Illustration({
        element: this.zdogCanvas,
        zoom: 1.5,
        rotate: { x: -0.2, y: 0 }
    });
    // Build 3D character...
}
```

## 🐛 Critical Issues Solved

### 1. UI Click Interference
**Problem**: UI elements intercepting canvas mouse events
**Solution**: Added explicit CSS z-index and pointer-events
```css
#gameCanvas {
    z-index: 5;
    pointer-events: auto;
}
```

### 2. Off-Screen Rendering
**Problem**: Customers spawning off-screen, invisible to players
**Solution**: Spawn at right edge, move left with proper bounds checking
```javascript
// Spawn position
const customer = new Customer(this.canvas, randomType, this.canvas.width + 50);

// Movement
this.x += this.speed; // speed is negative for leftward movement

// Off-screen detection
isOffScreen(canvasWidth) {
    return this.x < -100; // Left side exit
}
```

### 3. Zdog Canvas Integration
**Problem**: 3D characters not rendering to main canvas
**Solution**: Off-screen canvas technique with drawImage
```javascript
render(ctx) {
    const zdogCanvas = this.illo.element;
    ctx.drawImage(
        zdogCanvas,
        this.x - zdogCanvas.width/2,
        this.y - zdogCanvas.height + 20
    );
}
```

## 🧪 Testing Strategy

### Playwright Test Architecture
```
tests/
├── playwright.config.js           # Test configuration
├── game-rendering.spec.js         # Visual rendering tests
├── customer-interaction.spec.js   # Click/selection tests  
├── movement-debug.spec.js         # Position tracking
├── full-integration.spec.js       # End-to-end workflow
└── click-debug.spec.js            # Click detection debugging
```

### Test Patterns
- **Visual Confirmation**: Screenshots for rendering verification
- **Coordinate Logging**: Detailed position tracking for debugging
- **State Validation**: Game state checks after interactions
- **Cross-Browser**: Chromium, Firefox, WebKit compatibility

### Key Test Commands
```bash
npm run test                # Headless test run
npm run test:headed         # Visual test run (browser visible)
npm run lint                # ESLint code quality check
npm run serve               # Local development server
```

## 🎨 UI Layout

### Canvas Structure
```html
<div class="game-world">
    <canvas id="gameCanvas"></canvas>  <!-- Game rendering -->
    <canvas id="uiCanvas"></canvas>    <!-- UI overlays -->
</div>
```

### Critical CSS Rules
```css
.game-world {
    position: relative;
    height: 600px;
    width: 1200px;
    margin: 0 auto;
}

#gameCanvas {
    position: absolute;
    z-index: 5;
    pointer-events: auto;
}

#uiCanvas {
    position: absolute; 
    z-index: 10;
    pointer-events: none;
}
```

## 📊 Business Logic

### Power-Up System
CRM strategies that modify customer attributes:
- **Loyalty Programs**: Increase retention rate
- **Premium Support**: Boost satisfaction and lifespan  
- **Upselling**: Increase average order value
- **Cross-selling**: Boost transaction frequency

### Scoring Mechanism
```javascript
// Score calculation on power-up application
const clvIncrease = newCLV - originalCLV;
this.score += Math.round(clvIncrease);
this.money -= powerUp.cost;
```

## 🚀 Development Workflow

### Setup Commands
```bash
npm install              # Install dependencies
npm run serve           # Start development server
npm run test:headed     # Visual testing during development
npm run lint:fix        # Auto-fix code issues
```

### Debug Workflow
1. **Visual Issues**: Use headed Playwright tests to observe behavior
2. **Click Problems**: Run `click-debug.spec.js` for coordinate analysis
3. **Movement Issues**: Use `movement-debug.spec.js` for position tracking
4. **Integration Testing**: Full workflow validation with `full-integration.spec.js`

## 📝 Lessons Learned

### Canvas Event Handling
- Always check CSS z-index and pointer-events for click issues
- Use explicit positioning to prevent UI element interference
- Test click detection with multiple browsers

### Game Loop Architecture  
- Separate update and render phases
- Use deltaTime for frame-rate independent movement
- Handle off-screen cleanup to prevent memory leaks

### Testing Strategy
- Visual confirmation crucial for canvas-based games
- Coordinate logging essential for debugging click detection
- Cross-browser testing catches subtle rendering differences

### Zdog Integration
- Off-screen canvas technique for complex 3D character rendering
- Character customization through color and scale variation
- Animation through rotation and position updates

## 🔄 Future Enhancements

### Gameplay
- Multiple customer waves/levels
- Advanced power-up combinations
- Real-time CLV optimization challenges
- Leaderboard system

### Technical
- WebGL rendering for performance
- Sound effects and music
- Mobile responsiveness
- Save/load game state

---

**Last Updated**: October 2024  
**Game Status**: ✅ Fully Functional Side-Scroller  
**Test Coverage**: 100% Core Functionality