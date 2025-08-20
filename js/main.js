import { Game } from './game.js';
import { Renderer } from './renderer.js';
import { InputHandler } from './input.js';

class WizardryGame {
    constructor() {
        this.canvas = document.getElementById('dungeon-view');
        this.ctx = this.canvas.getContext('2d');
        this.messageLog = document.getElementById('message-log');
        this.partyDisplay = document.getElementById('party-members');
        this.commandPanel = document.getElementById('commands');
        
        this.setupCanvas();
        this.game = new Game();
        this.renderer = new Renderer(this.canvas, this.ctx);
        this.inputHandler = new InputHandler(this.game, this);
        
        this.init();
    }
    
    setupCanvas() {
        const resizeCanvas = () => {
            const container = this.canvas.parentElement;
            this.canvas.width = container.clientWidth - 20;
            this.canvas.height = 280;
        };
        
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
    }
    
    init() {
        this.game.init();
        this.updateDisplay();
        this.addMessage("ダンジョンへようこそ！", "system");
        this.gameLoop();
    }
    
    gameLoop() {
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
    
    render() {
        this.renderer.render(this.game);
    }
    
    updateDisplay() {
        this.updatePartyDisplay();
        this.updateCommands();
    }
    
    updatePartyDisplay() {
        this.partyDisplay.innerHTML = '';
        
        this.game.party.members.forEach(member => {
            const memberDiv = document.createElement('div');
            memberDiv.className = 'party-member';
            
            const hpPercent = (member.hp / member.maxHp) * 100;
            const mpPercent = (member.mp / member.maxMp) * 100;
            
            memberDiv.innerHTML = `
                <div class="member-name">${member.name} (${member.class})</div>
                <div class="member-stats">
                    <div>LV: ${member.level}</div>
                    <div>AC: ${member.ac}</div>
                </div>
                <div class="hp-bar">
                    <div class="hp-fill" style="width: ${hpPercent}%"></div>
                </div>
                <div>HP: ${member.hp}/${member.maxHp}</div>
                <div class="mp-bar">
                    <div class="mp-fill" style="width: ${mpPercent}%"></div>
                </div>
                <div>MP: ${member.mp}/${member.maxMp}</div>
            `;
            
            this.partyDisplay.appendChild(memberDiv);
        });
    }
    
    updateCommands() {
        this.commandPanel.innerHTML = '';
        const commands = this.inputHandler.getAvailableCommands();
        
        commands.forEach(cmd => {
            const btn = document.createElement('button');
            btn.className = 'command-btn';
            btn.textContent = cmd.label;
            btn.onclick = () => cmd.action();
            this.commandPanel.appendChild(btn);
        });
    }
    
    addMessage(text, type = 'normal') {
        const entry = document.createElement('div');
        entry.className = `message-entry ${type}`;
        entry.textContent = text;
        this.messageLog.appendChild(entry);
        this.messageLog.scrollTop = this.messageLog.scrollHeight;
        
        while (this.messageLog.children.length > 100) {
            this.messageLog.removeChild(this.messageLog.firstChild);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.game = new WizardryGame();
});