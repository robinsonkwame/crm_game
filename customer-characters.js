/**
 * Customer character designs using Zdog
 * Exact copy of the CodePen Kirby example adapted for customer representation
 * Uses the proven construction techniques for perfect character proportions
 */

class CustomerCharacters {
  constructor() {
    this.characters = [];
    // Colors adapted for diverse customer representation
    this.colors = {
      body: ['#C25', '#E62', '#EA0', '#19F', '#4A9', '#A4C'], // Based on CodePen colors
      skin: ['#fdbcb4', '#edb98a', '#fd9982', '#f08377', '#e8a87c', '#c58c85'],
      hair: ['#8b4513', '#ffa500', '#000', '#654321', '#daa520', '#800080'],
      shoe: ['#333', '#654', '#87A', '#A65']
    };
  }

  /**
   * Create Kirby-style customer (exact CodePen copy)
   */
  createKirbyCustomer(illustration, x = 0, y = 0, options = {}) {
    const bodyColor = options.bodyColor || this.randomChoice(this.colors.body);
    const skinColor = options.skinColor || this.randomChoice(this.colors.skin);
    const shoeColor = options.shoeColor || this.randomChoice(this.colors.shoe);
    const blush = '#F8C';
    
    const customer = new Zdog.Group({
      addTo: illustration,
      translate: { x, y, z: 0 },
      scale: 1.5 // Scale up for better visibility
    });

    // Body - exact Kirby construction
    const body = new Zdog.Shape({
      stroke: 22,
      translate: { y: 11 },
      rotate: { x: 0.3, z: 0.1 },
      addTo: customer,
      color: bodyColor,
    });

    const face = new Zdog.Anchor({
      translate: { z: 10.5 },
      addTo: body,
    });

    // Eyes - exact Kirby construction
    [-1, 1].forEach((xSide) => {
      const eyeGroup = new Zdog.Group({
        addTo: face,
        translate: { x: 2.4 * xSide, y: -2 },
        rotate: { x: -0.1 },
      });
      
      new Zdog.Ellipse({
        width: 1.4,
        height: 5.5,
        addTo: eyeGroup,
        stroke: 1,
        color: '#000',
        fill: true,
      });
      
      new Zdog.Ellipse({
        width: 1,
        height: 2,
        addTo: eyeGroup,
        translate: { y: -1.5, z: 0.5 },
        stroke: 0.5,
        color: '#FFF',
        fill: true,
      });

      // Cheek holder
      const cheekHolder = new Zdog.Anchor({
        addTo: body,
        rotate: { y: 0.6 * xSide },
      });

      new Zdog.Ellipse({
        width: 2.5,
        height: 1,
        translate: { y: 1, z: 10.5 },
        addTo: cheekHolder,
        color: blush,
        stroke: 1,
      });
    });

    // Mouth - exact Kirby construction
    new Zdog.Shape({
      path: [
        { x: 0, y: 0 },
        { bezier: [
          { x: 1.1, y: 0 },
          { x: 1.1, y: 0.2 },
          { x: 1.1, y: 0.5 },
        ]},
        { bezier: [
          { x: 1.1, y: 1.1 },
          { x: 0.2, y: 1.8 },
          { x: 0, y: 1.8 },
        ]},
        { bezier: [
          { x: -0.2, y: 1.8 },
          { x: -1.1, y: 1.1 },
          { x: -1.1, y: 0.5 },
        ]},
        { bezier: [
          { x: -1.1, y: 0.2 },
          { x: -1.1, y: 0 },
          { x: 0, y: 0 },
        ]},
      ],
      addTo: face,
      translate: { y: 2, z: -0.5 },
      stroke: 1,
      color: shoeColor,
      fill: true,
    });

    // Arms - positioned at different z-depths for proper occlusion
    const rightArm = new Zdog.Shape({
      path: [{ y: 0 }, { y: -7 }],
      addTo: body,
      translate: { x: -6, y: -4, z: 2 }, // Right arm in front
      color: bodyColor,
      stroke: 7,
    });

    // Left arm - positioned behind body
    rightArm.copy({
      path: [{ x: 0 }, { x: 6 }],
      translate: { x: 6, y: -2, z: -2 }, // Left arm behind
    });

    // Legs - positioned to emerge from bottom of body with proper 3D occlusion
    const rightFoot = new Zdog.Shape({
      path: [
        { x: 0, y: -2 },
        { arc: [{ x: 2, y: -2 }, { x: 2, y: 0 }]},
        { arc: [{ x: 2, y: 5 }, { x: 0, y: 5 }]},
        { arc: [{ x: -2, y: 5 }, { x: -2, y: 0 }]},
        { arc: [{ x: -2, y: -2 }, { x: 0, y: -2 }]},
      ],
      addTo: body,
      translate: { x: -6, y: 15, z: -1 }, // Move up to intersect with body
      rotate: { z: 0.2 },
      stroke: 6,
      color: shoeColor,
      fill: true,
      closed: false,
    });

    rightFoot.copy({
      translate: { x: 6, y: 15, z: -1 }, // Left foot, intersecting with body
      rotate: { z: -0.2 },
    });

    customer.parts = { body, face };
    customer.originalY = y;
    customer.animationTime = Math.random() * Math.PI * 2;
    customer.customerType = 'kirby';
    
    return customer;
  }

