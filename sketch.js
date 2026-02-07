let orbits;
let logoSize = 40;
let mouseOnPress = {x: 0, y: 0};
let octocatImage;
let heightScale = 1.0; // Scale factor for all orbit heights
let velocityX = 0; // Residual horizontal velocity
let velocityY = 0; // Residual vertical velocity
let friction = 0.90; // Friction factor (0-1, lower = more decay)
let defaultProportion = 1 / 2;
let showImage;
let contributionPreviewProportion = 1.91;
let contributionPreviewHeight = 100;
let contributionPreviewWidth = contributionPreviewHeight * contributionPreviewProportion;
let contributionPreviewSpacing = 20;

function setup() {
  createCanvas(windowWidth, windowHeight);
  octocatImage = loadImage("/assets/octocat.png");
  showImage = loadImage("https://opengraph.githubassets.com/1a2b3c/facebook/react/pull/27000");
  orbits = [
    new Orbit({ width: 550, height: 300, dots: [
        { angle: random(TWO_PI) },
        { angle: random(TWO_PI) }
      ]}),
    new Orbit({ width: 400, dots: [
        { angle: random(TWO_PI) },
        { angle: random(TWO_PI) }
      ]})
  ];
}

function Orbit({width, dots, height}) {
  return {
      width: width,
      initialHeight: height ?? width * defaultProportion,
      height: height ?? width * defaultProportion,
      dots: dots
    };
}

function draw() {
  background(255);
  
  // Apply residual velocity when not dragging
  if (!mouseIsPressed) {
    // Apply height scale based on velocity
    heightScale += velocityY * 0.005;
    heightScale = constrain(heightScale, 0.3, 1.5);
    
    // Apply velocity to all dots
    for (let orbit of orbits) {
      let targetHeight = orbit.initialHeight * heightScale;
      orbit.height = lerp(orbit.height, targetHeight, 0.15);
      
      for (let dot of orbit.dots) {
        dot.angle += velocityX * -0.01;
      }
    }
    
    // Decay velocity (friction)
    velocityX *= friction;
    velocityY *= friction;
    
    // Stop when velocity is negligible
    if (abs(velocityX) < 0.01) velocityX = 0;
    if (abs(velocityY) < 0.01) velocityY = 0;
  }
  
  noFill();
  stroke(150);
  strokeWeight(1);
  
  // Draw all orbits and their dots
  for (let orbit of orbits) {
    // Draw ellipse
    ellipse(width / 2, height / 2, orbit.width, orbit.height);
    
    // Draw and check all dots in this orbit
    for (let dot of orbit.dots) {
      let dotX = width / 2 + (orbit.width / 2) * cos(dot.angle);
      let dotY = height / 2 + (orbit.height / 2) * sin(dot.angle);
      drawDot(dotX, dotY);
      checkHover(dotX, dotY);
    }
  }

  image(octocatImage, width / 2 - logoSize / 2, height / 2 - logoSize / 2, logoSize, logoSize);
}

function drawDot(x, y) {
  push();
  fill('#2dba4e');
  noStroke();
  circle(x, y, 10);
  pop();
}

function checkHover(dotX, dotY) {
  let distToDot = dist(mouseX, mouseY, dotX, dotY);
  if (distToDot < 10) {
    image(showImage, mouseX - contributionPreviewWidth / 2, mouseY - contributionPreviewHeight - contributionPreviewSpacing, contributionPreviewWidth, contributionPreviewHeight);
    cursor('pointer');
  } else if (cursor() === 'pointer') {
    cursor(HAND);
  }
}

function mousePressed() {
  mouseOnPress = {x: mouseX, y: mouseY};
}

function mouseDragged() {
  if (mouseOnPress.x < 0 || mouseOnPress.y < 0 || mouseOnPress.x > width || mouseOnPress.y > height) {
    mouseOnPress = {x: mouseX, y: mouseY};
    return;
  }

  let deltaX = mouseX - mouseOnPress.x;
  let deltaY = mouseY - mouseOnPress.y;

  mouseOnPress = {x: mouseX, y: mouseY}; // update for continuous dragging

  // Store velocity for residual motion
  velocityX = deltaX;
  velocityY = deltaY;

  // Update height scale based on vertical drag
  heightScale += deltaY * 0.005;
  // Constrain scale between 0.3 and 1.5
  heightScale = constrain(heightScale, 0.3, 1.5);

  // Update all orbits using lerp for smooth transitions
  for (let orbit of orbits) {
    let targetHeight = orbit.initialHeight * heightScale;
    // Use lerp to smoothly transition to target height
    orbit.height = lerp(orbit.height, targetHeight, 0.15);
    
    // Horizontal drag affects all dot angles
    for (let dot of orbit.dots) {
      dot.angle += deltaX * -0.01;
    }
  }
  
  return false; // prevent default behavior
}
