"use strict";
// src/models/ConstraintSubjectPreferredRoom.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const SpaceConstraints_1 = __importDefault(require("./SpaceConstraints"));
/**
 * Represents the ConstraintSubjectPreferredRoom constraint in FET.
 * Specifies a single preferred room for a subject.
 */
class ConstraintSubjectPreferredRoom extends SpaceConstraints_1.default {
    /**
     * Creates an instance of ConstraintSubjectPreferredRoom.
     * @param subject The name of the subject.
     * @param room The name of the preferred room.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(subject, room, weightPercentage = 100, active = true, comments = "", multLine = true) {
        super("ConstraintSubjectPreferredRoom", weightPercentage, active, comments, multLine);
        this.subject = subject;
        this.room = room;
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
        xml.push(this.s(ident + 1) + this.wapperXml("Room", this.room));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintSubjectPreferredRoom;