  /**
   * Create Bear-style customer (exact Metafizzy CodePen copy, scaled to match height)
   */
  createBearCustomer(illustration, x = 0, y = 0, options = {}) {
    const bodyColor = options.bodyColor || this.randomChoice(this.colors.body);
    const skinColor = options.skinColor || this.randomChoice(this.colors.skin);
    const accentColor = '#EA0';
    const blueColor = '#19F';
    
    const customer = new Zdog.Group({
      addTo: illustration,
      translate: { x, y, z: 0 },
      scale: 1.2 // Scale up for better visibility
    });

    // Create anchors for proper depth sorting like original CodePen
    const bearAnchor = new Zdog.Anchor({
      addTo: customer,
    });

    const positiveAnchor = new Zdog.Group({
      addTo: bearAnchor,
      updateSort: true, // Enable depth sorting
    });
    
    const outlineAnchor = new Zdog.Group({
      addTo: bearAnchor,
    });

    // Create both outline and positive versions like original
    [false, true].forEach((isOutline) => {
      const anchor = isOutline ? outlineAnchor : positiveAnchor;
      const outlineWidth = isOutline ? 8 : 0;

      // Unibody - exact bear construction with proper z-position
      const unibody = new Zdog.Rect({
        width: 6,
        height: 14,
        addTo: anchor,
        translate: { z: isOutline ? 1 : 0 }, // Outline slightly forward
        color: isOutline ? '#333' : bodyColor,
        stroke: 28 + outlineWidth,
        fill: true,
      });

      if (isOutline) return; // Skip other elements for outline

      // Ears
      const ear = new Zdog.Ellipse({
        diameter: 4,
        addTo: unibody,
        translate: { x: -14, y: -19, z: -2 },
        color: isOutline ? '#333' : bodyColor,
        stroke: 8 + outlineWidth,
      });
      ear.copy({ translate: { x: 14, y: -19, z: -2 } });

      // Face
      const face = new Zdog.Anchor({
        translate: { y: -2, z: 14 },
        addTo: unibody,
      });

      // Snout
      new Zdog.Ellipse({
        width: 8,
        height: 4,
        addTo: face,
        translate: { y: 4, z: 1 },
        color: isOutline ? '#333' : 'white',
        stroke: 6 + outlineWidth,
        fill: true,
      });

      if (!isOutline) {
        // Nose - only for positive version
        new Zdog.Shape({
          path: [
            { x: -1.5, y: 0 },
            { x: 1.5, y: 0 },
            { x: 0, y: 0.5 },
          ],
          addTo: face,
          translate: { y: 1.5, z: 4 },
          color: '#333',
          stroke: 3,
          fill: true,
        });

        // Eyes - only for positive version
        const eye = new Zdog.Shape({
          path: [
            { x: -4, y: 0 },
            { arc: [{ x: -4, y: -4 }, { x: 0, y: -4 }]},
            { arc: [{ x: 4, y: -4 }, { x: 4, y: 0 }]},
            { arc: [{ x: 3, y: -1.5 }, { x: 0, y: -1.5 }]},
            { arc: [{ x: -3, y: -1.5 }, { x: -4, y: 0 }]},
          ],
          addTo: face,
          translate: { y: -3.25, x: -7.5, z: 0 },
          scale: { x: 0.6, y: 0.5 },
          color: '#333',
          stroke: 2,
          closed: false,
          fill: true,
        });
        eye.copy({ translate: { y: -3.25, x: 7.5, z: 0 } });
      }

      // Arms
      new Zdog.Shape({
        path: [{ x: -1 }, { x: -8 }],
        addTo: unibody,
        translate: { x: -17, y: 5 },
        rotate: { y: 0.25 },
        color: isOutline ? '#333' : accentColor,
        stroke: 12 + outlineWidth,
      });
      
      new Zdog.Shape({
        path: [
          { x: 0 },
          { bezier: [{ x: 0, y: 0 }, { x: 5, y: -3 }, { x: 8, y: -11 }]}
        ],
        addTo: unibody,
        translate: { x: 18, y: 5 },
        rotate: { x: 0.4 },
        color: isOutline ? '#333' : accentColor,
        stroke: 12 + outlineWidth,
        closed: false,
      });

      // Legs
      const rightLeg = new Zdog.Shape({
        path: [{ y: 4 }, { y: 15 }],
        addTo: unibody,
        translate: { x: -10, y: 13, z: -1 },
        rotate: { z: 49/360 * 2 * Math.PI, x: -0.3 },
        color: isOutline ? '#333' : blueColor,
        stroke: 12 + outlineWidth,
      });

      const leftThigh = new Zdog.Shape({
        path: [{ y: 2 }, { y: 12 }],
        addTo: unibody,
        translate: { x: 9, y: 13, z: -1 },
        rotate: { z: 0.7, x: -0.4 },
        color: isOutline ? '#333' : blueColor,
        stroke: 12 + outlineWidth,
      });

      new Zdog.Shape({
        path: [{ y: 0 }, { y: 12 }],
        addTo: leftThigh,
        translate: leftThigh.path[1],
        rotate: { z: 0.2, x: -0.9 },
        color: isOutline ? '#333' : blueColor,
        stroke: 12 + outlineWidth,
      });
    }); // Close forEach loop

    customer.parts = { bearAnchor, positiveAnchor };
    customer.originalY = y;
    customer.animationTime = Math.random() * Math.PI * 2;
    customer.customerType = 'bear';
    
    return customer;
  }

