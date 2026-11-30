// src/models/ConstraintTeacherMaxHoursDaily.ts

import OneTeacher from './OneTeacher';

/**
 * Represents the ConstraintTeacherMaxHoursDaily constraint in FET (simple version).
 * Limits the maximum number of hours per day for a specific teacher.
 */
class ConstraintTeacherMaxHoursDaily extends OneTeacher {
    maximumHoursDaily: number;

    /**
     * Creates an instance of ConstraintTeacherMaxHoursDaily.
     * @param teacherName The name of the teacher.
     * @param maximumHoursDaily The maximum number of hours daily.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        teacherName: string,
        maximumHoursDaily: number,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        super("ConstraintTeacherMaxHoursDaily", teacherName, weightPercentage, active, comments); // Note: multLine defaults to true
        this.maximumHoursDaily = maximumHoursDaily;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Maximum_Hours_Daily", this.maximumHoursDaily));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintTeacherMaxHoursDaily;