// src/models/ConstraintActivitiesPreferredStartingTimes.ts

import TimeConstraint from './TimeConstraint'; // Assuming TimeConstraint.ts exists
import PreferredStartingTime from './PreferredStartingTime'; // Assuming PreferredStartingTime.ts exists

/**
 * Represents the ConstraintActivitiesPreferredStartingTimes constraint in FET.
 * Specifies preferred starting times for a set of activities filtered by criteria.
 * Corresponds to the class with the plural name in Python.
 */
class ConstraintActivitiesPreferredStartingTimes extends TimeConstraint {
    teacher: string; // Filter by teacher name
    student: string; // Filter by students set name
    subject: string; // Filter by subject name
    activityTag: string; // Filter by activity tag name
    duration: string; // Filter by duration (as string in XML)
    preferredStartingTimes: PreferredStartingTime[]; // Array of PreferredStartingTime instances

    /**
     * Creates an instance of ConstraintActivitiesPreferredStartingTimes.
     * @param teacher Filter by teacher name (defaults to "").
     * @param student Filter by students set name (defaults to "").
     * @param subject Filter by subject name (defaults to "").
     * @param activityTag Filter by activity tag name (defaults to "").
     * @param duration Filter by duration (as string, defaults to "").
     * @param preferredStartingTimes An array of PreferredStartingTime instances.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        teacher: string = "",
        student: string = "",
        subject: string = "",
        activityTag: string = "",
        duration: string = "",
        preferredStartingTimes: PreferredStartingTime[] = [],
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        // The XML tag name is "ConstraintActivitiesPreferredStartingTimes"
        super("ConstraintActivitiesPreferredStartingTimes", weightPercentage, active, comments, multLine);
        this.teacher = teacher;
        this.student = student;
        this.subject = subject;
        this.activityTag = activityTag;
        this.duration = duration;
        this.preferredStartingTimes = preferredStartingTimes;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        // Add filter properties (even if empty, as per FET XML structure)
        xml.push(this.s(ident + 1) + this.wapperXml("Teacher_Name", this.teacher));
        xml.push(this.s(ident + 1) + this.wapperXml("Students_Name", this.student));
        xml.push(this.s(ident + 1) + this.wapperXml("Subject_Name", this.subject));
        xml.push(this.s(ident + 1) + this.wapperXml("Activity_Tag_Name", this.activityTag));
        xml.push(this.s(ident + 1) + this.wapperXml("Duration", this.duration));

        xml.push(this.s(ident + 1) + this.wapperXml("Number_of_Preferred_Starting_Times", this.preferredStartingTimes.length));
        for (const time of this.preferredStartingTimes) {
            // PreferredStartingTime's getXML handles its own indentation (ident+1)
            xml.push(time.getXML([],ident + 1));
        }
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintActivitiesPreferredStartingTimes;