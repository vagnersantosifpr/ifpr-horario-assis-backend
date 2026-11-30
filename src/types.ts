

// Definição para uma regra individual
interface Rule {
    type: string;
    active: boolean;
    comment?: string;
    [key: string]: any; // Permite outras propriedades

}

// --- 1. CRIE A INTERFACE PARA AS EXCEÇÕES DA JORNADA ---
export interface TeacherWorkdayException {
    teacher: string;
    minHoursDaily?: number;
    maxHoursDaily?: number;
    maxHoursFirstShift?: number;
    maxGapsPerDay?: number;
    maxSpanInHours?: number;
}

// --- 2. CRIE A INTERFACE PARA A CONFIGURAÇÃO PRINCIPAL DA JORNADA ---
export interface TeacherWorkdayDefaultsConfig {
    active: boolean;
    comment: string;
    minHoursDaily: number;
    maxHoursDaily: number;
    maxHoursFirstShift: number;
    maxSpanInHours: number;
    maxGapsPerDay: number;
    ignoreTeachers: string[];
    exceptions?: TeacherWorkdayException[];
}


// Definição para a configuração de maxDays
interface TeacherMaxDaysConfig {
    active: boolean;
    defaultValue: number;
    exceptions: {
        teacher: string;
        maxDays: number;
    }[];
}

// A estrutura principal do seu JSON
export interface RuleConfig {
    semesters: SemesterConfig[];
}

// src/builder/types.ts

// Definição dos tipos de regras para maior segurança e autocomplete

export interface BaseRule {
    type: string;
    active: boolean;
    comment?: string;
}

export interface TeacherMinRestingHoursDefaultConfig {
    active: boolean;
    defaultValue: number;
    comment?: string;
}

// Definição do filtro de atividade, se já não existir de forma reutilizável
interface ActivityFilter {
    subject?: string;
    student?: string;
    teacher?: string;
    tag?: string;
    // adicione outras propriedades de filtro se houver
}

// Interface para a sua nova regra
export interface ActivitiesSameStartTimeRule {
    type: 'ActivitiesSameStartTime';
    active: boolean;
    comment: string;
    activities: ActivityFilter[]; // Um array de filtros de atividade
}

// Interface para a sua nova regra
export interface MakeActivitiesGeminatedRule {
    type: 'MakeActivitiesGeminated';
    active: boolean;
    comment: string;
    activityPairs: {
        filterA?: ActivityFilter;
        filterB?: ActivityFilter;
    };
}

// Interface para a sua nova regra
export interface ForceSubjectsOnSameDayRule extends BaseRule {
    type: 'ForceSubjectsOnSameDay';
    activityFilter: {
        subject?: string | string[];
        student?: string | string[];
    };
}



// --- Regras de Docente ---

export interface LimitTeacherToTwoShiftsRule extends BaseRule {
    type: 'LimitToTwoShiftsPerDay';
    teacherFilter?: { // Filtro é opcional
        teacher?: string | string[];
    };
    maxSpanInHours: number;
    weight: number;
}


export interface MinGapsBetweenCampusesRule extends BaseRule {
    type: 'MinGapsBetweenCampuses';
    tagA: string;
    tagB: string;
    minGaps: number;
}

export interface TeacherAvailabilityMaskRule extends BaseRule {
    type: 'TeacherAvailabilityMask';
    teacher: string;
    // Lista de dias da semana em que o professor NÃO está disponível
    unavailableDays: ('Segunda-Feira' | 'Terça-Feira' | 'Quarta-Feira' | 'Quinta-Feira' | 'Sexta-Feira')[];
}

export interface PreferActivitiesInSlotsRule extends BaseRule {
    type: 'PreferActivitiesInSlots';
    // Filtro para encontrar as atividades às quais a preferência se aplica
    activityFilter: {
        student?: string;
        subject?: string;
        teacher?: string;
        tag?: string;
    };
    // Usaremos os números dos slots para simplificar a configuração
    preferredSlots: number[];
}

export interface TeacherMinRestingHoursRule extends BaseRule {
    type: 'TeacherMinRestingHours';
    teacher: string;
    minHours: number;
    isCircular?: boolean; // O '?' indica que é opcional
}

export interface AvoidSingleLastClassRule extends BaseRule {
    type: 'AvoidSingleLastClass';
    classFilter: { student: string[] };
    weight: number;
    targetHour: string; // <-- ADICIONE ESTA LINHA

}

export interface PenalizeSingleClassAtEndOfMorningRule extends BaseRule {
    type: 'PenalizeSingleClassAtEndOfMorning';
    classFilter: {
        student: string[];
    };
    singleHourSubjects: {
        weight: number;
        subjects: string[];
    }
    targetHour: string;
    weight: number;
}

export interface ForceCompactScheduleRule extends BaseRule {
    type: 'ForceCompactSchedule';
    classFilter: {
        student: string[];
    };
    maxGapsPerDay: number;
    weight: number;
}

export interface LimitTeacherIntradayGapRule extends BaseRule {
    type: 'LimitTeacherIntradayGap';
    maxGaps: number;
    weight: number;
}

export interface TeacherMaxDaysRule extends BaseRule {
    type: 'TeacherMaxDaysPerWeek';
    teacher: string;
    maxDays: number;
}

export interface TeacherPreferredTimeSlotsRule extends BaseRule {
    type: 'TeacherPreferredTimeSlots';
    teacher: string;
    allowedShifts?: string[]; // O '?' indica que a propriedade é opcional
    allowedDays?: string[];   // Esta também é opcional
}


export interface TeacherTimeMaskRule extends BaseRule {
    type: 'TeacherTimeMask';
    teacher: string;
    slots: number[];
}


export interface ConcentrateTeacherActivitiesByTagRule extends BaseRule {
    type: 'ConcentrateTeacherActivitiesByTag';
    teachers: string[];
    tag: string;
    minHoursDaily: number;
}


export interface GroupAndOrderSubjectActivitiesRule extends BaseRule {
    type: 'GroupAndOrderSubjectActivities';
    teacher: string;
    subject: string;
    groupSize?: number; // Geralmente 2, mas pode ser flexível
}


export interface TeacherComplexTimePreferenceRule extends BaseRule {
    type: 'TeacherComplexTimePreference';
    teacher: string;
    // Permite combinações complexas de horários
    timePreferences: {
        shifts: ('Manha' | 'Tarde' | 'Noite')[];
        onlyOnDays?: string[];   // Se especificado, aplica-se apenas a estes dias
        exceptOnDays?: string[]; // Se especificado, exclui estes dias
    }[];
}

export interface TeacherIntervalMaxDaysPerWeekRule extends BaseRule {
    type: 'TeacherIntervalMaxDaysPerWeek';
    teacher: string;
    tag: 'Matutino' | 'Vespertino' | 'Noturno'; // Usar tags para os intervalos
    maxDays: number;
}

export interface MinGapsBetweenActivitiesForTeachersRule extends BaseRule {
    type: 'MinGapsBetweenActivitiesForTeachers';
    teacherA: string;
    teacherB: string;
    studentGroup: string;
    minGaps: number;
}

export interface TeacherMaxGapsPerWeekRule extends BaseRule { type: 'TeacherMaxGapsPerWeek'; teacher: string; maxGaps: number; }
export interface TeacherMaxGapsPerDayRule extends BaseRule { type: 'TeacherMaxGapsPerDay'; teacher: string; maxGaps: number; }
export interface TeacherMinHoursDailyRule extends BaseRule { type: 'TeacherMinHoursDaily'; teacher: string; minHours: number; }



// --- Regras de Curso ---

export interface PreferSingleActivityInSlotsRule extends BaseRule {
    type: 'PreferSingleActivityInSlots';
    // Filtro para encontrar a(s) atividade(s)
    activityFilter: {
        student?: string;
        subject?: string;
        teacher?: string;
        tag?: string;
    };
    // Índice da atividade a ser aplicada, caso o filtro retorne mais de uma (padrão: 0)
    activityIndex?: number;
    // Lista de números de slots preferidos
    preferredSlots: number[];
}

export interface SameStartingDayRule extends BaseRule {
    type: 'SameStartingDay';
    // Filtro para encontrar todas as atividades que devem ocorrer no mesmo dia
    activityFilter: {
        student?: string;
        subject?: string | string[]; // Permite uma ou várias disciplinas
        teacher?: string;
        tag?: string;
    };
}

export interface GroupTwoSpecificActivitiesRule extends BaseRule {
    type: 'GroupTwoSpecificActivities';
    // Filtros para encontrar a primeira atividade
    activityAFilter: {
        student?: string;
        subject?: string;
        teacher?: string;
    };
    // Filtros para encontrar a segunda atividade
    activityBFilter: {
        student?: string;
        subject?: string;
        teacher?: string;
    };
}

export interface MakeActivitiesConsecutiveInPairsRule extends BaseRule {
    type: 'MakeActivitiesConsecutiveInPairs';
    activityFilter: {
        student?: string;
        subject?: string;
        teacher?: string;
        tag?: string;
    };
}

export interface ForceActivitiesToSpecificSlotsRule extends BaseRule {
    type: 'ForceActivitiesToSpecificSlots';
    weight: number;
    activityFilter: {
        subject?: string | string[];
    };
    allowedSlots: {
        day: string;
        shift: 'Manha' | 'Tarde' | 'Noite';
    }[];
}

export interface ForceActivitiesToSpecificSlotsRule1 extends BaseRule {
    type: 'ForceActivitiesToSpecificSlots1';
    weight: number;
    activityFilter: {
        subject?: string | string[];
    };
    allowedSlots: {
        day: string;
        shift: 'Manha' | 'Tarde' | 'Noite';
    }[];
}

export interface PrioritizeSubjectsAtEndOfDayRule {
    type: 'PrioritizeSubjectsAtEndOfDay';
    active: boolean;
    comment: string;
    subjects: string[];
    studentGroups: string[];
    highPriorityWeight: number;
    mediumPriorityWeight: number;
}
export interface PrioritizeSubjectsAtEndOfDay1Rule {
    type: 'PrioritizeSubjectsAtEndOfDay1';
    active: boolean;
    comment: string;
    subjects: string[];
    studentGroups: string[];
    highPriorityWeight: number;
    mediumPriorityWeight: number;
}

export interface AlignDoubleClassesInNightShiftRule {
    type: 'AlignDoubleClassesInNightShift';
    active: boolean;
    comment: string;
    allowedStartTimes: string[]; // Ex: ["19:00 - 19:50", "21:00 - 21:50"]
    activityTag: string;
    studentGroupsFilter?: string[]; // Opcional: para restringir a certas turmas
}


export interface NotOverlappingSubjectsRule extends BaseRule {
    type: 'NotOverlappingSubjects';
    subjects: string[];
}

export interface ConsecutiveSplitClassesRule extends BaseRule {
    type: 'ConsecutiveSplitClasses';
    studentGroup: string;
    subjects: string[];
}

export interface LockActivityInTimeSlotRule extends BaseRule {
    type: 'LockActivityInTimeSlot';
    subject: string;
    slotNumber: number;
    activityIndex?: number; // O '?' torna a propriedade opcional
}

export interface TwoActivitiesSameDayRule extends BaseRule {
    type: 'TwoActivitiesSameDay';
    activityA: { student?: string, subject?: string, teacher?: string };
    activityB: { student?: string, subject?: string, teacher?: string };
}

export interface ConflictBetweenActivitySetsRule extends BaseRule {
    type: 'ConflictBetweenActivitySets';
    setA: { student?: string, subject?: string, teacher?: string };
    setB: { student?: string, subject?: string, teacher?: string };
}

export interface MinGapsBetweenActivitySetsRule extends BaseRule {
    type: 'MinGapsBetweenActivitySets';
    setA: { student?: string, subject?: string, teacher?: string };
    setB: { student?: string, subject?: string, teacher?: string };
    minGaps: number;
}

export interface MaxDaysBetweenActivitiesRule extends BaseRule {
    type: 'MaxDaysBetweenActivities';
    activityFilter: object;
    maxDays: number;
}
export interface ConsecutiveSplitClassesWithTimePrefRule extends BaseRule {
    type: 'ConsecutiveSplitClassesWithTimePref';
    studentGroup: string;
    subject: string;
    preferredSlots: ('Manha_Gemela' | 'Tarde_Gemela')[]; // <-- Corrigido
}



// --- Regras de Turma ---

export interface ForbidActivitiesInSlotsRule extends BaseRule {
    type: 'ForbidActivitiesInSlots';
    activityFilter: {
        student?: string;
        subject?: string;
        teacher?: string;
    };
    // Usaremos os números dos slots para simplificar a configuração
    forbiddenSlots: number[];
    // Geralmente 0 para uma proibição total, mas pode ser flexível
    maxOccupied: number;
}

export interface StudentsSetMaxHoursDailyRule extends BaseRule {
    type: 'StudentsSetMaxHoursDaily';
    studentGroup: string;
    maxHours: number;
    allowEmptyDays?: boolean; // O '?' indica que é opcional
}

export interface StudentsSetMaxGapsPerWeekRule extends BaseRule {
    type: 'StudentsSetMaxGapsPerWeek';
    studentGroup: string;
    maxGaps: number;
}

export interface StudentsSetIntervalMaxDaysRule extends BaseRule {
    type: 'StudentsSetIntervalMaxDaysPerWeek';
    studentGroup: string;
    intervalStartHour: string;
    intervalEndHour: string;
    maxDays: number;
}

// --- Adicione esta nova interface para a regra de início no segundo horário ---
export interface LimitEarlyStartsAtSecondHourRule extends BaseRule {
    type: 'LimitEarlyStartsAtSecondHour';
    studentGroup: string;
    maxBeginnings: number;
}


export interface ForceActivitiesToShiftRule extends BaseRule {
    type: 'ForceActivitiesToShift';
    activityFilter: {
        student?: string;
        subject?: string | string[];
        teacher?: string;
        tag?: string; // <<< PROPRIEDADE ADICIONADA AQUI
    };
    shift: 'Manha' | 'Tarde' | 'Noite';
}


export interface RequireMinActivitiesInSelectionRule extends BaseRule {
    type: 'RequireMinActivitiesInSelection';
    activityFilter: {
        student?: string;
        teacher?: string[] | string;
        tag?: string;
    };
    selectedSlots: number[]; // Usaremos os números dos slots para simplificar
    minToOccupy: number;
}


export interface CinemaRule extends BaseRule {
    type: 'CinemaRule';
    studentGroup: string;
    subject: string;
    lockInSlot?: number; // Para o parâmetro opcional 'travar'
}


export interface MinDaysBetweenActivitiesRule extends BaseRule {
    type: 'MinDaysBetweenActivities';
    studentGroup: string;
    subject: string;
    minDays: number;
}

export interface LimitEarlyStartsAtSecondHourRule extends BaseRule {
    type: 'LimitEarlyStartsAtSecondHour';
    studentGroup: string;
    maxBeginnings: number;
}

// Exemplo de uma regra de turma (baseado no seu código original)
export interface StudentsSetMinHoursDailyRule extends BaseRule {
    type: 'StudentsSetMinHoursDaily';
    studentGroup: string;
    minimumHoursDaily: number;
    allowEmptyDays: boolean;
}

export interface ForceActivityToEndDayRule extends BaseRule { type: 'ForceActivityToEndDay'; activityFilter: object; }
export interface StudentsSetMaxDaysPerWeekRule extends BaseRule { type: 'StudentsSetMaxDaysPerWeek'; studentGroup: string; maxDays: number; }
export interface StudentsSetActivityTagMinHoursDailyRule extends BaseRule { type: 'StudentsSetActivityTagMinHoursDaily'; studentGroup: string; tag: string; minHours: number; }


// --- Tipos de União Finais ---

// Por enquanto, podemos deixar LabRule como um tipo genérico
export type LabRule = BaseRule & { [key: string]: any };

// Crie uma união com todos os tipos de regras de curso
export type CourseRule =
    | NotOverlappingSubjectsRule
    | ConsecutiveSplitClassesRule
    | LockActivityInTimeSlotRule
    | TwoActivitiesSameDayRule
    | ConflictBetweenActivitySetsRule
    | MinGapsBetweenActivitySetsRule
    | MaxDaysBetweenActivitiesRule
    | ConsecutiveSplitClassesWithTimePrefRule
    | MakeActivitiesConsecutiveInPairsRule
    | GroupTwoSpecificActivitiesRule
    | SameStartingDayRule
    | PreferSingleActivityInSlotsRule
    | ActivitiesSameStartTimeRule
    | MakeActivitiesGeminatedRule
    | ForceSubjectsOnSameDayRule
    | ForceActivitiesToSpecificSlotsRule
    | ForceActivitiesToSpecificSlotsRule1
    | PrioritizeSubjectsAtEndOfDayRule
    | AlignDoubleClassesInNightShiftRule; // <<< ADICIONE ESTA LINHA






// Crie uma união com todos os tipos de regras de turma
export type ClassRule =
    | StudentsSetMinHoursDailyRule
    | MinDaysBetweenActivitiesRule
    | CinemaRule
    | RequireMinActivitiesInSelectionRule
    | ForceActivitiesToShiftRule
    | ForceActivityToEndDayRule
    | StudentsSetMaxDaysPerWeekRule
    | StudentsSetActivityTagMinHoursDailyRule
    | LimitEarlyStartsAtSecondHourRule
    | StudentsSetIntervalMaxDaysRule
    | StudentsSetMaxGapsPerWeekRule
    | StudentsSetMaxHoursDailyRule
    | ForbidActivitiesInSlotsRule
    | PreferActivitiesInSlotsRule
    | AvoidSingleLastClassRule
    | ForceCompactScheduleRule
    | PenalizeSingleClassAtEndOfMorningRule;




// Crie uma união com todos os tipos de regras de docente
export type TeacherRule =
    | TeacherMaxDaysRule
    | TeacherTimeMaskRule
    | MinGapsBetweenActivitiesForTeachersRule
    | TeacherPreferredTimeSlotsRule
    | TeacherIntervalMaxDaysPerWeekRule
    | TeacherComplexTimePreferenceRule
    | ConcentrateTeacherActivitiesByTagRule
    | GroupAndOrderSubjectActivitiesRule
    | TeacherMaxGapsPerWeekRule
    | TeacherMaxGapsPerDayRule
    | TeacherMinHoursDailyRule
    | TeacherMinRestingHoursRule
    | PreferActivitiesInSlotsRule
    | TeacherAvailabilityMaskRule
    | MinGapsBetweenCampusesRule
    | LimitTeacherToTwoShiftsRule
    | LimitTeacherIntradayGapRule;







// --- Estruturas de Configuração Principal ---


// Defina a estrutura do seu arquivo de configuração
export interface SemesterConfig {
    period: string;
    teacherRules?: TeacherRule[];
    courseRules?: RuleGroup<CourseRule>[]; // Array de grupos de regras de curso
    classRules?: RuleGroup<ClassRule>[];   // Array de grupos de regras de turma
    labRules?: RuleGroup<LabRule>[];       // Array de grupos de regras de laboratório
    subjectRules?: SubjectRule[];
    teacherMaxDaysPerWeek?: TeacherMaxDaysConfig; // A propriedade está aqui

    teacherMinRestingHoursDefault?: TeacherMinRestingHoursDefaultConfig;

    teacherWorkdayDefaults?: TeacherWorkdayDefaultsConfig;
}

export type SubjectRule = PrioritizeSubjectsAtEndOfDayRule; // Começa com a primeira



export interface RuleConfig {
    semesters: SemesterConfig[];
}


// Adicione esta nova export interface genérica junto com as outras
export interface RuleGroup<T> {
    groupName: string;
    rules: T[];
}


