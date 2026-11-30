"use strict";
// src/models/Room.ts
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Represents a physical or virtual room.
 */
class Room {
    /**
     * Creates an instance of Room.
     * @param name The name of the room.
     * @param building The building the room is in (defaults to "").
     * @param capacity The capacity of the room (defaults to 0).
     * @param virtual Whether the room is virtual (defaults to false).
     * @param comments Additional comments about the room (defaults to "").
     */
    constructor(name, building = "", capacity = 0, virtual = false, comments = "") {
        this.name = name;
        this.building = building;
        this.capacity = capacity;
        this.virtual = virtual;
        this.comments = comments;
    }
}
exports.default = Room;
