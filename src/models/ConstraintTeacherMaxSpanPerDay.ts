import Constraint from './Constraint';

export default class ConstraintTeacherMaxSpanPerDay extends Constraint {
    public teacher: string;
    public maxSpan: number;

    constructor(teacher: string, maxSpan: number, weight: number = 100, active: boolean = true, comments: string = '') {
        super('ConstraintTeacherMaxSpanPerDay', weight, active, comments);
        this.teacher = teacher;
        this.maxSpan = maxSpan;
    }

    public getXML(): string {
        return `
    <ConstraintTeacherMaxSpanPerDay>
        <Weight_Percentage>${this.weight}</Weight_Percentage>
        <Teacher_Name>${this.teacher}</Teacher_Name>
        <Max_Span>${this.maxSpan}</Max_Span>
        <Active>${this.active}</Active>
        <Comments>${this.comments}</Comments>
    </ConstraintTeacherMaxSpanPerDay>`;
    }
}