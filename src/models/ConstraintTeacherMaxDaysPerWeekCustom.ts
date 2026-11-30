import Constraint from './Constraint';

export default class ConstraintTeacherMaxDaysPerWeekCustom extends Constraint {
    public maxDays: number;
    public teacher: string;

    constructor(teacher: string, maxDays: number, weight: number = 100, active: boolean = true, comments: string = '') {
        super('ConstraintTeacherMaxDaysPerWeekCustom', weight, active, comments);
        this.maxDays = maxDays;
        this.teacher = teacher;
    }

    public getXML(): string {
        return `
    <ConstraintTeacherMaxDaysPerWeek>
        <Weight_Percentage>${this.weight}</Weight_Percentage>
        <Teacher_Name>${this.teacher}</Teacher_Name>
        <Max_Days_Per_Week>${this.maxDays}</Max_Days_Per_Week>
        <Active>${this.active}</Active>
        <Comments>${this.comments}</Comments>
    </ConstraintTeacherMaxDaysPerWeek>`;
    }
    
    public getTargetDescription(): string {
        return `Máximo de ${this.maxDays} dias/semana para o professor ${this.teacher}`;
    }
}