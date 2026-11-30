"use strict";
// src/models/ConstraintBreakTimes.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Constraint_js_1 = __importDefault(require("./Constraint.js"));
/**
 * Represents a constraint for break times for all teachers and students.
 * Corresponds to the XML tag: ConstraintBreakTimes
 */
class ConstraintBreakTimes extends Constraint_js_1.default {
    constructor(breakTimes, weight = 100, active = true, comments = '') {
        // AQUI ESTÁ A CORREÇÃO:
        // Chama o construtor da classe pai (Constraint) e passa os valores.
        super('ConstraintBreakTimes', weight, active, comments);
        this.weight = 100;
        // Agora, inicializa as propriedades específicas desta classe.
        this.breakTimes = breakTimes;
    }
    /**
     * Converts the constraint to its XML representation.
     * @returns The XML string.
     */
    // Dentro da classe ConstraintBreakTimes
    getXML() {
        // 1. Gera o XML para cada break time de forma limpa.
        // Note que cada <Break_Time> é uma string completa.
        const breakTimesXml = this.breakTimes
            .map(bt => {
            return `  <Break_Time>\n    <Day>${bt.day}</Day>\n    <Hour>${bt.hour}</Hour>\n  </Break_Time>`;
        })
            .join('\n'); // Junta todas as strings de <Break_Time> com uma quebra de linha.
        // 2. Constrói o XML final, agora com o 'this' no escopo correto.
        return `
<ConstraintBreakTimes>
  <Weight_Percentage>${this.weight}</Weight_Percentage>
  <Number_of_Break_Times>${this.breakTimes.length}</Number_of_Break_Times>
${breakTimesXml}
  <Active>${this.active}</Active>
  <Comments>${this.comments}</Comments>
</ConstraintBreakTimes>`;
    }
}
exports.default = ConstraintBreakTimes;
