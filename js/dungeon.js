export class Dungeon {
    constructor(width, height, floor) {
        this.width = width;
        this.height = height;
        this.floor = floor;
        this.map = [];
        this.startX = 1;
        this.startY = 1;
        this.rooms = [];
    }
    
    generate() {
        for (let y = 0; y < this.height; y++) {
            this.map[y] = [];
            for (let x = 0; x < this.width; x++) {
                this.map[y][x] = 'wall';
            }
        }
        
        this.generateRooms();
        this.generateCorridors();
        this.placeStairs();
        
        const startRoom = this.rooms[0];
        this.startX = Math.floor(startRoom.x + startRoom.width / 2);
        this.startY = Math.floor(startRoom.y + startRoom.height / 2);
    }
    
    generateRooms() {
        const numRooms = 5 + Math.floor(Math.random() * 5);
        
        for (let i = 0; i < numRooms; i++) {
            let attempts = 0;
            let placed = false;
            
            while (!placed && attempts < 100) {
                const room = {
                    x: 1 + Math.floor(Math.random() * (this.width - 8)),
                    y: 1 + Math.floor(Math.random() * (this.height - 8)),
                    width: 3 + Math.floor(Math.random() * 5),
                    height: 3 + Math.floor(Math.random() * 5)
                };
                
                if (!this.roomOverlaps(room)) {
                    this.carveRoom(room);
                    this.rooms.push(room);
                    placed = true;
                }
                
                attempts++;
            }
        }
    }
    
    roomOverlaps(room) {
        for (let other of this.rooms) {
            if (room.x < other.x + other.width + 1 &&
                room.x + room.width + 1 > other.x &&
                room.y < other.y + other.height + 1 &&
                room.y + room.height + 1 > other.y) {
                return true;
            }
        }
        return false;
    }
    
    carveRoom(room) {
        for (let y = room.y; y < room.y + room.height; y++) {
            for (let x = room.x; x < room.x + room.width; x++) {
                if (y < this.height && x < this.width) {
                    this.map[y][x] = 'floor';
                }
            }
        }
    }
    
    generateCorridors() {
        for (let i = 0; i < this.rooms.length - 1; i++) {
            const room1 = this.rooms[i];
            const room2 = this.rooms[i + 1];
            
            const x1 = Math.floor(room1.x + room1.width / 2);
            const y1 = Math.floor(room1.y + room1.height / 2);
            const x2 = Math.floor(room2.x + room2.width / 2);
            const y2 = Math.floor(room2.y + room2.height / 2);
            
            if (Math.random() < 0.5) {
                this.carveHorizontalCorridor(x1, x2, y1);
                this.carveVerticalCorridor(y1, y2, x2);
            } else {
                this.carveVerticalCorridor(y1, y2, x1);
                this.carveHorizontalCorridor(x1, x2, y2);
            }
        }
    }
    
    carveHorizontalCorridor(x1, x2, y) {
        const minX = Math.min(x1, x2);
        const maxX = Math.max(x1, x2);
        
        for (let x = minX; x <= maxX; x++) {
            if (x < this.width && y < this.height) {
                this.map[y][x] = 'floor';
            }
        }
    }
    
    carveVerticalCorridor(y1, y2, x) {
        const minY = Math.min(y1, y2);
        const maxY = Math.max(y1, y2);
        
        for (let y = minY; y <= maxY; y++) {
            if (x < this.width && y < this.height) {
                this.map[y][x] = 'floor';
            }
        }
    }
    
    placeStairs() {
        if (this.rooms.length > 1) {
            const lastRoom = this.rooms[this.rooms.length - 1];
            const stairX = Math.floor(lastRoom.x + lastRoom.width / 2);
            const stairY = Math.floor(lastRoom.y + lastRoom.height / 2);
            this.map[stairY][stairX] = 'stairs_down';
            
            if (this.floor > 1) {
                const firstRoom = this.rooms[0];
                const upX = Math.floor(firstRoom.x + firstRoom.width / 2);
                const upY = Math.floor(firstRoom.y + firstRoom.height / 2);
                this.map[upY][upX] = 'stairs_up';
            }
        }
    }
    
    getTile(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
            return 'wall';
        }
        return this.map[y][x];
    }
    
    isWalkable(x, y) {
        const tile = this.getTile(x, y);
        return tile === 'floor' || tile === 'stairs_down' || tile === 'stairs_up';
    }
    
    getVisibleTiles(x, y, facing, range = 5) {
        const visible = [];
        const dirs = {
            'north': { dx: 0, dy: -1, left: [-1, 0], right: [1, 0] },
            'south': { dx: 0, dy: 1, left: [1, 0], right: [-1, 0] },
            'east': { dx: 1, dy: 0, left: [0, -1], right: [0, 1] },
            'west': { dx: -1, dy: 0, left: [0, 1], right: [0, -1] }
        };
        
        const dir = dirs[facing];
        
        for (let dist = 0; dist <= range; dist++) {
            for (let side = -dist; side <= dist; side++) {
                const checkX = x + dir.dx * dist + dir.left[0] * side;
                const checkY = y + dir.dy * dist + dir.left[1] * side;
                
                if (this.hasLineOfSight(x, y, checkX, checkY)) {
                    visible.push({
                        x: checkX,
                        y: checkY,
                        tile: this.getTile(checkX, checkY)
                    });
                }
            }
        }
        
        return visible;
    }
    
    hasLineOfSight(x1, y1, x2, y2) {
        const dx = Math.abs(x2 - x1);
        const dy = Math.abs(y2 - y1);
        const sx = x1 < x2 ? 1 : -1;
        const sy = y1 < y2 ? 1 : -1;
        let err = dx - dy;
        
        let x = x1;
        let y = y1;
        
        while (true) {
            if (x === x2 && y === y2) return true;
            
            if (this.getTile(x, y) === 'wall' && !(x === x1 && y === y1)) {
                return false;
            }
            
            const e2 = 2 * err;
            if (e2 > -dy) {
                err -= dy;
                x += sx;
            }
            if (e2 < dx) {
                err += dx;
                y += sy;
            }
        }
    }
}