"use strict";
// src/models/ConstraintActivityPreferredRoom.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConstraintActivityPreferredRoom = void 0;
const SpaceConstraints_1 = __importDefault(require("./SpaceConstraints")); // Herda de SpaceConstraints
/**
 * Represents a constraint for a single activity's preferred room.
 * Corresponds to ConstraintActivityPreferredRoom in Python.
 */
class ConstraintActivityPreferredRoom extends SpaceConstraints_1.default {
    /**
     * Creates an instance of ConstraintActivityPreferredRoom.
     * @param activityId The ID of the activity.
     * @param room The preferred room name.
     * @param permanentlyLocked Whether the room is permanently locked for this activity (defaults to true).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(activityId, room, permanentlyLocked = true, weightPercentage = 100, active = true, comments = "", multLine = true) {
        super("ConstraintActivityPreferredRoom", weightPercentage, active, comments, multLine); // Nome da tag XML
        this.activityId = activityId;
        this.room = room;
        this.permanentlyLocked = permanentlyLocked;
    }
    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Activity_Id", this.activityId)); // Adiciona activityId
        xml.push(this.s(ident + 1) + this.wapperXml("Room", this.room));
        xml.push(this.s(ident + 1) + this.wapperXml("Permanently_Locked", this.permanentlyLocked));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.ConstraintActivityPreferredRoom = ConstraintActivityPreferredRoom;
// Não usamos export default aqui porque Activity.ts importa especificamente por nome
// export default ConstraintActivityPreferredRoom; // Removido
