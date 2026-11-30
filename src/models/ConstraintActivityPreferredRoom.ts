// src/models/ConstraintActivityPreferredRoom.ts

import SpaceConstraints from './SpaceConstraints'; // Herda de SpaceConstraints

/**
 * Represents a constraint for a single activity's preferred room.
 * Corresponds to ConstraintActivityPreferredRoom in Python.
 */
export class ConstraintActivityPreferredRoom extends SpaceConstraints { // Exportando explicitamente
    activityId: string; // Adicionando activityId diretamente
    room: string;
    permanentlyLocked: boolean;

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
    constructor(
        activityId: string,
        room: string,
        permanentlyLocked: boolean = true,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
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
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Activity_Id", this.activityId)); // Adiciona activityId
        xml.push(this.s(ident + 1) + this.wapperXml("Room", this.room));
        xml.push(this.s(ident + 1) + this.wapperXml("Permanently_Locked", this.permanentlyLocked));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

// Não usamos export default aqui porque Activity.ts importa especificamente por nome
// export default ConstraintActivityPreferredRoom; // Removido
