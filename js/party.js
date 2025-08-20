import { Character } from './character.js';

export class Party {
    constructor() {
        this.members = [];
        this.x = 0;
        this.y = 0;
        this.facing = 'north';
        this.gold = 100;
    }
    
    createInitialParty() {
        this.members = [
            new Character('アーサー', 'fighter', {
                str: 16, int: 8, pie: 10, vit: 14, agi: 10, luc: 10
            }),
            new Character('マーリン', 'mage', {
                str: 8, int: 17, pie: 12, vit: 10, agi: 9, luc: 11
            }),
            new Character('ローラ', 'priest', {
                str: 10, int: 12, pie: 16, vit: 11, agi: 10, luc: 12
            }),
            new Character('ジャック', 'thief', {
                str: 11, int: 10, pie: 8, vit: 10, agi: 17, luc: 14
            }),
            new Character('ガラハド', 'fighter', {
                str: 15, int: 9, pie: 9, vit: 15, agi: 11, luc: 9
            }),
            new Character('モルガナ', 'mage', {
                str: 7, int: 16, pie: 13, vit: 9, agi: 10, luc: 12
            })
        ];
    }
    
    addMember(character) {
        if (this.members.length < 6) {
            this.members.push(character);
            return true;
        }
        return false;
    }
    
    removeMember(index) {
        if (index >= 0 && index < this.members.length) {
            this.members.splice(index, 1);
            return true;
        }
        return false;
    }
    
    getAliveMembers() {
        return this.members.filter(m => m.hp > 0);
    }
    
    isWiped() {
        return this.getAliveMembers().length === 0;
    }
    
    gainExperience(exp) {
        const aliveMembers = this.getAliveMembers();
        if (aliveMembers.length === 0) return;
        
        const expPerMember = Math.floor(exp / aliveMembers.length);
        
        aliveMembers.forEach(member => {
            member.gainExp(expPerMember);
        });
    }
    
    restoreAll() {
        this.members.forEach(member => {
            if (member.hp > 0) {
                member.hp = member.maxHp;
                member.mp = member.maxMp;
            }
        });
    }
    
    reviveMember(index) {
        const member = this.members[index];
        if (member && member.hp <= 0) {
            member.hp = 1;
            return true;
        }
        return false;
    }
}