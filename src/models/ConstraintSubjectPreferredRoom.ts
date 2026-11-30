// src/models/ConstraintSubjectPreferredRoom.ts

import SpaceConstraints from './SpaceConstraints';

/**
 * Represents the ConstraintSubjectPreferredRoom constraint in FET.
 * Specifies a single preferred room for a subject.
 */
class ConstraintSubjectPreferredRoom extends SpaceConstraints {
    subject: string;
    room: string;

    /**
     * Creates an instance of ConstraintSubjectPreferredRoom.
     * @param subject The name of the subject.
     * @param room The name of the preferred room.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        subject: string,
        room: string,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        super("ConstraintSubjectPreferredRoom", weightPercentage, active, comments, multLine);
        this.subject = subject;
        this.room = room;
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
        xml.push(this.s(ident + 1) + this.wapperXml("Room", this.room));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintSubjectPreferredRoom;
