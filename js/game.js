import { Dungeon } from './dungeon.js';
import { Party } from './party.js';
import { Combat } from './combat.js';

export class Game {
    constructor() {
        this.dungeon = null;
        this.party = null;
        this.combat = null;
        this.state = 'exploration';
        this.floor = 1;
    }
    
    init() {
        this.dungeon = new Dungeon(20, 20, this.floor);
        this.dungeon.generate();
        
        this.party = new Party();
        this.party.createInitialParty();
        this.party.x = this.dungeon.startX;
        this.party.y = this.dungeon.startY;
        
        this.combat = new Combat(this);
    }
    
    moveParty(dx, dy) {
        if (this.state !== 'exploration') return false;
        
        const newX = this.party.x + dx;
        const newY = this.party.y + dy;
        
        if (this.dungeon.isWalkable(newX, newY)) {
            this.party.x = newX;
            this.party.y = newY;
            
            this.checkEncounter();
            this.checkSpecialTile();
            
            return true;
        }
        
        return false;
    }
    
    checkEncounter() {
        if (Math.random() < 0.1) {
            this.startCombat();
        }
    }
    
    checkSpecialTile() {
        const tile = this.dungeon.getTile(this.party.x, this.party.y);
        
        if (tile === 'stairs_down') {
            if (confirm('下の階へ降りますか？')) {
                this.goDownStairs();
            }
        } else if (tile === 'stairs_up' && this.floor > 1) {
            if (confirm('上の階へ戻りますか？')) {
                this.goUpStairs();
            }
        }
    }
    
    goDownStairs() {
        this.floor++;
        this.dungeon = new Dungeon(20, 20, this.floor);
        this.dungeon.generate();
        this.party.x = this.dungeon.startX;
        this.party.y = this.dungeon.startY;
        
        window.game.addMessage(`地下${this.floor}階に到達した！`, 'important');
    }
    
    goUpStairs() {
        this.floor--;
        this.dungeon = new Dungeon(20, 20, this.floor);
        this.dungeon.generate();
        this.party.x = this.dungeon.startX;
        this.party.y = this.dungeon.startY;
        
        window.game.addMessage(`地下${this.floor}階に戻った`, 'system');
    }
    
    startCombat() {
        this.state = 'combat';
        this.combat.startBattle();
        window.game.addMessage('敵が現れた！', 'combat');
        window.game.updateDisplay();
    }
    
    endCombat(victory) {
        this.state = 'exploration';
        
        if (victory) {
            window.game.addMessage('戦闘に勝利した！', 'combat');
            this.party.gainExperience(this.combat.getExpReward());
        } else {
            window.game.addMessage('パーティは全滅した...', 'important');
        }
        
        window.game.updateDisplay();
    }
    
    turnLeft() {
        if (this.state !== 'exploration') return;
        
        const dirs = ['north', 'east', 'south', 'west'];
        const currentIndex = dirs.indexOf(this.party.facing);
        this.party.facing = dirs[(currentIndex - 1 + 4) % 4];
    }
    
    turnRight() {
        if (this.state !== 'exploration') return;
        
        const dirs = ['north', 'east', 'south', 'west'];
        const currentIndex = dirs.indexOf(this.party.facing);
        this.party.facing = dirs[(currentIndex + 1) % 4];
    }
    
    moveForward() {
        if (this.state !== 'exploration') return;
        
        const moves = {
            'north': [0, -1],
            'south': [0, 1],
            'east': [1, 0],
            'west': [-1, 0]
        };
        
        const [dx, dy] = moves[this.party.facing];
        return this.moveParty(dx, dy);
    }
    
    moveBackward() {
        if (this.state !== 'exploration') return;
        
        const moves = {
            'north': [0, 1],
            'south': [0, -1],
            'east': [-1, 0],
            'west': [1, 0]
        };
        
        const [dx, dy] = moves[this.party.facing];
        return this.moveParty(dx, dy);
    }
}