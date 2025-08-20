export class Enemy {
    constructor(name, stats) {
        this.name = name;
        this.hp = stats.hp;
        this.maxHp = stats.hp;
        this.ac = stats.ac;
        this.damage = stats.damage;
        this.agi = stats.agi;
        this.exp = stats.exp;
        this.gold = stats.gold;
        this.status = [];
    }
    
    static createForFloor(floor) {
        const enemyTypes = [
            {
                name: 'スライム',
                minFloor: 1,
                stats: { hp: 3, ac: 10, damage: 2, agi: 5, exp: 5, gold: 2 }
            },
            {
                name: 'コボルド',
                minFloor: 1,
                stats: { hp: 5, ac: 9, damage: 3, agi: 7, exp: 8, gold: 5 }
            },
            {
                name: 'オーク',
                minFloor: 2,
                stats: { hp: 8, ac: 8, damage: 4, agi: 6, exp: 15, gold: 10 }
            },
            {
                name: 'ゾンビ',
                minFloor: 2,
                stats: { hp: 10, ac: 11, damage: 3, agi: 3, exp: 12, gold: 0 }
            },
            {
                name: 'スケルトン',
                minFloor: 3,
                stats: { hp: 7, ac: 7, damage: 5, agi: 8, exp: 18, gold: 8 }
            },
            {
                name: 'ガーゴイル',
                minFloor: 4,
                stats: { hp: 15, ac: 6, damage: 6, agi: 10, exp: 30, gold: 20 }
            },
            {
                name: 'オーガ',
                minFloor: 5,
                stats: { hp: 20, ac: 7, damage: 8, agi: 5, exp: 50, gold: 35 }
            },
            {
                name: 'ドラゴン',
                minFloor: 8,
                stats: { hp: 50, ac: 4, damage: 12, agi: 8, exp: 200, gold: 500 }
            }
        ];
        
        const availableEnemies = enemyTypes.filter(e => e.minFloor <= floor);
        const enemy = availableEnemies[Math.floor(Math.random() * availableEnemies.length)];
        
        const scaledStats = {
            hp: enemy.stats.hp + Math.floor(floor / 2),
            ac: Math.max(1, enemy.stats.ac - Math.floor(floor / 4)),
            damage: enemy.stats.damage + Math.floor(floor / 3),
            agi: enemy.stats.agi,
            exp: enemy.stats.exp + floor * 2,
            gold: enemy.stats.gold + Math.floor(Math.random() * floor * 5)
        };
        
        return new Enemy(enemy.name, scaledStats);
    }
    
    attack() {
        const hitRoll = Math.floor(Math.random() * 20) + 1 + Math.floor(this.agi / 3);
        const damage = Math.floor(Math.random() * 6) + 1 + this.damage;
        
        return {
            hit: hitRoll,
            damage: damage
        };
    }
    
    defend(hitRoll) {
        return hitRoll >= this.ac;
    }
    
    takeDamage(damage) {
        this.hp = Math.max(0, this.hp - damage);
        return this.hp <= 0;
    }
}