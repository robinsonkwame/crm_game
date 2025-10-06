/**
 * Direct copies of CodePen characters with minimal wrapper for instantiation
 * Keeping all original proportions, colors, and update logic intact
 */

class CodePenCharacters {
  constructor() {
    // Original CodePen color constants
    this.TAU = Math.PI * 2;
    
    // Professional, subtle color palettes for character customization
    this.colorPalettes = {
      kirby: {
        body: ['#d63384', '#6f42c1', '#6610f2', '#0d6efd', '#198754', '#fd7e14', '#dc3545', '#20c997'],
        shoe: ['#495057', '#6c757d', '#adb5bd', '#343a40', '#212529', '#0d6efd', '#198754', '#fd7e14']
      },
      bear: {
        body: ['#8b7355', '#a0845c', '#b8956b', '#c9a876', '#d4b483', '#6b5b73', '#7d6a88', '#8f799d'],
        arms: ['#6b4423', '#7a4f2a', '#8b5a31', '#9c6538', '#ad703f', '#5a4a3a', '#6b5544', '#7c604e'],
        legs: ['#4a4a4a', '#5a5a5a', '#6a6a6a', '#7a7a7a', '#8a8a8a', '#3a3a3a', '#2a2a2a', '#1a1a1a']
      },
      star: {
        colors: [
          'hsl(45, 70%, 65%)',    // Warm gold
          'hsl(160, 60%, 55%)',   // Sage green
          'hsl(210, 65%, 60%)',   // Soft blue
          'hsl(280, 55%, 65%)',   // Muted purple
          'hsl(15, 70%, 60%)',    // Warm coral
          'hsl(190, 50%, 60%)',   // Soft teal
          'hsl(50, 60%, 70%)',    // Soft yellow
          'hsl(220, 60%, 65%)'    // Periwinkle
        ]
      }
    };
  }

  /**
   * Get random colors from palette for a character type
   */
  getRandomColors(characterType) {
    const palette = this.colorPalettes[characterType];
    if (!palette) return {};
    
    const randomChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];
    
