export class Character {
    constructor(name, charClass, stats) {
        this.name = name;
        this.class = charClass;
        this.level = 1;
        this.exp = 0;
        
        this.str = stats.str;
        this.int = stats.int;
        this.pie = stats.pie;
        this.vit = stats.vit;
        this.agi = stats.agi;
        this.luc = stats.luc;
        
        this.calculateDerivedStats();
        this.hp = this.maxHp;
        this.mp = this.maxMp;
        
        this.equipment = {
            weapon: null,
            armor: null,
            shield: null,
            accessory: null
        };
        
        this.spells = this.getInitialSpells();
        this.status = [];
    }
    
    calculateDerivedStats() {
        const classHpBonus = {
            'fighter': 10,
            'mage': 4,
            'priest': 6,
            'thief': 6,
            'bishop': 5,
            'samurai': 8,
            'lord': 8,
            'ninja': 6
        };
        
        const classMpBonus = {
            'fighter': 0,
            'mage': 6,
            'priest': 5,
            'thief': 0,
            'bishop': 5,
            'samurai': 2,
            'lord': 2,
            'ninja': 2
        };
        
        this.maxHp = (classHpBonus[this.class] || 6) + 
                     Math.floor(this.vit / 2) + 
                     (this.level - 1) * Math.floor(this.vit / 4);
        
        this.maxMp = (classMpBonus[this.class] || 0) * this.level + 
                     Math.floor(this.int / 3) + 
                     Math.floor(this.pie / 4);
        
        this.ac = 10 - Math.floor(this.agi / 3);
        this.toHit = Math.floor(this.str / 3) + Math.floor(this.agi / 4);
        this.damage = Math.floor(this.str / 4);
        this.magicPower = Math.floor(this.int / 3) + Math.floor(this.pie / 4);
        this.initiative = this.agi + Math.floor(Math.random() * 10);
    }
    
    getInitialSpells() {
        const spells = [];
        
        if (this.class === 'mage' || this.class === 'bishop') {
            spells.push('halito', 'katino');
        }
        
        if (this.class === 'priest' || this.class === 'bishop') {
            spells.push('dios', 'badios');
        }
        
        return spells;
    }
    
    canCastSpell(spellName) {
        return this.spells.includes(spellName) && this.mp >= this.getSpellCost(spellName);
    }
    
    getSpellCost(spellName) {
        const costs = {
            'halito': 2,
            'katino': 2,
            'dios': 2,
            'badios': 2,
            'mahalito': 4,
            'lahalito': 6,
            'madalto': 8,
            'dialko': 3,
            'dialma': 5,
            'diosko': 5
        };
        
        return costs[spellName] || 1;
    }
    
    castSpell(spellName) {
        const cost = this.getSpellCost(spellName);
        if (this.mp >= cost) {
            this.mp -= cost;
            return true;
        }
        return false;
    }
    
    attack() {
        const hitRoll = Math.floor(Math.random() * 20) + 1 + this.toHit;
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
    
    heal(amount) {
        this.hp = Math.min(this.maxHp, this.hp + amount);
    }
    
    gainExp(exp) {
        this.exp += exp;
        
        const expNeeded = this.level * 1000;
        if (this.exp >= expNeeded) {
            this.levelUp();
        }
    }
    
    levelUp() {
        this.level++;
        this.exp = 0;
        
        const oldMaxHp = this.maxHp;
        const oldMaxMp = this.maxMp;
        
        this.calculateDerivedStats();
        
        const hpGain = this.maxHp - oldMaxHp;
        const mpGain = this.maxMp - oldMaxMp;
        
        this.hp = this.maxHp;
        this.mp = this.maxMp;
        
        if (this.level % 2 === 0) {
            this.learnNewSpell();
        }
        
        window.game.addMessage(`${this.name}はレベル${this.level}になった！`, 'important');
    }
    
    learnNewSpell() {
        const mageSpells = ['halito', 'katino', 'mahalito', 'lahalito', 'madalto'];
        const priestSpells = ['dios', 'badios', 'dialko', 'dialma', 'diosko'];
        
        if (this.class === 'mage' || this.class === 'bishop') {
            const unlearned = mageSpells.filter(s => !this.spells.includes(s));
            if (unlearned.length > 0) {
                const newSpell = unlearned[0];
                this.spells.push(newSpell);
                window.game.addMessage(`${this.name}は${newSpell}を覚えた！`, 'important');
            }
        }
        
        if (this.class === 'priest' || this.class === 'bishop') {
            const unlearned = priestSpells.filter(s => !this.spells.includes(s));
            if (unlearned.length > 0) {
                const newSpell = unlearned[0];
                this.spells.push(newSpell);
                window.game.addMessage(`${this.name}は${newSpell}を覚えた！`, 'important');
            }
        }
    }
    
    isDead() {
        return this.hp <= 0;
    }
    
    canAct() {
        return this.hp > 0 && !this.status.includes('paralyzed') && !this.status.includes('sleep');
    }
}