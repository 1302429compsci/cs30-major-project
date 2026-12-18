// PLAYER CLASS
// PLAYER CLASS
// PLAYER CLASS
class Player {

  // construct a new player with their coordinates and their role (more will be added other than just wizard, hopefully later)
  constructor(playX, playY, role) {
    this.playX = playX;
    this.playY = playY;
    this.role = role;
    this.rCount = 0;
    if (this.role === "wizard") {
      this.visual = playWizImg;
    }
    else if (this.role === "knight") {
      this.visual = playKnightImg;
    }
    window.setInterval(this.playerDetermineHealth, 50);
  }

  // the movement function
  move(x, y) {
    // if the player isn't trying to move off the grid or into a rock, and if they are allowed to move, then let them move
    if (x >= 0 && x < cols && y >= 0 && y < rows && grid[y][x] !== ROCK_TILE && grid[y][x] !== WET_ROCK_TILE && playerCanMove) {
      // set the previous tile they were on to prevTile
      grid[this.playY][this.playX] = prevTile;
      console.log(prevTile);
      // set the player's position onto their new spot
      this.playX = x;
      this.playY = y;
      // the tile underneath the player is now prevTile, and set the player onto their spot
      prevTile = grid[y][x];
      grid[this.playY][this.playX] = PLAYER_ON_TILE;
      // make them unable to move for a bit after this, set the move cooldown, then engage the wait until the next move
      this.playerMoveToggle();
      this.currentPlayerSpeed();
      window.setTimeout(this.playerMoveToggle, this.playSpeed);
    }

  }

  // spawn the player
  spawn() {
    // prevTile is set to whatever tile the player is now taking over, and then the tile is taken over by the player
    prevTile = grid[this.playY][this.playX];
    grid[this.playY][this.playX] = PLAYER_ON_TILE;
  }

  // toggle whether the player can move or not
  playerMoveToggle() {
    playerCanMove = !playerCanMove;
  }

  playerDetermineHealth() {
    if (prevTile === FIRE_TILE) {
      playerChar.playHp--;
      playerChar.rCount = 0;
    }
    else if (prevTile !== FIRE_TILE) {
      playerChar.recover();
    }
  }

} // End Player Class

class Wizard extends Player {

  constructor(playX, playY, role) {
    super(playX, playY, role);
    this.playSpeed = WIZARD_SPEED;
    this.playMaxHp = 100;
    this.playHp = 100;
    this.playMaxMana = 1000;
    this.playMana = 1000;
    this.rSpeed = 2;
    this.targetType = "none";
  }

