// src/models/ConstraintTeacherActivityTagMinHoursDaily.ts

import OneTeacher from './OneTeacher';

/**
 * Represents the ConstraintTeacherActivityTagMinHoursDaily constraint in FET.
 * Ensures a minimum number of hours per day for activities with a specific tag for a teacher.
 */
class ConstraintTeacherActivityTagMinHoursDaily extends OneTeacher {
    activityTagName: string;
    minimumHoursDaily: number;
    allowEmptyDays: boolean;

    /**
     * Creates an instance of ConstraintTeacherActivityTagMinHoursDaily.
     * @param teacherName The name of the teacher.
     * @param activityTagName The name of the activity tag.
     * @param minimumHoursDaily The minimum number of hours daily for activities with the tag.
     * @param allowEmptyDays Whether empty days are allowed (defaults to true).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        teacherName: string,
        activityTagName: string,
        minimumHoursDaily: number,
        allowEmptyDays: boolean = true,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        super("ConstraintTeacherActivityTagMinHoursDaily", teacherName, weightPercentage, active, comments); // Note: multLine defaults to true
        this.activityTagName = activityTagName;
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
        xml.push(this.s(ident + 1) + this.wapperXml("Activity_Tag_Name", this.activityTagName));
        xml.push(this.s(ident + 1) + this.wapperXml("Minimum_Hours_Daily", this.minimumHoursDaily));
        xml.push(this.s(ident + 1) + this.wapperXml("Allow_Empty_Days", this.allowEmptyDays));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintTeacherActivityTagMinHoursDaily;
