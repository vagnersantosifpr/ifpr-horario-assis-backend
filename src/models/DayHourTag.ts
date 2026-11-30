// src/models/DayHourTag.ts

import XMLTag from './XMLTag'; // Assuming XMLTag.ts exists

/**
 * Base class for XML tags representing a day and an hour.
 * Provides helper methods for generating Day and Hour tags.
 */
class DayHourTag extends XMLTag {
    dayTag: string;
    hourTag: string;
    day: string;
    hour: string;

    /**
     * Creates an instance of DayHourTag.
     * @param xmlTag The name of the XML tag (e.g., "Selected_Time_Slot").
     * @param day The name of the day.
     * @param hour The name of the hour.
     * @param dayTag The XML tag name for the day property (defaults to "Day").
     * @param hourTag The XML tag name for the hour property (defaults to "Hour").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        xmlTag: string,
        day: string,
        hour: string,
        dayTag: string = "Day",
        hourTag: string = "Hour",
        multLine: boolean = true
    ) {
        super(xmlTag, multLine);
        this.dayTag = dayTag;
        this.hourTag = hourTag;
        this.day = day;
        this.hour = hour;
    }

    /**
     * Generates the XML string for the tag, including Day and Hour.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        // Indentation for Day and Hour tags is relative to the parent tag's content indentation
            xml.push(this.s(ident + 1) + this.wapperXml(this.dayTag, this.day));
            xml.push(this.s(ident + 1) + this.wapperXml(this.hourTag, this.hour));

        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default DayHourTag;