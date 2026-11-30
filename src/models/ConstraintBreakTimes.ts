// src/models/ConstraintBreakTimes.ts

import Constraint from './Constraint.js';
import BreakTime from './BreakTime.js';

/**
 * Represents a constraint for break times for all teachers and students.
 * Corresponds to the XML tag: ConstraintBreakTimes
 */
export default class ConstraintBreakTimes extends Constraint {
    public breakTimes: BreakTime[];
    public weight: number = 100;
    constructor(
        breakTimes: BreakTime[],
        weight: number = 100,
        active: boolean = true,
        comments: string = ''
    ) {
        // AQUI ESTÁ A CORREÇÃO:
        // Chama o construtor da classe pai (Constraint) e passa os valores.
        super('ConstraintBreakTimes', weight, active, comments);

        // Agora, inicializa as propriedades específicas desta classe.
        this.breakTimes = breakTimes;
    }

    /**
     * Converts the constraint to its XML representation.
     * @returns The XML string.
     */

    // Dentro da classe ConstraintBreakTimes

    public getXML(): string {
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