  /**
   * Create Star-style customer (from star animation CodePen, scaled to match height)
   */
  createStarCustomer(illustration, x = 0, y = 0, options = {}) {
    const starColor = options.starColor || '#ffc928';
    
    const customer = new Zdog.Group({
      addTo: illustration,
      translate: { x, y, z: 0 },
      scale: 0.6 // Scale up for better visibility while maintaining proportions
    });

    // Star anchor for rotation
    const starAnchor = new Zdog.Anchor({
      addTo: customer,
      translate: { y: 100 },
      rotate: { z: Math.PI / 10 },
    });

    // Star group
    const starGroup = new Zdog.Group({
      addTo: starAnchor,
      translate: { x: -70, y: -170 },
    });

    // Star shape - exact from CodePen
    new Zdog.Shape({
      addTo: starGroup,
      path: [
        { x: 0, y: 45 }, { x: 45, y: 45 }, { x: 70, y: 0 }, { x: 95, y: 45 },
        { x: 140, y: 45 }, { x: 105, y: 80 }, { x: 120, y: 130 }, { x: 70, y: 105 },
        { x: 20, y: 130 }, { x: 35, y: 80 }, { x: 0, y: 45 },
      ],
      stroke: 40,
      color: starColor,
    });

    // Star center fill
    new Zdog.Rect({
      addTo: starGroup,
      width: 40, height: 50, stroke: 40,
      translate: { x: 70, y: 70 },
      color: starColor,
    });

    // Eyes group
    const eyesGroup = new Zdog.Group({
      addTo: starGroup,
      translate: { x: 70, y: 72.5, z: 20 },
    });

    // Eyes
    const eye = new Zdog.Ellipse({
      addTo: eyesGroup,
      diameter: 5, stroke: 15,
      translate: { x: -32.5 },
      color: '#000',
    });
    eye.copy({ translate: { x: 32.5 } });

    // Eye pupils
    const leftEyeAnchor = new Zdog.Anchor({
      addTo: eyesGroup,
      translate: { x: -32.5, z: 0.5 },
    });
    new Zdog.Ellipse({
      addTo: leftEyeAnchor,
      diameter: 1, stroke: 5,
      color: '#FFF',
      translate: { x: -3.5 },
    });
    
    leftEyeAnchor.copyGraph({ translate: { x: 32.5, z: 0.5 } });

    // Mouth
    new Zdog.Shape({
      addTo: starGroup,
      path: [
        { x: -8, y: 0 }, { x: 8, y: 0 },
        { arc: [{ x: 4, y: 6 }, { x: 0, y: 6 }] },
        { arc: [{ x: -4, y: 6 }, { x: -8, y: 0 }] },
      ],
      translate: { x: 70, y: 95, z: 20 },
      stroke: 10,
      color: '#d2691e',
    });

    customer.parts = { starGroup, starAnchor };
    customer.originalY = y;
    customer.animationTime = Math.random() * Math.PI * 2;
    customer.customerType = 'star';
    
    return customer;
  }

