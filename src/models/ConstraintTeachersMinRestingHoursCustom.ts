import Constraint from './Constraint';

export default class ConstraintTeachersMinRestingHours extends Constraint {
    public minHours: number;

    constructor(minHours: number, weight: number = 100, active: boolean = true, comments: string = '') {
        // A tag XML é no plural
        super('ConstraintTeachersMinRestingHours', weight, active, comments);
        this.minHours = minHours;
    }

    public getXML(): string {
        return `
    <ConstraintTeachersMinRestingHours>
        <Weight_Percentage>${this.weight}</Weight_Percentage>
        <Minimum_Resting_Hours>${Math.floor(this.minHours)}</Minimum_Resting_Hours>
        <Active>${this.active}</Active>
        <Comments>${this.comments}</Comments>
    </ConstraintTeachersMinRestingHours>`;
    }
}