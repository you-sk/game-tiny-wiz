export class Modal {
    constructor() {
        this.overlay = document.getElementById('modal-overlay');
        this.title = this.overlay.querySelector('.modal-title');
        this.optionsList = this.overlay.querySelector('.modal-options');
        this.cancelBtn = this.overlay.querySelector('.modal-cancel');
        
        this.callback = null;
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        this.cancelBtn.addEventListener('click', () => {
            this.close();
            if (this.callback) {
                this.callback(null);
            }
        });
        
        this.overlay.addEventListener('click', (e) => {
            if (e.target === this.overlay) {
                this.close();
                if (this.callback) {
                    this.callback(null);
                }
            }
        });
        
        document.addEventListener('keydown', (e) => {
            if (this.overlay.classList.contains('active')) {
                if (e.key === 'Escape') {
                    this.close();
                    if (this.callback) {
                        this.callback(null);
                    }
                } else if (e.key >= '1' && e.key <= '9') {
                    const index = parseInt(e.key) - 1;
                    const options = this.optionsList.querySelectorAll('.modal-option:not(.disabled)');
                    if (index < options.length) {
                        options[index].click();
                    }
                }
            }
        });
    }
    
    show(title, options, callback) {
        this.title.textContent = title;
        this.optionsList.innerHTML = '';
        this.callback = callback;
        
        options.forEach((option, index) => {
            const li = document.createElement('li');
            li.className = 'modal-option';
            
            if (option.disabled) {
                li.classList.add('disabled');
            }
            
            li.textContent = `${index + 1}. ${option.label}`;
            
            if (!option.disabled) {
                li.addEventListener('click', () => {
                    this.close();
                    if (this.callback) {
                        this.callback(option.value);
                    }
                });
            }
            
            this.optionsList.appendChild(li);
        });
        
        this.overlay.classList.add('active');
    }
    
    close() {
        this.overlay.classList.remove('active');
        this.callback = null;
    }
    
    showTargetSelection(title, targets, callback) {
        const options = targets.map((target, index) => ({
            label: target.label || target.name,
            value: index,
            disabled: target.disabled || false
        }));
        
        this.show(title, options, callback);
    }
    
    showSpellSelection(member, callback) {
        const options = member.spells.map(spell => ({
            label: `${spell} (MP: ${member.getSpellCost(spell)})`,
            value: spell,
            disabled: !member.canCastSpell(spell)
        }));
        
        this.show(`${member.name}の呪文`, options, callback);
    }
    
    showActionMenu(member, callback) {
        const options = [
            { label: '攻撃', value: 'attack' },
            { label: '呪文', value: 'spell', disabled: member.spells.length === 0 },
            { label: '防御', value: 'defend' },
            { label: 'アイテム', value: 'item', disabled: true },
            { label: '逃走', value: 'run' }
        ];
        
        this.show(`${member.name}の行動`, options, callback);
    }
}