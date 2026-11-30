import Constraint from './Constraint';

export default class ConstraintTeachersMaxDaysPerWeekCustom extends Constraint {
    public maxDays: number;

    constructor(maxDays: number, weight: number = 100, active: boolean = true, comments: string = '') {
        super('ConstraintTeachersMaxDaysPerWeek', weight, active, comments);
        this.maxDays = maxDays;
    }

    public getXML(): string {
        return `
    <ConstraintTeachersMaxDaysPerWeek>
        <Weight_Percentage>${this.weight}</Weight_Percentage>
        <Max_Days_Per_Week>${this.maxDays}</Max_Days_Per_Week>
        <Active>${this.active}</Active>
        <Comments>${this.comments}</Comments>
    </ConstraintTeachersMaxDaysPerWeek>`;
    }
    
    public getTargetDescription(): string {
        return `Máximo de ${this.maxDays} dias/semana para TODOS os professores`;
    }
}