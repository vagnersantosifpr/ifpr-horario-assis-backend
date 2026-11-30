// src/models/ConstraintActivitiesPreferredTimeSlots.ts

import TimeConstraint from './TimeConstraint';
import PreferredTimeSlot from './PreferredTimeSlot'; // Import the DayHour-based class

/**
 * Represents the ConstraintActivitiesPreferredTimeSlots constraint in FET.
 * Specifies preferred time slots for a set of activities filtered by criteria.
 */
class ConstraintActivitiesPreferredTimeSlots extends TimeConstraint {
    teacher: string; // Filter by teacher name
    student: string; // Filter by students set name
    subject: string; // Filter by subject name
    activityTag: string; // Filter by activity tag name
    duration: string; // Filter by duration (as string in XML)
    preferredTimeSlots: PreferredTimeSlot[]; // Array of PreferredTimeSlot instances

    /**
     * Creates an instance of ConstraintActivitiesPreferredTimeSlots.
     * @param teacher Filter by teacher name (defaults to "").
     * @param student Filter by students set name (defaults to "").
     * @param subject Filter by subject name (defaults to "").
     * @param activityTag Filter by activity tag name (defaults to "").
     * @param duration Filter by duration (as string, defaults to "").
     * @param preferredTimeSlots An array of PreferredTimeSlot instances.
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
        preferredTimeSlots: PreferredTimeSlot[] = [],
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        super("ConstraintActivitiesPreferredTimeSlots", weightPercentage, active, comments, multLine);
        this.teacher = teacher;
        this.student = student;
        this.subject = subject;
        this.activityTag = activityTag;
        this.duration = duration;
        this.preferredTimeSlots = preferredTimeSlots;
    }

    public getXML2(): string {
        // --- VERIFIQUE ESTA LÓGICA CUIDADOSAMENTE ---

        // Mapeia o array de objetos PreferredTimeSlot para um array de strings XML
        const slotsXml = this.preferredTimeSlots.map(slot =>
            `<Preferred_Time_Slot><Preferred_Day>${slot.day}</Preferred_Day><Preferred_Hour>${slot.hour}</Preferred_Hour></Preferred_Time_Slot>`
        ).join('\n        ');

        const finalXml = `
    <ConstraintActivitiesPreferredTimeSlots>
        <Weight_Percentage>${this.weight}</Weight_Percentage>
        <Teacher_Name>${this.teacher}</Teacher_Name>
        <Students_Name>${this.student}</Students_Name>
        <Subject_Name>${this.subject}</Subject_Name>
        <Activity_Tag_Name>${this.activityTag}</Activity_Tag_Name>
        <Duration>${this.duration}</Duration>
        <Number_of_Preferred_Time_Slots>${this.preferredTimeSlots.length}</Number_of_Preferred_Time_Slots>
        ${slotsXml}
        <Active>${this.active}</Active>
        <Comments>${this.comments}</Comments>
    </ConstraintActivitiesPreferredTimeSlots>`;

        // --- DEBUGLOG ---
        console.log(`[getXML] Gerando XML para ConstraintActivitiesPreferredTimeSlots:`, finalXml);
        // --- FIM DEBUGLOG ---

        return finalXml;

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

        xml.push(this.s(ident + 1) + this.wapperXml("Number_of_Preferred_Time_Slots", this.preferredTimeSlots.length));
        for (const slot of this.preferredTimeSlots) {
            // PreferredTimeSlot's getXML handles its own indentation (ident+1)
            xml.push(slot.getXML([], ident + 1));
        }
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintActivitiesPreferredTimeSlots;
