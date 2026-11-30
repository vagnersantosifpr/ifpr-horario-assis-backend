"use strict";
// src/models/PreferredStartingTime.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const DayHourTag_1 = __importDefault(require("./DayHourTag")); // Assuming DayHourTag.ts exists
/**
 * Represents a Preferred_Starting_Time XML tag in FET.
 * Used in constraints that specify preferred starting times.
 */
class PreferredStartingTime extends DayHourTag_1.default {
    /**
     * Creates an instance of PreferredStartingTime.
     * @param day The name of the preferred starting day.
     * @param hour The name of the preferred starting hour.
     * @param permanentlyLocked Whether the time slot is permanently locked (defaults to true). // Add this parameter
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(day, hour, permanentlyLocked = true, // Add this parameter
    multLine = true) {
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
    getXML(extras = [], ident = 0) {
        const xml = [];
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
exports.default = PreferredStartingTime;
