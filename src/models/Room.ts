// src/models/Room.ts

/**
 * Represents a physical or virtual room.
 */
class Room {
    name: string;
    building: string;
    capacity: number;
    virtual: boolean;
    comments: string;

    /**
     * Creates an instance of Room.
     * @param name The name of the room.
     * @param building The building the room is in (defaults to "").
     * @param capacity The capacity of the room (defaults to 0).
     * @param virtual Whether the room is virtual (defaults to false).
     * @param comments Additional comments about the room (defaults to "").
     */
    constructor(
        name: string,
        building: string = "",
        capacity: number = 0,
        virtual: boolean = false,
        comments: string = ""
    ) {
        this.name = name;
        this.building = building;
        this.capacity = capacity;
        this.virtual = virtual;
        this.comments = comments;
    }
}

export default Room;