  // the spell casting function
  castSpell(spell) {
    // if the player has designated a target for their spells
    if (spellTarget.x !== undefined && spellTarget.y < rows && spellTarget.x < cols && spellTarget.y >= 0 && spellTarget.x >= 0) {
      // check what spell the player chose, with all names becoming lowercase
      switch (spell.toLowerCase()) {
        // spell that removes all traces of water from a tile
        case "dehydrate":
        case "drink":
          if (grid[spellTarget.y][spellTarget.x] === WET_ROCK_TILE) {
            grid[spellTarget.y][spellTarget.x] = ROCK_TILE;
          }
          else if (grid[spellTarget.y][spellTarget.x] === WATER_TILE) {
            grid[spellTarget.y][spellTarget.x] = GRASS_TILE;
          }
          else if (grid[spellTarget.y][spellTarget.x] === PLAYER_ON_TILE && prevTile === WATER_TILE) {
            prevTile = GRASS_TILE;
          }
          break;
        // spell that removes all things from a tile or kills the player if they're present
        case "destroy":
        case "eradicate":
          if (grid[spellTarget.y][spellTarget.x] === PLAYER_ON_TILE) {
            playerAnIdiot = true;
            gameState = GAME_OVER;
          }
          else if (grid[spellTarget.y][spellTarget.x] !== GRASS_TILE) {
            grid[spellTarget.y][spellTarget.x] = GRASS_TILE;
          }
          break;
        // spell that purely exists to kill the player
        case "die":
          if (grid[spellTarget.y][spellTarget.x] === PLAYER_ON_TILE) {
            playerAnIdiot = true;
            gameState = GAME_OVER;
          }
          break;
        // spell that destroys rock tiles
        case "erosion":
          if (grid[spellTarget.y][spellTarget.x] === WET_ROCK_TILE) {
            grid[spellTarget.y][spellTarget.x] = WATER_TILE;
          }
          else if (grid[spellTarget.y][spellTarget.x] === ROCK_TILE) {
            grid[spellTarget.y][spellTarget.x] = GRASS_TILE;
          }
          break;
        // spell that summons fire in a 3x3 area
        case "fireball":
          for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
              if (grid[spellTarget.y+i][spellTarget.x+j] === GRASS_TILE) {
                grid[spellTarget.y+i][spellTarget.x+j] = FIRE_TILE;
              }
              else if (grid[spellTarget.y+i][spellTarget.x+j] === PLAYER_ON_TILE && prevTile === GRASS_TILE) {
                prevTile = FIRE_TILE;
              }
            }
          }
          break;
        // spell that allows you to surround a pre existing water tile in more water tiles
        case "flood":
          if (grid[spellTarget.y][spellTarget.x] === WATER_TILE || grid[spellTarget.y][spellTarget.x] === WET_ROCK_TILE || grid[spellTarget.y][spellTarget.x] === PLAYER_ON_TILE && prevTile === WATER_TILE) {
            for (let i = -1; i <= 1; i++) {
              for (let j = -1; j <= 1; j++) {
                if (grid[spellTarget.y+i][spellTarget.x+j] === ROCK_TILE) {
                  grid[spellTarget.y+i][spellTarget.x+j] = WET_ROCK_TILE;
                }
                else if (grid[spellTarget.y+i][spellTarget.x+j] === PLAYER_ON_TILE) {
                  prevTile = WATER_TILE;
                }
                else if (grid[spellTarget.y+i][spellTarget.x+j] === GRASS_TILE || grid[spellTarget.y+i][spellTarget.x+j] === FIRE_TILE) {
                  grid[spellTarget.y+i][spellTarget.x+j] = WATER_TILE;
                }
              }
            }
          }
          break;
        // spell that allows you to turn a non water tile into a water tile
        case "hydrate":
        case "water":
          if (grid[spellTarget.y][spellTarget.x] === ROCK_TILE) {
            grid[spellTarget.y][spellTarget.x] = WET_ROCK_TILE;
          }
          else if (grid[spellTarget.y][spellTarget.x] === PLAYER_ON_TILE) {
            prevTile = WATER_TILE;
          }
          else if (grid[spellTarget.y][spellTarget.x] === GRASS_TILE || grid[spellTarget.y][spellTarget.x] === FIRE_TILE) {
            grid[spellTarget.y][spellTarget.x] = WATER_TILE;
          }
          break;
        // spell that turns a tile into a rock tile, provided the player isn't present
        case "rock":
        case "boulder":
          if (grid[spellTarget.y][spellTarget.x] === WATER_TILE) {
            grid[spellTarget.y][spellTarget.x] = WET_ROCK_TILE;
          }
          else if (grid[spellTarget.y][spellTarget.x] !== PLAYER_ON_TILE) {
            grid[spellTarget.y][spellTarget.x] = ROCK_TILE;
          } 
          break;
        // spell that doubles the player's speed in water
        case "swim":
          if (grid[spellTarget.y][spellTarget.x] === PLAYER_ON_TILE) {
            playerAquatic = true;
          }
          break;
        // default case, just in case the player enters in gibberish
        default:
          alert("Hey there, what you just typed isn't recognizable language that my javascript case statements can handle. Maybe just cast fireball?");
      }
    }
  }

  // determine the move speed of the player, otherwise known as the duration they must wait until they can move
  currentPlayerSpeed() {
    // if under the effects of the swim spell, halve their wait timer while in water
    if (playerAquatic && prevTile === WATER_TILE) {
      this.playSpeed = WIZARD_SPEED / 2;
    }
    // otherwise water slows them down by double
    else if (prevTile === WATER_TILE) {
      this.playSpeed = WIZARD_SPEED * 2;
    }
    // otherwise just make the player move at normal speed
    else {
      this.playSpeed = WIZARD_SPEED;
    }
  }

  // Bresenham's line algorithm, transcribed into javascript, grabbed from wikipedia
  gridLine() {
    let mX = Math.floor(mouseX/cellSize);
    let mY = Math.floor(mouseY/cellSize);
    if (mY < rows && mX < cols && mY >= 0 && mX >= 0) {
      let x0 = this.playX;
      let y0 = this.playY;
      // let dx = abs(spellTarget.x - x0);
      let dx = abs(mX - x0);
      // let sx = x0 < spellTarget.x ? 1 : -1;
      let sx = x0 < mX ? 1 : -1;
      // let dy = -abs(spellTarget.y - y0);
      let dy = -abs(mY - y0);
      // let sy = y0 < spellTarget.y ? 1 : -1;
      let sy = y0 < mY ? 1 : -1;
      let error = dx + dy;
      let e2;
      
      while (true) {
        
        e2 = 2 * error;
        if (e2 >= dy) {
          // if (x0 === spellTarget.x) {
          if (x0 === mX) {
            break;
          }
          else {
            error = error + dy;
            x0 = x0 + sx;
          }
        }
        if (e2 <= dx) {
          // if (y0 === spellTarget.y) {
          if (y0 === mY) {
            break;
          }
          else {
            error = error + dx;
            y0 = y0 + sy;
          }
        }
        image(targetImg, x0 * cellSize, y0 * cellSize, cellSize, cellSize);
      }
    }
  }

  // manage a bunch of currently useless stat bars
  playerStatBars() {
    // the HP bar, fill a background bar behind it with red, then fill their current HP in green
    fill(255, 0, 0);
    rect(cols * cellSize, 0, cellSize, windowHeight);
    fill(0, 255, 0);
    rect(cols * cellSize, height, cellSize, -height * (this.playHp/this.playMaxHp));

    // the Mana bar, fill the background bar with grey, then the amount of mana the player has in blue
    fill(150, 150, 150);
    rect((cols + 1) * cellSize, 0, cellSize, windowHeight);
    fill(0, 0, 255);
    rect((cols + 1) * cellSize, height, cellSize, -height * (this.playMana/this.playMaxMana));
  }

  surroundCursor() {
    let mX = Math.floor(mouseX/cellSize);
    let mY = Math.floor(mouseY/cellSize);
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        if (mY + i < rows && mX + j < cols && mY + i >= 0 && mX + j >= 0) {
          image(targetImg, (mX + j) * cellSize, (mY + i) * cellSize, cellSize, cellSize);
        }
      }
    }
  }

  targetingMode() {
    if (this.targetType === "line") {
      this.gridLine();
    }
    else if (this.targetType === "AoE") {
      this.surroundCursor();
    }
  }

  recover() {
    this.rCount += this.rSpeed;
    if (this.rCount >= 50/this.rSpeed) {
      if (this.playHp + this.rSpeed <= this.playMaxHp) {
        this.playHp += this.rSpeed;
        this.rCount = 0;
      }
      else {
        this.playHp = this.playMaxHp;
        this.rCount = 0;
      }
    }
  }

}

class Knight extends Player {
  
  constructor(playX, playY, role) {
    super(playX, playY, role);
    this.playSpeed = KNIGHT_SPEED;
    this.playMaxHp = 500;
    this.playHp = 500;
    this.playMaxMana = 0;
    this.playMana = 0;
    this.rSpeed = 3;
  }

  // determine the move speed of the player, otherwise known as the duration they must wait until they can move
  currentPlayerSpeed() {
    // if swim effect is active
    if (playerAquatic && prevTile === WATER_TILE) {
      this.playSpeed = KNIGHT_SPEED / 2;
    }
    // normal water speed
    else if (prevTile === WATER_TILE) {
      this.playSpeed = KNIGHT_SPEED * 2;
    }
    // normal speed
    else {
      this.playSpeed = KNIGHT_SPEED;
    }
  }

  // this is here to prevent other things from breaking
  gridLine() {
    return;
  }

  targetingMode() {
    return;
  }

  // manage a bunch of currently useless stat bars
  playerStatBars() {
    // the HP bar, fill a background bar behind it with red, then fill their current HP in green
    fill(255, 0, 0);
    rect(cols * cellSize, 0, cellSize, windowHeight);
    fill(0, 255, 0);
    rect(cols * cellSize, height, cellSize, -height * (this.playHp/this.playMaxHp));
  }

  recover() {
    this.rCount += this.rSpeed;
    if (this.rCount >= 48/this.rSpeed) {
      if (this.playHp + this.rSpeed <= this.playMaxHp) {
        this.playHp += this.rSpeed;
        this.rCount = 0;
      }
      else {
        this.playHp = this.playMaxHp;
        this.rCount = 0;
      }
    }
  }

}