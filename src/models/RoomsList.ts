// src/models/RoomsList.ts

import Room from './Room'; // Import the Room entity class

/**
 * Represents a list of rooms.
 * Corresponds to RoomsList in Python.
 */
class RoomsList {
    rooms: Room[];
    numberOfRooms: number; // Corrected property name from rumberOfRooms

    /**
     * Creates an instance of RoomsList.
     * @param rooms An array of Room instances.
     */
    constructor(rooms: Room[]) {
        this.rooms = rooms;
        this.numberOfRooms = rooms.length;
    }

    /**
     * Sorts the rooms list by name.
     */
    sortByName(): void {
        this.rooms.sort((a, b) => a.name.localeCompare(b.name));
    }

    /**
     * Groups rooms by building.
     * @returns A dictionary where keys are building names and values are arrays of Room instances.
     */
    getGroups(): { [building: string]: Room[] } {
        this.sortByName(); // Sort first for consistent grouping
        const groups: { [building: string]: Room[] } = {};
        for (const room of this.rooms) {
            if (!groups[room.building]) {
                groups[room.building] = [];
            }
            groups[room.building].push(room);
        }
        return groups;
    }
}

export default RoomsList;