import { Enemy } from './enemy.js';

export class Combat {
    constructor(game) {
        this.game = game;
        this.enemies = [];
        this.turnOrder = [];
        this.currentTurn = 0;
        this.round = 0;
    }
    
    startBattle() {
        this.enemies = this.generateEnemies();
        this.round = 1;
        this.currentTurn = 0;
        this.determineTurnOrder();
    }
    
    generateEnemies() {
        const floor = this.game.floor;
        const numEnemies = Math.min(1 + Math.floor(Math.random() * (1 + floor)), 8);
        const enemies = [];
        
        for (let i = 0; i < numEnemies; i++) {
            enemies.push(Enemy.createForFloor(floor));
        }
        
        return enemies;
    }
    
    determineTurnOrder() {
        this.turnOrder = [];
        
        this.game.party.members.forEach((member, index) => {
            if (member.canAct()) {
                this.turnOrder.push({
                    type: 'party',
                    index: index,
                    unit: member,
                    initiative: member.agi + Math.floor(Math.random() * 20)
                });
            }
        });
        
        this.enemies.forEach((enemy, index) => {
            if (enemy.hp > 0) {
                this.turnOrder.push({
                    type: 'enemy',
                    index: index,
                    unit: enemy,
                    initiative: enemy.agi + Math.floor(Math.random() * 20)
                });
            }
        });
        
        this.turnOrder.sort((a, b) => b.initiative - a.initiative);
    }
    
    getNextActor() {
        if (this.currentTurn >= this.turnOrder.length) {
            this.round++;
            this.currentTurn = 0;
            this.determineTurnOrder();
        }
        
        return this.turnOrder[this.currentTurn];
    }
    
    executePlayerAction(action) {
        const actor = this.turnOrder[this.currentTurn];
        if (actor.type !== 'party') return false;
        
        const member = actor.unit;
        let success = false;
        
        switch (action.type) {
            case 'attack':
                success = this.performAttack(member, action.target);
                break;
            case 'spell':
                success = this.performSpell(member, action.spell, action.target);
                break;
            case 'defend':
                member.defending = true;
                window.game.addMessage(`${member.name}は防御している`, 'combat');
                success = true;
                break;
            case 'item':
                success = this.useItem(member, action.item, action.target);
                break;
            case 'run':
                success = this.tryToRun();
                break;
        }
        
        if (success) {
            this.currentTurn++;
            this.checkBattleEnd();
        }
        
        return success;
    }
    
    performAttack(attacker, targetIndex) {
        const target = this.enemies[targetIndex];
        if (!target || target.hp <= 0) return false;
        
        const attack = attacker.attack();
        if (target.defend(attack.hit)) {
            const killed = target.takeDamage(attack.damage);
            window.game.addMessage(
                `${attacker.name}の攻撃！${target.name}に${attack.damage}のダメージ！`,
                'combat'
            );
            
            if (killed) {
                window.game.addMessage(`${target.name}を倒した！`, 'combat');
            }
        } else {
            window.game.addMessage(`${attacker.name}の攻撃は外れた！`, 'combat');
        }
        
        return true;
    }
    
    performSpell(caster, spellName, targetIndex) {
        if (!caster.canCastSpell(spellName)) {
            window.game.addMessage(`${caster.name}はMPが足りない！`, 'combat');
            return false;
        }
        
        caster.castSpell(spellName);
        
        switch (spellName) {
            case 'halito':
                this.castHalito(caster, targetIndex);
                break;
            case 'mahalito':
                this.castMahalito(caster);
                break;
            case 'dios':
                this.castDios(caster, targetIndex);
                break;
            case 'katino':
                this.castKatino(caster);
                break;
            default:
                window.game.addMessage(`${caster.name}は${spellName}を唱えた！`, 'combat');
        }
        
        return true;
    }
    