    switch (characterType) {
      case 'kirby':
        return {
          pink: randomChoice(palette.body),
          shoe: randomChoice(palette.shoe)
        };
      case 'bear':
        return {
          bodyColor: randomChoice(palette.body),
          armColor: randomChoice(palette.arms),
          legColor: randomChoice(palette.legs)
        };
      case 'star':
        return {
          starColor: randomChoice(palette.colors)
        };
      default:
        return {};
    }
  }

  /**
   * Kirby character - direct copy from https://codepen.io/desandro/pen/RQeYYp
   * Fixed depth ordering so arms appear behind face
   */
  createKirby(illustration, x = 0, y = 0, options = {}) {
    // Use palette colors or provided colors
    const colors = { ...this.getRandomColors('kirby'), ...options };
    const pink = colors.pink || '#C25';
    const black = '#333';
    const shoe = colors.shoe || '#37F';
    const blush = '#F8C';
    const zoom = options.zoom || 1;

    const isSpinning = false;
    const sceneSize = 200;

    // Create container for this Kirby instance
    const kirbyContainer = new Zdog.Group({
      addTo: illustration,
      translate: { x, y, z: 0 }
    });

    // Create anchor with proper depth sorting (like Bear)
    var kirbyAnchor = new Zdog.Anchor({
      addTo: kirbyContainer,
    });

    var sortedGroup = new Zdog.Group({
      addTo: kirbyAnchor,
      updateSort: true, // This enables proper depth sorting
    });

    // --- EXACT KIRBY CODE FROM CODEPEN ---
    var body = new Zdog.Shape({
      stroke: 22,
      translate: { y: 11 },
      rotate: { x: 0.3, z: 0.1 },
      addTo: sortedGroup,
      color: pink,
    });

    var face = new Zdog.Anchor({
      translate: { z: 10.5 },
      addTo: body,
    });

    [ -1, 1 ].forEach( function( xSide ) {
      var eyeGroup = new Zdog.Group({
        addTo: face,
        translate: { x: 2.4*xSide, y: -2 },
        rotate: { x: -0.1 },
      });
      // eye
      new Zdog.Ellipse({
        width: 1.4,
        height: 5.5,
        addTo: eyeGroup,
        stroke: 1,
        color: black,
        fill: true,
      });
      // eye highlight
      new Zdog.Ellipse({
        width: 1,
        height: 2,
        addTo: eyeGroup,
        translate: { y: -1.5, z: 0.5 },
        stroke: 0.5,
        color: '#FFF',
        fill: true,
      });

      // cheek holder
      var cheekHolder = new Zdog.Anchor({
        addTo: body,
        rotate: { y: 0.6*xSide },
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

    // mouth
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
      color: shoe,
      fill: true,
    });

    var rightArm = new Zdog.Shape({
      path: [
        { y: 0 },
        { y: -7 },
      ],
      addTo: body,
      translate: { x: -6, y: -4, z: -8 }, // Move behind body
      color: pink,
      stroke: 7,
    });

    // left arm
    rightArm.copy({
      path: [
        { x: 0 },
        { x: 6 },
      ],
      translate: { x: 6, y: -2, z: -8 }, // Move behind body
    });

    // right foot
    var rightFoot = new Zdog.Shape({
      path: [
        { x: 0, y: -2 },
        { arc: [
          { x: 2, y: -2 },
          { x: 2, y: 0 },
        ]},
        { arc: [
          { x: 2, y: 5 },
          { x: 0, y: 5 },
        ]},
        { arc: [
          { x: -2, y: 5 },
          { x: -2, y: 0 },
        ]},
        { arc: [
          { x: -2, y: -2 },
          { x: 0, y: -2 },
        ]},
      ],
      addTo: body,
      translate: { x: -1, y: 9, z: -9 },
      rotate: { z: 0.2 },
      stroke: 6,
      color: shoe,
      fill: true,
      closed: false,
    });

    rightFoot.copy({
      translate: { x: 9.5, y: 6, z: -6 },
      rotate: { z: -1.1, y: 0.8 },
    });

    // Store parts for animation
    kirbyContainer.parts = { body, face, kirbyAnchor, sortedGroup };
    kirbyContainer.originalY = y;
    kirbyContainer.animationTime = Math.random() * Math.PI * 2;
    kirbyContainer.characterType = 'kirby';
    kirbyContainer.zoom = zoom;

    return kirbyContainer;
  }

  /**
   * Bear character - simplified version that works without complex compositing
   */
  createBear(illustration, x = 0, y = 0, options = {}) {
    // Use palette colors or provided colors
    const colors = { ...this.getRandomColors('bear'), ...options };
    const bodyColor = colors.bodyColor || '#C25';
    const armColor = colors.armColor || '#EA0';
    const legColor = colors.legColor || '#19F';
    const black = '#333';
    const zoom = options.zoom || 1;

    // Create container for this bear instance
    const bearContainer = new Zdog.Group({
      addTo: illustration,
      translate: { x, y, z: 0 }
    });

    // Create anchor with proper depth sorting
    var bearAnchor = new Zdog.Anchor({
      addTo: bearContainer,
    });

    var positiveAnchor = new Zdog.Group({
      addTo: bearAnchor,
      updateSort: true, // This enables proper depth sorting
    });

    // Main body
    var unibody = new Zdog.Rect({
      width: 6,
      height: 14,
      addTo: positiveAnchor,
      color: bodyColor,
      stroke: 28,
      fill: true,
    });

    // Ears
    var ear = new Zdog.Ellipse({
      diameter: 4,
      addTo: unibody,
      translate: { x: -14, y: -19, z: -2 },
      color: bodyColor,
      stroke: 8,
    });
    ear.copy({
      translate: { x: 14, y: -19, z: -2 },
    });

    // Face
    var face = new Zdog.Anchor({
      translate: { y: -2, z: 14 },
      addTo: unibody,
    });

    // Snout
    new Zdog.Ellipse({
      width: 8,
      height: 4,
      addTo: face,
      translate: { y: 4, z: 1 },
      color: 'white',
      stroke: 6,
      fill: true,
    });

    // Nose
    new Zdog.Shape({
      path: [
        { x: -1.5, y: 0 },
        { x: 1.5, y: 0 },
        { x: 0, y: 0.5 },
      ],
      addTo: face,
      translate: { y: 1.5, z: 4 },
      color: black,
      stroke: 3,
      fill: true,
    });

    // Eyes
    var eye = new Zdog.Shape({
      path: [
        { x: -4, y: 0 },
        { arc: [ { x: -4, y: -4 }, { x: 0, y: -4 } ]},
        { arc: [ { x: 4, y: -4 }, { x: 4, y: 0 } ]},
        { arc: [ { x: 3, y: -1.5 }, { x: 0, y: -1.5 } ]},
        { arc: [ { x: -3, y: -1.5 }, { x: -4, y: 0 } ]},
      ],
      addTo: face,
      translate: { y: -3.25, x: -7.5, z: 0 },
      scale: { x: 0.6, y: 0.5 },
      color: black,
      stroke: 2,
      closed: false,
      fill: true,
    });
    eye.copy({
      translate: { y: -3.25, x: 7.5, z: 0 },
    });

    // Arms
    new Zdog.Shape({
      path: [ { x: -1 }, { x: -8 } ],
      addTo: unibody,
      translate: { x: -17, y: 5 },
      rotate: { y: 0.25 },
      color: armColor,
      stroke: 12,
    });
    
    new Zdog.Shape({
      path: [
        { x: 0 },
        { bezier: [ { x: 0, y: 0 }, { x: 5, y: -3 }, { x: 8, y: -11 } ] }
      ],
      addTo: unibody,
      translate: { x: 18, y: 5 },
      rotate: { x: 0.4 },
      color: armColor,
      stroke: 12,
      closed: false,
    });

    // Legs
    var rightLeg = new Zdog.Shape({
      path: [ { y: 4 }, { y: 15 } ],
      addTo: unibody,
      translate: { x: -10, y: 13, z: -1 },
      rotate: { z: 49/360 * 2*Math.PI, x: -0.3 },
      color: legColor,
      stroke: 12,
    });

    var leftThigh = new Zdog.Shape({
      path: [ { y: 2 }, { y: 12 } ],
      addTo: unibody,
      translate: { x: 9, y: 13, z: -1 },
      rotate: { z: 0.7, x: -0.4 },
      color: legColor,
      stroke: 12,
    });
    
    new Zdog.Shape({
      path: [ { y: 0 }, { y: 12 } ],
      addTo: leftThigh,
      translate: leftThigh.path[1],
      rotate: { z: 0.2, x: -0.9 },
      color: legColor,
      stroke: 12,
    });

    // Store parts for animation
    bearContainer.parts = { bearAnchor, positiveAnchor };
    bearContainer.originalY = y;
    bearContainer.animationTime = Math.random() * Math.PI * 2;
    bearContainer.characterType = 'bear';
    bearContainer.zoom = zoom;

    return bearContainer;
  }

  /**
   * Star character - direct copy from https://codepen.io/borntofrappe/pen/wLxxvv
   */
  createStar(illustration, x = 0, y = 0, options = {}) {
    // Use palette colors or provided colors
    const colors = { ...this.getRandomColors('star'), ...options };
    const starColor = colors.starColor || 'hsl(45, 100%, 58%)';
    const zoom = options.zoom || 1;
    
    // Create container for this star instance
    const starContainer = new Zdog.Group({
      addTo: illustration,
      translate: { x, y, z: 0 },
      scale: 0.3 // Scale down to match other characters
    });

    // Create anchor with proper depth sorting (like Bear)
    var starMainAnchor = new Zdog.Anchor({
      addTo: starContainer,
    });

    var sortedGroup = new Zdog.Group({
      addTo: starMainAnchor,
      updateSort: true, // This enables proper depth sorting
    });

    // --- EXACT STAR CODE FROM CODEPEN ---
    // include an anchor point for the star
    const starAnchor = new Zdog.Anchor({
      addTo: sortedGroup,
      translate: { y: 100 },
      rotate: { z: Math.PI / 10 },
    });

    // draw a star in a group element positioned atop the anchor point
    const starGroup = new Zdog.Group({
      addTo: starAnchor,
      translate: { x: -70, y: -170 }, // -70 to center the 140 wide shape
    });

    // draw the path describing the star
    new Zdog.Shape({
      addTo: starGroup,
      path: [
        { x: 0, y: 45 },
        { x: 45, y: 45 },
        { x: 70, y: 0 },
        { x: 95, y: 45 },
        { x: 140, y: 45 },
        { x: 105, y: 80 },
        { x: 120, y: 130 },
        { x: 70, y: 105 },
        { x: 20, y: 130 },
        { x: 35, y: 80 },
        { x: 0, y: 45 },
      ],
      stroke: 40,
      color: starColor,
    });

    // within the path include a rectangle to remove the gap between the center of the star and its stroke
    new Zdog.Rect({
      addTo: starGroup,
      width: 40,
      height: 50,
      stroke: 40,
      translate: { x: 70, y: 70 },
      color: starColor,
    });

    // include a group for the eyes, positioned halfway through the height of the star
    const eyesGroup = new Zdog.Group({
      addTo: starGroup,
      translate: { x: 70, y: 72.5, z: 20 },
    });

    // add black circles describing the contour of the eyes, and either end of the star
    const eye = new Zdog.Ellipse({
      addTo: eyesGroup,
      diameter: 5,
      stroke: 15,
      translate: { x: -32.5 },
      color: 'hsl(0, 0%, 0%)',
    });
    eye.copy({
      translate: { x: 32.5 },
    });

    // add an anchor point for the white part of the eyes
    const leftEyeAnchor = new Zdog.Anchor({
      addTo: eyesGroup,
      translate: { x: -32.5, z: 0.5 },
    });
    const leftEye = new Zdog.Ellipse({
      addTo: leftEyeAnchor,
      diameter: 1,
      stroke: 5,
      color: 'hsl(0, 100%, 100%)',
      translate: { x: -3.5 },
    });

    // copy the left anchor for the right side
    const rightEyeAnchor = leftEyeAnchor.copyGraph({
      translate: { x: 32.5, z: 0.5 },
    });

    // include an anchor point for the mouth
    const mouthAnchor = new Zdog.Anchor({
      addTo: starGroup,
      translate: { x: 70, y: 110, z: 20 }, // Moved down from 95 to 110
      scale: 0.8,
    });
    // draw a mouth with a line and arc commands
    const mouth = new Zdog.Shape({
      addTo: mouthAnchor,
      path: [
        { x: -8, y: 0 },
        { x: 8, y: 0 },
        {
          arc: [
            { x: 4, y: 6 },
            { x: 0, y: 6 },
          ],
        },
        {
          arc: [
            { x: -4, y: 6 },
            { x: -8, y: 0 },
          ],
        },
      ],
      stroke: 10,
      color: 'hsl(358, 100%, 65%)',
    });

    // Store parts for animation
    starContainer.parts = { starAnchor, starGroup, mouthAnchor, leftEyeAnchor, rightEyeAnchor, starMainAnchor, sortedGroup };
    starContainer.originalY = y;
    starContainer.animationTime = Math.random() * Math.PI * 2;
    starContainer.characterType = 'star';
    starContainer.zoom = zoom;

    return starContainer;
  }

  /**
   * Update animation for any character - handles all types
   */
  updateCharacter(character, deltaTime = 0.016) {
    if (!character || !character.parts) return;

    character.animationTime += deltaTime * 2;
    
    // Basic bounce for all characters
    const bounce = Math.sin(character.animationTime) * 2;
    character.translate.y = character.originalY + bounce;

    // Character-specific animations based on original CodePens
    if (character.characterType === 'star') {
      // Star wobble animation from original CodePen
      if (character.parts.starAnchor) {
        character.parts.starAnchor.rotate.z = Math.sin(character.animationTime * 0.5) * 0.1;
      }
      if (character.parts.mouthAnchor) {
        character.parts.mouthAnchor.scale = 0.8 + Math.sin(character.animationTime * 0.8) * 0.2;
      }
    }
  }

  /**
   * Create a random character
   */
  createRandomCharacter(illustration, x = 0, y = 0, options = {}) {
    const types = ['kirby', 'bear', 'star'];
    const type = options.type || types[Math.floor(Math.random() * types.length)];
    
    switch (type) {
      case 'kirby': return this.createKirby(illustration, x, y, options);
      case 'bear': return this.createBear(illustration, x, y, options);
      case 'star': return this.createStar(illustration, x, y, options);
      default: return this.createKirby(illustration, x, y, options);
    }
  }
}

// Export for use
window.CodePenCharacters = CodePenCharacters;