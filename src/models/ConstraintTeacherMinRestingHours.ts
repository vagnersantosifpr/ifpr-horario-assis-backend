// src/models/ConstraintTeacherMinRestingHours.ts

import OneTeacher from './OneTeacher';

/**
 * Represents the ConstraintTeacherMinRestingHours constraint in FET.
 * Ensures a minimum resting time between days for a specific teacher.
 */
class ConstraintTeacherMinRestingHours extends OneTeacher {
    minimumRestingHours: number;
    circular: boolean;

    /**
     * Creates an instance of ConstraintTeacherMinRestingHours.
     * @param teacherName The name of the teacher.
     * @param minimumRestingHours The minimum number of resting hours.
     * @param circular Whether the constraint is circular (defaults to true).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        teacherName: string,
        minimumRestingHours: number,
        circular: boolean = true,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        super("ConstraintTeacherMinRestingHours", teacherName, weightPercentage, active, comments); // Note: multLine defaults to true
        this.minimumRestingHours = minimumRestingHours;
        this.circular = circular;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Minimum_Resting_Hours", this.minimumRestingHours));
        xml.push(this.s(ident + 1) + this.wapperXml("Circular", this.circular));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintTeacherMinRestingHours;