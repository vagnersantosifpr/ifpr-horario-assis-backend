"use strict";
// src/models/OneActivity.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const TimeConstraint_1 = __importDefault(require("./TimeConstraint"));
/**
 * Base class for time constraints that apply to a single activity.
 * Adds the activityId property.
 */
class OneActivity extends TimeConstraint_1.default {
    /**
     * Creates an instance of OneActivity.
     * @param xmlTag The name of the XML tag.
     * @param activityId The ID of the activity.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(xmlTag, activityId, weightPercentage = 100, active = true, comments = "", multLine = true) {
        super(xmlTag, weightPercentage, active, comments, multLine);
        this.activityId = activityId;
    }
    /**
     * Generates the XML string, including the activity ID.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Activity_Id", this.activityId));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = OneActivity;
