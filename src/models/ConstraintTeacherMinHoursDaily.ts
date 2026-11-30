// src/models/ConstraintTeacherMinHoursDaily.ts

import OneTeacher from './OneTeacher';

/**
 * Represents the ConstraintTeacherMinHoursDaily constraint in FET.
 * Ensures a minimum number of hours per day for a specific teacher.
 */
class ConstraintTeacherMinHoursDaily extends OneTeacher {
    minimumHoursDaily: number;
    allowEmptyDays: boolean;

    /**
     * Creates an instance of ConstraintTeacherMinHoursDaily.
     * @param teacherName The name of the teacher.
     * @param minimumHoursDaily The minimum number of hours daily.
     * @param allowEmptyDays Whether empty days are allowed (defaults to true).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        teacherName: string,
        minimumHoursDaily: number,
        allowEmptyDays: boolean = true,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        super("ConstraintTeacherMinHoursDaily", teacherName, weightPercentage, active, comments); // Note: multLine defaults to true
        this.minimumHoursDaily = minimumHoursDaily;
        this.allowEmptyDays = allowEmptyDays;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Minimum_Hours_Daily", this.minimumHoursDaily));
        xml.push(this.s(ident + 1) + this.wapperXml("Allow_Empty_Days", this.allowEmptyDays));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintTeacherMinHoursDaily;