// src/models/PreferredStartingTime.ts

import DayHourTag from './DayHourTag'; // Assuming DayHourTag.ts exists

/**
 * Represents a Preferred_Starting_Time XML tag in FET.
 * Used in constraints that specify preferred starting times.
 */
class PreferredStartingTime extends DayHourTag {
    permanentlyLocked: boolean; // Add this property

    /**
     * Creates an instance of PreferredStartingTime.
     * @param day The name of the preferred starting day.
     * @param hour The name of the preferred starting hour.
     * @param permanentlyLocked Whether the time slot is permanently locked (defaults to true). // Add this parameter
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        day: string,
        hour: string,
        permanentlyLocked: boolean = true, // Add this parameter
        multLine: boolean = true
    ) {
        // The XML tag name is "Preferred_Starting_Time"
        super("Preferred_Starting_Time", day, hour, "Preferred_Starting_Day", "Preferred_Starting_Hour", multLine);
        this.permanentlyLocked = permanentlyLocked; // Assign the property
    }

    /**
     * Generates the XML string for the tag, including Day, Hour, and Permanently_Locked.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        // Indentation for Day and Hour tags is relative to the parent tag's content indentation
        xml.push(this.s(ident + 1) + this.wapperXml(this.dayTag, this.day));
        xml.push(this.s(ident + 1) + this.wapperXml(this.hourTag, this.hour));
        // Add Permanently_Locked tag
        xml.push(this.s(ident + 1) + this.wapperXml("Permanently_Locked", this.permanentlyLocked));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default PreferredStartingTime;