export class Renderer {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.tileSize = 20;
    }
    
    render(game) {
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (game.state === 'exploration') {
            this.renderDungeon(game);
        } else if (game.state === 'combat') {
            this.renderCombat(game);
        }
    }
    
    renderDungeon(game) {
        this.renderFirstPerson(game);
        this.renderMinimap(game);
        this.renderCompass(game);
    }
    
    renderFirstPerson(game) {
        const viewWidth = Math.floor(this.canvas.width * 0.7);
        const viewHeight = Math.floor(this.canvas.height * 0.8);
        const viewX = 10;
        const viewY = 10;
        
        this.ctx.fillStyle = '#111';
        this.ctx.fillRect(viewX, viewY, viewWidth, viewHeight);
        
        const visible = game.dungeon.getVisibleTiles(
            game.party.x,
            game.party.y,
            game.party.facing,
            5
        );
        
        const wallHeight = viewHeight * 0.8;
        const wallTop = viewY + (viewHeight - wallHeight) / 2;
        
        this.renderWalls(viewX, viewY, viewWidth, viewHeight, game);
        
        const floorTop = wallTop + wallHeight;
        this.ctx.fillStyle = '#222';
        this.ctx.fillRect(viewX, floorTop, viewWidth, viewY + viewHeight - floorTop);
        
        this.ctx.fillStyle = '#111';
        this.ctx.fillRect(viewX, viewY, viewWidth, wallTop - viewY);
    }
    
    renderWalls(viewX, viewY, viewWidth, viewHeight, game) {
        const party = game.party;
        const dungeon = game.dungeon;
        
        const dirs = {
            'north': { dx: 0, dy: -1, left: [-1, 0], right: [1, 0] },
            'south': { dx: 0, dy: 1, left: [1, 0], right: [-1, 0] },
            'east': { dx: 1, dy: 0, left: [0, -1], right: [0, 1] },
            'west': { dx: -1, dy: 0, left: [0, 1], right: [0, -1] }
        };
        
        const dir = dirs[party.facing];
        
        for (let dist = 5; dist >= 0; dist--) {
            const scale = 1 / (dist + 1);
            const wallWidth = viewWidth * scale;
            const wallHeight = viewHeight * scale;
            const wallX = viewX + (viewWidth - wallWidth) / 2;
            const wallY = viewY + (viewHeight - wallHeight) / 2;
            
            const checkX = party.x + dir.dx * dist;
            const checkY = party.y + dir.dy * dist;
            
            const leftX = checkX + dir.left[0];
            const leftY = checkY + dir.left[1];
            const rightX = checkX + dir.right[0];
            const rightY = checkY + dir.right[1];
            
            const brightness = Math.floor(255 - dist * 40);
            const color = `rgb(0, ${brightness}, 0)`;
            
            if (dungeon.getTile(leftX, leftY) === 'wall') {
                this.ctx.fillStyle = color;
                this.ctx.fillRect(wallX, wallY, wallWidth * 0.2, wallHeight);
            }
            
            if (dungeon.getTile(rightX, rightY) === 'wall') {
                this.ctx.fillStyle = color;
                this.ctx.fillRect(wallX + wallWidth * 0.8, wallY, wallWidth * 0.2, wallHeight);
            }
            
            if (dungeon.getTile(checkX, checkY) === 'wall') {
                this.ctx.fillStyle = color;
                this.ctx.fillRect(wallX + wallWidth * 0.2, wallY, wallWidth * 0.6, wallHeight);
                break;
            }
            
            const tile = dungeon.getTile(checkX, checkY);
            if (tile === 'stairs_down') {
                this.ctx.fillStyle = '#ff0';
                this.ctx.fillRect(
                    wallX + wallWidth * 0.4,
                    wallY + wallHeight * 0.8,
                    wallWidth * 0.2,
                    wallHeight * 0.1
                );
            } else if (tile === 'stairs_up') {
                this.ctx.fillStyle = '#0ff';
                this.ctx.fillRect(
                    wallX + wallWidth * 0.4,
                    wallY + wallHeight * 0.8,
                    wallWidth * 0.2,
                    wallHeight * 0.1
                );
            }
        }
    }
    
    renderMinimap(game) {
        const mapSize = 100;
        const mapX = this.canvas.width - mapSize - 20;
        const mapY = 20;
        const cellSize = 4;
        
        this.ctx.fillStyle = '#001100';
        this.ctx.fillRect(mapX, mapY, mapSize, mapSize);
        
        this.ctx.strokeStyle = '#0f0';
        this.ctx.strokeRect(mapX, mapY, mapSize, mapSize);
        
        const viewRange = Math.floor(mapSize / cellSize / 2);
        const startX = Math.max(0, game.party.x - viewRange);
        const startY = Math.max(0, game.party.y - viewRange);
        const endX = Math.min(game.dungeon.width, startX + viewRange * 2);
        const endY = Math.min(game.dungeon.height, startY + viewRange * 2);
        
        for (let y = startY; y < endY; y++) {
            for (let x = startX; x < endX; x++) {
                const tile = game.dungeon.getTile(x, y);
                const drawX = mapX + (x - startX) * cellSize;
                const drawY = mapY + (y - startY) * cellSize;
                
                if (tile === 'floor') {
                    this.ctx.fillStyle = '#004400';
                    this.ctx.fillRect(drawX, drawY, cellSize, cellSize);
                } else if (tile === 'wall') {
                    this.ctx.fillStyle = '#002200';
                    this.ctx.fillRect(drawX, drawY, cellSize, cellSize);
                } else if (tile === 'stairs_down') {
                    this.ctx.fillStyle = '#ff0';
                    this.ctx.fillRect(drawX, drawY, cellSize, cellSize);
                } else if (tile === 'stairs_up') {
                    this.ctx.fillStyle = '#0ff';
                    this.ctx.fillRect(drawX, drawY, cellSize, cellSize);
                }
            }
        }
        
        const partyDrawX = mapX + (game.party.x - startX) * cellSize;
        const partyDrawY = mapY + (game.party.y - startY) * cellSize;
        this.ctx.fillStyle = '#f00';
        this.ctx.fillRect(partyDrawX - 1, partyDrawY - 1, cellSize + 2, cellSize + 2);
        
        const facingIndicator = {
            'north': [0, -1],
            'south': [0, 1],
            'east': [1, 0],
            'west': [-1, 0]
        };
        const [dx, dy] = facingIndicator[game.party.facing];
        this.ctx.strokeStyle = '#fff';
        this.ctx.beginPath();
        this.ctx.moveTo(partyDrawX + cellSize/2, partyDrawY + cellSize/2);
        this.ctx.lineTo(
            partyDrawX + cellSize/2 + dx * cellSize * 2,
            partyDrawY + cellSize/2 + dy * cellSize * 2
        );
        this.ctx.stroke();
    }
    
    renderCompass(game) {
        const compassX = this.canvas.width - 60;
        const compassY = 140;
        const compassSize = 40;
        
        this.ctx.strokeStyle = '#0f0';
        this.ctx.beginPath();
        this.ctx.arc(compassX, compassY, compassSize, 0, Math.PI * 2);
        this.ctx.stroke();
        
        this.ctx.fillStyle = '#0f0';
        this.ctx.font = '12px monospace';
        this.ctx.textAlign = 'center';
        
        const directions = {
            'north': { text: 'N', x: 0, y: -30 },
            'south': { text: 'S', x: 0, y: 30 },
            'east': { text: 'E', x: 30, y: 0 },
            'west': { text: 'W', x: -30, y: 0 }
        };
        
        Object.entries(directions).forEach(([dir, pos]) => {
            if (dir === game.party.facing) {
                this.ctx.fillStyle = '#ff0';
            } else {
                this.ctx.fillStyle = '#0f0';
            }
            this.ctx.fillText(pos.text, compassX + pos.x, compassY + pos.y + 4);
        });
        
        this.ctx.fillStyle = '#0f0';
        this.ctx.fillText(`B${game.floor}F`, compassX, compassY + 60);
    }
    
    renderCombat(game) {
        this.ctx.fillStyle = '#001100';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#0f0';
        this.ctx.font = '20px monospace';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('戦闘中！', this.canvas.width / 2, 50);
        
        const enemyStartX = 100;
        const enemyStartY = 100;
        const enemySpacing = 120;
        
        game.combat.enemies.forEach((enemy, index) => {
            const x = enemyStartX + (index % 4) * enemySpacing;
            const y = enemyStartY + Math.floor(index / 4) * 100;
            
            if (enemy.hp > 0) {
                this.ctx.fillStyle = '#0f0';
                this.ctx.fillRect(x, y, 80, 60);
                
                this.ctx.fillStyle = '#000';
                this.ctx.font = '12px monospace';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(enemy.name, x + 40, y + 25);
                this.ctx.fillText(`HP: ${enemy.hp}/${enemy.maxHp}`, x + 40, y + 45);
                
                if (enemy.status.includes('sleep')) {
                    this.ctx.fillStyle = '#00f';
                    this.ctx.fillText('睡眠', x + 40, y + 10);
                }
            }
        });
        
        const currentActor = game.combat.turnOrder[game.combat.currentTurn];
        if (currentActor) {
            this.ctx.fillStyle = '#ff0';
            this.ctx.font = '16px monospace';
            this.ctx.textAlign = 'left';
            this.ctx.fillText(
                `現在のターン: ${currentActor.unit.name}`,
                20,
                this.canvas.height - 20
            );
        }
    }
}