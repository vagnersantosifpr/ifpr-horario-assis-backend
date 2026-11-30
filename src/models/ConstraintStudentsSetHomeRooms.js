"use strict";
// src/models/ConstraintStudentsSetHomeRooms.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConstraintStudentsSetHomeRooms = void 0;
const SpaceConstraints_1 = __importDefault(require("./SpaceConstraints")); // Herda de SpaceConstraints
/**
 * Represents the ConstraintStudentsSetHomeRooms constraint in FET.
 * Specifies preferred home rooms for a students set.
 * Corresponds to ConstraintStudentsSetHomeRooms in Python.
 */
class ConstraintStudentsSetHomeRooms extends SpaceConstraints_1.default {
    /**
     * Creates an instance of ConstraintStudentsSetHomeRooms.
     * @param student The name of the students set.
     * @param rooms An array of preferred room names.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(student, rooms, weightPercentage = 100, active = true, comments = "") {
        super("ConstraintStudentsSetHomeRooms", weightPercentage, active, comments); // Nome da tag XML
        this.student = student; // Add student property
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
        xml.push(this.s(ident + 1) + this.wapperXml("Students", this.student)); // Add Students tag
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
exports.ConstraintStudentsSetHomeRooms = ConstraintStudentsSetHomeRooms;
// Não usamos export default aqui porque Year.ts importa especificamente por nome
exports.default = ConstraintStudentsSetHomeRooms; // Removido
