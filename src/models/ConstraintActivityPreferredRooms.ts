// src/models/ConstraintActivityPreferredRooms.ts

import SpaceConstraints from './SpaceConstraints';

/**
 * Represents the ConstraintActivityPreferredRooms constraint in FET.
 * Specifies a list of preferred rooms for a single activity.
 */
class ConstraintActivityPreferredRooms extends SpaceConstraints {
    activityId: string; // Activity ID
    rooms: string[]; // Array of room names (strings)

    /**
     * Creates an instance of ConstraintActivityPreferredRooms.
     * @param activityId The ID of the activity.
     * @param rooms An array of preferred room names.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        activityId: string,
        rooms: string[],
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        super("ConstraintActivityPreferredRooms", weightPercentage, active, comments);
        this.activityId = activityId; // Add activityId property
        this.rooms = rooms;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Activity_Id", this.activityId)); // Add Activity_Id tag
        xml.push(this.s(ident + 1) + this.wapperXml("Number_of_Preferred_Rooms", this.rooms.length));
        for (const room of this.rooms) {
            xml.push(this.s(ident + 1) + this.wapperXml("Preferred_Room", room));
        }
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintActivityPreferredRooms;