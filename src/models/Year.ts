// src/models/Year.ts

import YearGroup from './YearGroup';
import Activity from './Activity'; // Assuming Activity.ts exists
import Subject from './Subject'; // Assuming Subject.ts exists
import Teacher from './Teacher'; // Assuming Teacher.ts exists

// Corrija estas linhas para usar a importação padrão (default import)
import ConstraintStudentsSetNotAvailableTimes from './ConstraintStudentsSetNotAvailableTimesTag';
import ConstraintStudentsSetHomeRooms from './ConstraintStudentsSetHomeRooms';  


/**
 * Represents a set of students (a Year or Class in FET).
 */
class Year {
    name: string;
    numberOfStudents: number;
    comments: string;
    groups: YearGroup[]; // Array of YearGroup instances
    activities: Activity[]; // Array of associated Activity instances
    subject: Subject[]; // Array of associated Subject instances
    teacher: Teacher[]; // Array of associated Teacher instances

    // References to constraint objects (can be null if no such constraint exists)
    notAvailableTimes: ConstraintStudentsSetNotAvailableTimes | null;
    studentsSetHomeRooms: ConstraintStudentsSetHomeRooms | null;

    /**
     * Creates an instance of Year.
     * @param name The name of the students set.
     * @param numberOfStudents The total number of students (defaults to 0).
     * @param comments Additional comments (defaults to "").
     * @param groups Array of YearGroup instances (defaults to empty array).
     */
    constructor(
        name: string,
        numberOfStudents: number = 0,
        comments: string = "",
        groups: YearGroup[] = []
    ) {
        this.name = name;
        this.numberOfStudents = numberOfStudents;
        this.comments = comments;
        this.groups = groups;

        // Initialize arrays for linked entities
        this.activities = [];
        this.subject = [];
        this.teacher = [];

        // Initialize constraint references as null
        this.notAvailableTimes = null;
        this.studentsSetHomeRooms = null;
    }

    /**
     * Adds an activity to this students set.
     * @param activity The Activity instance to add.
     */
    addActivity(activity: Activity): void {
        this.activities.push(activity);
    }

    /**
     * Adds a subject associated with this students set.
     * @param subject The Subject instance to add.
     */
    addSubject(subject: Subject): void {
        // Prevent adding duplicates
        if (!this.subject.includes(subject)) {
            this.subject.push(subject);
        }
    }

    /**
     * Adds a teacher associated with this students set.
     * @param teacher The Teacher instance to add.
     */
    addTeacher(teacher: Teacher): void {
        // Prevent adding duplicates
        if (!this.teacher.includes(teacher)) {
            this.teacher.push(teacher);
        }
    }

    // Note: Complex methods like getXML, etc., will be implemented later.
}

export default Year;