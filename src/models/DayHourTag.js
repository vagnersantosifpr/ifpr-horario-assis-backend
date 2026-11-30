"use strict";
// src/models/DayHourTag.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const XMLTag_1 = __importDefault(require("./XMLTag")); // Assuming XMLTag.ts exists
/**
 * Base class for XML tags representing a day and an hour.
 * Provides helper methods for generating Day and Hour tags.
 */
class DayHourTag extends XMLTag_1.default {
    /**
     * Creates an instance of DayHourTag.
     * @param xmlTag The name of the XML tag (e.g., "Selected_Time_Slot").
     * @param day The name of the day.
     * @param hour The name of the hour.
     * @param dayTag The XML tag name for the day property (defaults to "Day").
     * @param hourTag The XML tag name for the hour property (defaults to "Hour").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(xmlTag, day, hour, dayTag = "Day", hourTag = "Hour", multLine = true) {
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
    getXML(extras = [], ident = 0) {
        const xml = [];
        // Indentation for Day and Hour tags is relative to the parent tag's content indentation
        xml.push(this.s(ident + 1) + this.wapperXml(this.dayTag, this.day));
        xml.push(this.s(ident + 1) + this.wapperXml(this.hourTag, this.hour));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = DayHourTag;
