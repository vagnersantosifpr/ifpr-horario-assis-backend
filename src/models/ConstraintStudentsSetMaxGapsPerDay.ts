import Constraint from './Constraint';

export default class ConstraintStudentsSetMaxGapsPerDay extends Constraint {
    public studentGroup: string;
    public maxGaps: number;

    constructor(studentGroup: string, maxGaps: number, weight: number = 100, active: boolean = true, comments: string = '') {
        super('ConstraintStudentsSetMaxGapsPerDay', weight, active, comments);
        this.studentGroup = studentGroup;
        this.maxGaps = maxGaps;
    }

    public getXML(): string {
        return `
    <ConstraintStudentsSetMaxGapsPerDay>
        <Weight_Percentage>${this.weight}</Weight_Percentage>
        <Students>${this.studentGroup}</Students>
        <Max_Gaps>${this.maxGaps}</Max_Gaps>
        <Active>${this.active}</Active>
        <Comments>${this.comments}</Comments>
    </ConstraintStudentsSetMaxGapsPerDay>`;
    }
    
    public getTargetDescription(): string {
        return `Máximo de ${this.maxGaps} janelas/dia para a turma ${this.studentGroup}`;
    }
}