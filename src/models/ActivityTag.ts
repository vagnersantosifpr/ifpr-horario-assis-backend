// src/models/ActivityTag.ts

import FetXMLTag from './FetXMLTag'; // Assuming FetXMLTag.ts exists

/**
 * Represents an Activity XML tag for output.
 * Corresponds to ActivityTag in Python.
 */
class ActivityTag extends FetXMLTag {
    id: string;
    duration: number;
    totalDuration: number;
    activityGroupId: string;
    subject: string;
    students: string[];
    tag: string[]; // Renamed from activityTag to tag to match property name in constructor
    teacher: string[];

    /**
     * Creates an instance of ActivityTag.
     * @param id Unique ID.
     * @param duration Duration in hours.
     * @param totalDuration Total duration for the activity group.
     * @param activityGroupId ID for grouping related activities.
     * @param subject Subject name (defaults to "").
     * @param students Array of students set names (defaults to empty array).
     * @param tag Array of activity tag names (defaults to empty array).
     * @param teacher Array of teacher names (defaults to empty array).
     * @param active Whether the activity is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        id: string,
        duration: number,
        totalDuration: number,
        activityGroupId: string,
        subject: string = "",
        students: string[] = [],
        tag: string[] = [], // Renamed parameter to match property
        teacher: string[] = [],
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        super("Activity", active, comments, multLine); // XML tag name is "Activity"
        this.id = id;
        this.duration = duration;
        this.totalDuration = totalDuration;
        this.activityGroupId = activityGroupId;
        this.subject = subject;
        this.students = students;
        this.tag = tag; // Assign to the property
        this.teacher = teacher;
    }

    /**
     * Generates the XML string for the Activity tag.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string { // <-- Assinatura corrigida
        const xml: string[] = [];

        // Add teacher tags
        for (const t of this.teacher) {
            xml.push(this.s(ident + 1) + this.wapperXml("Teacher", t));
        }

        // Add subject tag
        xml.push(this.s(ident + 1) + this.wapperXml("Subject", this.subject));

        // Add students tags
        for (const st of this.students) {
            xml.push(this.s(ident + 1) + this.wapperXml("Students", st));
        }

        // Add activity tag tags
        for (const t of this.tag) { // Use 'tag' property
            xml.push(this.s(ident + 1) + this.wapperXml("Activity_Tag", t));
        }

        // Add duration, total duration, id, and activity group id
        xml.push(this.s(ident + 1) + this.wapperXml("Duration", this.duration));
        xml.push(this.s(ident + 1) + this.wapperXml("Total_Duration", this.totalDuration));
        xml.push(this.s(ident + 1) + this.wapperXml("Id", this.id));
        xml.push(this.s(ident + 1) + this.wapperXml("Activity_Group_Id", this.activityGroupId));

        // Base class (FetXMLTag) adds Weight_Percentage, Active, Comments
        // Pass the collected xml array as 'extras' to the super class's getXML
        return super.getXML(xml, ident); // <-- Pass 'xml' as extras
    }

     // CORRIGIDO: wapperXml -> wrapperXml
    wrapperXml(tag: string, value: any): string {
        const v = typeof value === 'boolean' ? String(value).toLowerCase() : String(value);
        return `<${tag}>${v}</${tag}>`;
    }
}

export default ActivityTag;