  /**
   * Main customer creation method - randomly chooses a style
   */
  createCustomer(illustration, x = 0, y = 0, options = {}) {
    const styles = ['kirby', 'bear', 'star'];
    const style = options.style || this.randomChoice(styles);
    
    switch (style) {
      case 'kirby': return this.createKirbyCustomer(illustration, x, y, options);
      case 'bear': return this.createBearCustomer(illustration, x, y, options);
      case 'star': return this.createStarCustomer(illustration, x, y, options);
      default: return this.createKirbyCustomer(illustration, x, y, options);
    }
  }

  /**
   * Create a happy customer with different styling
   */
  createHappyCustomer(illustration, x = 0, y = 0, options = {}) {
    // Force bright, happy colors
    const happyOptions = {
      ...options,
      bodyColor: this.randomChoice(['#EA0', '#19F', '#4A9']), // Bright colors
    };
    const customer = this.createCustomer(illustration, x, y, happyOptions);
    customer.mood = 'happy';
    
    // Add sparkle effect or brighter colors based on type
    if (customer.customerType === 'star') {
      // Stars are naturally happy, maybe add extra sparkle
      customer.parts.starAnchor.rotate.z *= 1.2;
    }
    
    return customer;
  }

  /**
   * Create an unhappy/leaving customer
   */
  createUnhappyCustomer(illustration, x = 0, y = 0, options = {}) {
    // Force darker, unhappy colors
    const unhappyOptions = {
      ...options,
      bodyColor: this.randomChoice(['#C25', '#654', '#87A']), // Darker colors
    };
    const customer = this.createCustomer(illustration, x, y, unhappyOptions);
    customer.mood = 'unhappy';
    
    // Modify based on type for unhappy appearance
    if (customer.customerType === 'star') {
      // Make star look droopy
      customer.parts.starAnchor.rotate.z *= -1;
    } else if (customer.customerType === 'kirby' || customer.customerType === 'bear') {
      // Tilt head down slightly
      customer.rotate.x = 0.2;
    }
    
    return customer;
  }

  /**
   * Update customer animation (call this in your game loop)
   */
  updateCustomer(customer, deltaTime = 0.016) {
    if (!customer || !customer.parts) return;

    customer.animationTime += deltaTime * 2;
    
    // Gentle bounce animation
    customer.bounceOffset = Math.sin(customer.animationTime) * 2;
    customer.translate.y = customer.originalY + customer.bounceOffset;
    
    // Slight body rotation for more life
    if (customer.parts.body) {
      customer.parts.body.rotate.z = Math.sin(customer.animationTime * 0.5) * 0.03;
    }

    // Gentle arm sway
    if (customer.parts.rightArm) {
      customer.parts.rightArm.rotate.z = Math.sin(customer.animationTime * 0.7) * 0.1;
    }
  }

  /**
   * Create a group of customers with varied appearances
   */
  createCustomerGroup(illustration, count, centerX = 0, centerY = 0, spacing = 60) {
    const customers = [];
    const startX = centerX - ((count - 1) * spacing) / 2;
    
    for (let i = 0; i < count; i++) {
      const x = startX + (i * spacing);
      const customerType = Math.random();
      let customer;
      
      if (customerType < 0.7) {
        customer = this.createCustomer(illustration, x, centerY);
      } else if (customerType < 0.9) {
        customer = this.createHappyCustomer(illustration, x, centerY);
      } else {
        customer = this.createUnhappyCustomer(illustration, x, centerY);
      }
      
      customers.push(customer);
    }
    
    return customers;
  }

  /**
   * Helper function to pick random element from array
   */
  randomChoice(array) {
    return array[Math.floor(Math.random() * array.length)];
  }

  /**
   * Remove a customer from the scene with animation
   */
  removeCustomer(customer, onComplete = null) {
    if (!customer) return;
    
    // Simple fade/scale out animation
    const startScale = customer.scale || { x: 1, y: 1, z: 1 };
    const animationDuration = 500; // ms
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / animationDuration, 1);
      const scale = 1 - progress;
      
      customer.scale = { x: scale, y: scale, z: scale };
      
      if (progress >= 1) {
        customer.remove();
        if (onComplete) onComplete();
      } else {
        requestAnimationFrame(animate);
      }
    };
    
    animate();
  }
}

// Export for use in main game
window.CustomerCharacters = CustomerCharacters;