    castHalito(caster, targetIndex) {
        const target = this.enemies[targetIndex];
        if (!target || target.hp <= 0) return;
        
        const damage = Math.floor(Math.random() * 8) + 1;
        const killed = target.takeDamage(damage);
        
        window.game.addMessage(
            `${caster.name}のハリト！${target.name}に${damage}のダメージ！`,
            'combat'
        );
        
        if (killed) {
            window.game.addMessage(`${target.name}を倒した！`, 'combat');
        }
    }
    
    castMahalito(caster) {
        window.game.addMessage(`${caster.name}のマハリト！`, 'combat');
        
        this.enemies.forEach(enemy => {
            if (enemy.hp > 0) {
                const damage = Math.floor(Math.random() * 8) + 4;
                const killed = enemy.takeDamage(damage);
                window.game.addMessage(`${enemy.name}に${damage}のダメージ！`, 'combat');
                
                if (killed) {
                    window.game.addMessage(`${enemy.name}を倒した！`, 'combat');
                }
            }
        });
    }
    
    castDios(caster, targetIndex) {
        const target = this.game.party.members[targetIndex];
        if (!target || target.hp <= 0) return;
        
        const healing = Math.floor(Math.random() * 8) + 1;
        target.heal(healing);
        
        window.game.addMessage(
            `${caster.name}のディオス！${target.name}のHPが${healing}回復した！`,
            'combat'
        );
    }
    
    castKatino(caster) {
        window.game.addMessage(`${caster.name}のカティノ！`, 'combat');
        
        let sleptCount = 0;
        this.enemies.forEach(enemy => {
            if (enemy.hp > 0 && Math.random() < 0.6) {
                enemy.status.push('sleep');
                window.game.addMessage(`${enemy.name}は眠った！`, 'combat');
                sleptCount++;
            }
        });
        
        if (sleptCount === 0) {
            window.game.addMessage('しかし効果がなかった！', 'combat');
        }
    }
    
    executeEnemyTurn() {
        const actor = this.turnOrder[this.currentTurn];
        if (actor.type !== 'enemy') return;
        
        const enemy = actor.unit;
        if (enemy.hp <= 0 || enemy.status.includes('sleep')) {
            this.currentTurn++;
            return;
        }
        
        const aliveMembers = this.game.party.getAliveMembers();
        if (aliveMembers.length === 0) {
            this.currentTurn++;
            return;
        }
        
        const target = aliveMembers[Math.floor(Math.random() * aliveMembers.length)];
        const attack = enemy.attack();
        
        if (target.defend(attack.hit)) {
            const killed = target.takeDamage(attack.damage);
            window.game.addMessage(
                `${enemy.name}の攻撃！${target.name}に${attack.damage}のダメージ！`,
                'combat'
            );
            
            if (killed) {
                window.game.addMessage(`${target.name}は倒れた！`, 'important');
            }
        } else {
            window.game.addMessage(`${enemy.name}の攻撃は外れた！`, 'combat');
        }
        
        this.currentTurn++;
        this.checkBattleEnd();
    }
    
    tryToRun() {
        const chance = 0.5 + (this.game.party.members[0].agi / 100);
        if (Math.random() < chance) {
            window.game.addMessage('逃げ出した！', 'combat');
            this.game.endCombat(false);
            return true;
        } else {
            window.game.addMessage('逃げられなかった！', 'combat');
            return true;
        }
    }
    
    useItem(user, item, targetIndex) {
        window.game.addMessage(`${user.name}は${item}を使った！`, 'combat');
        return true;
    }
    
    checkBattleEnd() {
        const enemiesAlive = this.enemies.some(e => e.hp > 0);
        const partyAlive = this.game.party.members.some(m => m.hp > 0);
        
        if (!enemiesAlive && partyAlive) {
            this.game.endCombat(true);
        } else if (!partyAlive) {
            this.game.endCombat(false);
        }
    }
    
    getExpReward() {
        return this.enemies.reduce((total, enemy) => total + enemy.exp, 0);
    }
    
    getGoldReward() {
        return this.enemies.reduce((total, enemy) => total + enemy.gold, 0);
    }
}