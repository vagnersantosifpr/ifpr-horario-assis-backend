// src/models/ConstraintTeacherMaxHoursDailyInInterval.ts

import OneTeacher from './OneTeacher';

/**
 * Represents the ConstraintTeacherMaxHoursDailyInInterval constraint in FET.
 * Limits the maximum number of hours per day for a teacher within a specific time interval.
 */
class ConstraintTeacherMaxHoursDailyInInterval extends OneTeacher {
    intervalStartHour: string;
    intervalEndHour: string;
    maximumHoursDaily: number;

    /**
     * Creates an instance of ConstraintTeacherMaxHoursDailyInInterval.
     * @param teacherName The name of the teacher.
     * @param intervalStartHour The starting hour of the interval (as string).
     * @param intervalEndHour The ending hour of the interval (as string).
     * @param maximumHoursDaily The maximum number of hours daily within the interval.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        teacherName: string,
        intervalStartHour: string,
        intervalEndHour: string,
        maximumHoursDaily: number,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        super("ConstraintTeacherMaxHoursDailyInInterval", teacherName, weightPercentage, active, comments); // Note: multLine defaults to true
        this.intervalStartHour = intervalStartHour;
        this.intervalEndHour = intervalEndHour;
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
        xml.push(this.s(ident + 1) + this.wapperXml("Interval_Start_Hour", this.intervalStartHour));
        xml.push(this.s(ident + 1) + this.wapperXml("Interval_End_Hour", this.intervalEndHour));
        xml.push(this.s(ident + 1) + this.wapperXml("Maximum_Hours_Daily", this.maximumHoursDaily));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintTeacherMaxHoursDailyInInterval;
