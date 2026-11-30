"use strict";
// src/models/ConstraintSubjectPreferredRooms.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const SpaceConstraints_1 = __importDefault(require("./SpaceConstraints"));
/**
 * Represents the ConstraintSubjectPreferredRooms constraint in FET.
 * Specifies a list of preferred rooms for a subject.
 */
class ConstraintSubjectPreferredRooms extends SpaceConstraints_1.default {
    /**
     * Creates an instance of ConstraintSubjectPreferredRooms.
     * @param subject The name of the subject.
     * @param rooms An array of preferred room names.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(subject, rooms, weightPercentage = 100, active = true, comments = "") {
        super("ConstraintSubjectPreferredRooms", weightPercentage, active, comments);
        this.subject = subject;
        this.rooms = rooms;
    }
    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Subject", this.subject));
        xml.push(this.s(ident + 1) + this.wapperXml("Number_of_Preferred_Rooms", this.rooms.length));
        for (const room of this.rooms) {
            xml.push(this.s(ident + 1) + this.wapperXml("Preferred_Room", room));
        }
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintSubjectPreferredRooms;
