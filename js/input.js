import { Modal } from './modal.js';

export class InputHandler {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
        this.modal = new Modal();
        this.setupKeyboardControls();
    }
    
    setupKeyboardControls() {
        document.addEventListener('keydown', (e) => {
            if (this.game.state === 'exploration') {
                this.handleExplorationInput(e);
            } else if (this.game.state === 'combat') {
                this.handleCombatInput(e);
            }
        });
    }
    
    handleExplorationInput(e) {
        let moved = false;
        
        switch(e.key) {
            case 'ArrowUp':
            case 'w':
                moved = this.game.moveForward();
                break;
            case 'ArrowDown':
            case 's':
                moved = this.game.moveBackward();
                break;
            case 'ArrowLeft':
            case 'a':
                this.game.turnLeft();
                break;
            case 'ArrowRight':
            case 'd':
                this.game.turnRight();
                break;
            case 'r':
                this.restParty();
                break;
            case 'c':
                this.openCharacterMenu();
                break;
        }
        
        if (moved) {
            this.ui.updateDisplay();
        }
    }
    
    handleCombatInput(e) {
        const currentActor = this.game.combat.getNextActor();
        if (!currentActor || currentActor.type !== 'party') return;
        
        switch(e.key) {
            case '1':
                this.selectCombatAction('attack');
                break;
            case '2':
                this.selectCombatAction('spell');
                break;
            case '3':
                this.selectCombatAction('defend');
                break;
            case '4':
                this.selectCombatAction('item');
                break;
            case '5':
                this.selectCombatAction('run');
                break;
        }
    }
    
    getAvailableCommands() {
        const commands = [];
        
        if (this.game.state === 'exploration') {
            commands.push(
                { label: '前進 (↑/W)', action: () => this.game.moveForward() },
                { label: '後退 (↓/S)', action: () => this.game.moveBackward() },
                { label: '左旋回 (←/A)', action: () => this.game.turnLeft() },
                { label: '右旋回 (→/D)', action: () => this.game.turnRight() },
                { label: '休息 (R)', action: () => this.restParty() },
                { label: 'ステータス (C)', action: () => this.openCharacterMenu() }
            );
        } else if (this.game.state === 'combat') {
            const currentActor = this.game.combat.getNextActor();
            
            if (currentActor && currentActor.type === 'party') {
                commands.push(
                    { label: '攻撃 (1)', action: () => this.selectCombatAction('attack') },
                    { label: '呪文 (2)', action: () => this.selectCombatAction('spell') },
                    { label: '防御 (3)', action: () => this.selectCombatAction('defend') },
                    { label: 'アイテム (4)', action: () => this.selectCombatAction('item') },
                    { label: '逃走 (5)', action: () => this.selectCombatAction('run') }
                );
            } else if (currentActor && currentActor.type === 'enemy') {
                commands.push(
                    { label: '敵のターン...', action: () => this.executeEnemyTurn() }
                );
            }
        }
        
        return commands;
    }
    
    selectCombatAction(actionType) {
        const currentActor = this.game.combat.getNextActor();
        if (!currentActor || currentActor.type !== 'party') return;
        
        const member = currentActor.unit;
        
        switch(actionType) {
            case 'attack':
                this.selectTarget('attack', member);
                break;
            case 'spell':
                this.selectSpell(member);
                break;
            case 'defend':
                this.game.combat.executePlayerAction({ type: 'defend' });
                this.ui.updateDisplay();
                this.checkNextTurn();
                break;
            case 'item':
                this.ui.addMessage('アイテムはまだ実装されていません', 'system');
                break;
            case 'run':
                this.game.combat.executePlayerAction({ type: 'run' });
                this.ui.updateDisplay();
                break;
        }
    }
    
    selectTarget(actionType, actor, spell = null) {
        const enemies = this.game.combat.enemies;
        const validTargets = enemies.filter((e, i) => ({
            name: e.name,
            hp: e.hp,
            index: i,
            disabled: e.hp <= 0
        }));
        
        const targets = enemies.map((e, i) => ({
            name: `${e.name} (HP: ${e.hp}/${e.maxHp})`,
            disabled: e.hp <= 0
        }));
        
        this.modal.showTargetSelection('ターゲットを選択', targets, (targetIndex) => {
            if (targetIndex !== null) {
                const action = {
                    type: actionType,
                    target: targetIndex
                };
                
                if (spell) action.spell = spell;
                
                this.game.combat.executePlayerAction(action);
                this.ui.updateDisplay();
                this.checkNextTurn();
            }
        });
    }
    
    selectSpell(member) {
        if (member.spells.length === 0) {
            this.ui.addMessage(`${member.name}は呪文を知らない！`, 'combat');
            return;
        }
        
        this.modal.showSpellSelection(member, (spell) => {
            if (spell !== null) {
                if (spell === 'halito') {
                    this.selectTarget('spell', member, spell);
                } else if (spell === 'dios') {
                    this.selectPartyMember('spell', member, spell);
                } else {
                    this.game.combat.executePlayerAction({ 
                        type: 'spell', 
                        spell: spell,
                        target: null
                    });
                    this.ui.updateDisplay();
                    this.checkNextTurn();
                }
            }
        });
    }
    
    selectPartyMember(actionType, actor, spell) {
        const members = this.game.party.members;
        const targets = members.map((m) => ({
            name: `${m.name} (HP: ${m.hp}/${m.maxHp})`,
            disabled: m.hp <= 0
        }));
        
        this.modal.showTargetSelection('対象を選択', targets, (targetIndex) => {
            if (targetIndex !== null) {
                this.game.combat.executePlayerAction({
                    type: actionType,
                    spell: spell,
                    target: targetIndex
                });
                this.ui.updateDisplay();
                this.checkNextTurn();
            }
        });
    }
    
    executeEnemyTurn() {
        this.game.combat.executeEnemyTurn();
        this.ui.updateDisplay();
        this.checkNextTurn();
    }
    
    checkNextTurn() {
        if (this.game.state === 'combat') {
            const nextActor = this.game.combat.getNextActor();
            if (nextActor && nextActor.type === 'enemy') {
                setTimeout(() => this.executeEnemyTurn(), 1000);
            }
        }
    }
    
    restParty() {
        if (this.game.state !== 'exploration') return;
        
        if (confirm('パーティを休息させますか？')) {
            this.game.party.members.forEach(member => {
                if (member.hp > 0) {
                    member.hp = Math.min(member.maxHp, member.hp + Math.floor(member.maxHp * 0.1));
                    member.mp = Math.min(member.maxMp, member.mp + Math.floor(member.maxMp * 0.2));
                }
            });
            
            this.ui.addMessage('パーティは少し回復した', 'system');
            this.ui.updateDisplay();
            
            if (Math.random() < 0.3) {
                this.game.startCombat();
            }
        }
    }
    
    openCharacterMenu() {
        if (this.game.state !== 'exploration') return;
        
        let status = 'パーティステータス\\n\\n';
        
        this.game.party.members.forEach(member => {
            status += `${member.name} (${member.class})\\n`;
            status += `  LV: ${member.level}  EXP: ${member.exp}\\n`;
            status += `  HP: ${member.hp}/${member.maxHp}  MP: ${member.mp}/${member.maxMp}\\n`;
            status += `  STR: ${member.str}  INT: ${member.int}  PIE: ${member.pie}\\n`;
            status += `  VIT: ${member.vit}  AGI: ${member.agi}  LUC: ${member.luc}\\n`;
            status += `  AC: ${member.ac}\\n\\n`;
        });
        
        status += `所持金: ${this.game.party.gold} GP`;
        
        alert(status);
    }
}