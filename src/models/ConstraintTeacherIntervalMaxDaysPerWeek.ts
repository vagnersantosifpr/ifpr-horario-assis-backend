// src/models/ConstraintTeacherIntervalMaxDaysPerWeek.ts

import OneTeacher from './OneTeacher';

/**
 * Represents the ConstraintTeacherIntervalMaxDaysPerWeek constraint in FET.
 * Limits the maximum number of days per week a teacher can have activities within a specific time interval.
 */
class ConstraintTeacherIntervalMaxDaysPerWeek extends OneTeacher {
    intervalStartHour: string;
    intervalEndHour: string;
    maxDaysPerWeek: number;

    /**
     * Creates an instance of ConstraintTeacherIntervalMaxDaysPerWeek.
     * @param teacherName The name of the teacher.
     * @param intervalStartHour The starting hour of the interval (as string).
     * @param intervalEndHour The ending hour of the interval (as string).
     * @param maxDaysPerWeek The maximum number of days per week within the interval.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        teacherName: string,
        intervalStartHour: string,
        intervalEndHour: string,
        maxDaysPerWeek: number,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        super("ConstraintTeacherIntervalMaxDaysPerWeek", teacherName, weightPercentage, active, comments); // Note: multLine defaults to true
        this.intervalStartHour = intervalStartHour;
        this.intervalEndHour = intervalEndHour;
        this.maxDaysPerWeek = maxDaysPerWeek;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Interval_Start_Hour", this.intervalStartHour));
        xml.push(this.s(ident + 1) + this.wapperXml("Interval_End_Hour", this.intervalEndHour));
        xml.push(this.s(ident + 1) + this.wapperXml("Max_Days_Per_Week", this.maxDaysPerWeek));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintTeacherIntervalMaxDaysPerWeek;
