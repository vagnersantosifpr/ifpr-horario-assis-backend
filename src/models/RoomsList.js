"use strict";
// src/models/RoomsList.ts
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Represents a list of rooms.
 * Corresponds to RoomsList in Python.
 */
class RoomsList {
    /**
     * Creates an instance of RoomsList.
     * @param rooms An array of Room instances.
     */
    constructor(rooms) {
        this.rooms = rooms;
        this.numberOfRooms = rooms.length;
    }
    /**
     * Sorts the rooms list by name.
     */
    sortByName() {
        this.rooms.sort((a, b) => a.name.localeCompare(b.name));
    }
    /**
     * Groups rooms by building.
     * @returns A dictionary where keys are building names and values are arrays of Room instances.
     */
    getGroups() {
        this.sortByName(); // Sort first for consistent grouping
        const groups = {};
        for (const room of this.rooms) {
            if (!groups[room.building]) {
                groups[room.building] = [];
            }
            groups[room.building].push(room);
        }
        return groups;
    }
}
exports.default = RoomsList;
