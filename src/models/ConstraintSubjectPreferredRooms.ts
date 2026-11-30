// src/models/ConstraintSubjectPreferredRooms.ts

import SpaceConstraints from './SpaceConstraints';

/**
 * Represents the ConstraintSubjectPreferredRooms constraint in FET.
 * Specifies a list of preferred rooms for a subject.
 */
class ConstraintSubjectPreferredRooms extends SpaceConstraints {
    subject: string;
    rooms: string[]; // Array of room names (strings)

    /**
     * Creates an instance of ConstraintSubjectPreferredRooms.
     * @param subject The name of the subject.
     * @param rooms An array of preferred room names.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        subject: string,
        rooms: string[],
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        super("ConstraintSubjectPreferredRooms", weightPercentage, active, comments);
        this.subject = subject;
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
        xml.push(this.s(ident + 1) + this.wapperXml("Subject", this.subject));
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

export default ConstraintSubjectPreferredRooms;