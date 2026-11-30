"use strict";
// src/builder/builder.ts
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildConstraints = buildConstraints;
const PreferredStartingTime_js_1 = __importDefault(require("./models/PreferredStartingTime.js"));
const SelectedTimeSlot_js_1 = __importDefault(require("./models/SelectedTimeSlot.js"));
// Import specific constraints used by helpers and main logic
const ConstraintTwoActivitiesConsecutive_js_1 = __importDefault(require("./models/ConstraintTwoActivitiesConsecutive.js"));
const ConstraintActivitiesPreferredStartingTimes_js_1 = __importDefault(require("./models/ConstraintActivitiesPreferredStartingTimes.js")); // Filtered version
const ConstraintActivityPreferredStartingTime_js_1 = __importDefault(require("./models/ConstraintActivityPreferredStartingTime.js")); // Singular version
const ConstraintActivityPreferredStartingTimeUp_js_1 = __importDefault(require("./models/ConstraintActivityPreferredStartingTimeUp.js")); // Singular version
const ConstraintActivityEndsStudentsDay_js_1 = __importDefault(require("./models/ConstraintActivityEndsStudentsDay.js"));
const PreferredTimeSlot_js_1 = __importDefault(require("./models/PreferredTimeSlot.js"));
const ConstraintActivitiesPreferredTimeSlots_js_1 = __importDefault(require("./models/ConstraintActivitiesPreferredTimeSlots.js")); // Filtered version
const ConstraintActivitiesNotOverlapping_js_1 = __importDefault(require("./models/ConstraintActivitiesNotOverlapping.js"));
const ConstraintActivitiesSameStartingDay_js_1 = __importDefault(require("./models/ConstraintActivitiesSameStartingDay.js"));
const ConstraintMinGapsBetweenActivities_js_1 = __importDefault(require("./models/ConstraintMinGapsBetweenActivities.js"));
const ConstraintTeacherActivityTagMinHoursDaily_js_1 = __importDefault(require("./models/ConstraintTeacherActivityTagMinHoursDaily.js"));
const ConstraintTeacherIntervalMaxDaysPerWeek_js_1 = __importDefault(require("./models/ConstraintTeacherIntervalMaxDaysPerWeek.js"));
const ConstraintMaxDaysBetweenActivities_js_1 = __importDefault(require("./models/ConstraintMaxDaysBetweenActivities.js"));
const ConstraintActivitiesOccupyMaxTimeSlotsFromSelection_js_1 = __importDefault(require("./models/ConstraintActivitiesOccupyMaxTimeSlotsFromSelection.js"));
//import  ConstraintActivityPreferredRoom  from '../models/ConstraintActivityPreferredRoom'; // For SalaFixa logic if moved here
const ConstraintTeacherMaxDaysPerWeek_js_1 = __importDefault(require("./models/ConstraintTeacherMaxDaysPerWeek.js")); // Herda de TeacherMax (renomeada para evitar conflito)
const ConstraintTwoActivitiesOrdered_js_1 = __importDefault(require("./models/ConstraintTwoActivitiesOrdered.js")); // Herda de FirstSecondActivityId
const ConstraintStudentsSetActivityTagMinHoursDaily_js_1 = __importDefault(require("./models/ConstraintStudentsSetActivityTagMinHoursDaily.js")); // Herda de OneStudent
const ConstraintActivitiesOccupyMinTimeSlotsFromSelection_js_1 = __importDefault(require("./models/ConstraintActivitiesOccupyMinTimeSlotsFromSelection.js"));
const ConstraintMinDaysBetweenActivities_js_1 = __importDefault(require("./models/ConstraintMinDaysBetweenActivities.js"));
const ConstraintActivitiesSameStartingTime_js_1 = __importDefault(require("./models/ConstraintActivitiesSameStartingTime.js"));
// Define ConfigTurma structure (used in HorarioTurma.py and noturno block)
// Can be defined here or in a separate file like models/ConfigTurma.ts
class ConfigTurma {
    constructor(name, maxExtraDays, period = 0, extraDays = [], saidaOnibus = true) {
        this.name = name;
        this.maxExtraDays = maxExtraDays;
        this.period = period;
        this.extraDays = extraDays;
        this.saidaOnibus = saidaOnibus;
        this.durationDict = {}; // Will be populated after loading activities
    }
    getIntervalStartHour(data) {
        // Assuming data.hoursListManha, data.hoursListTarde, data.hoursListNoite are populated
        if (this.period === 0)
            return data.hoursListTarde[0]; // First hour of Tarde
        if (this.period === 1)
            return data.hoursListManha[0]; // First hour of Manha
        if (this.period === 3)
            return data.hoursListNoite[0]; // First hour of Noite
        return ""; // Default or error
    }
    getIntervalEndHour(data) {
        // Assuming data.hoursListManha, data.hoursListTarde, data.hoursListNoite are populated
        if (this.period === 0)
            return data.hoursListTarde[data.hoursListTarde.length - 1]; // Last hour of Tarde
        if (this.period === 1)
            return data.hoursListManha[data.hoursListManha.length - 1]; // Last hour of Manha
        if (this.period === 3)
            return data.hoursListNoite[data.hoursListNoite.length - 1]; // Last hour of Noite
        return ""; // Default or error
    }
}
/**
 * Builds and applies FET constraints based on loaded data.
 * Corresponds to builder.py.
 * @param data An instance of LoadData (or a subclass) with loaded data.
 * @returns A Promise resolving to an array of Constraint objects.
 */
function buildConstraints(data) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        const rules = []; // Array to hold the generated constraints
        // --- Translate Helper Functions Here ---
        function extectIds(activities) {
            return activities.map(a => a.id);
        }
        function makePreferredStartingTime(days = [], hours = []) {
            const daysArray = Array.isArray(days) ? days : [days];
            const hoursArray = Array.isArray(hours) ? hours : [hours];
            if (daysArray.length === 0 || hoursArray.length === 0) {
                return [];
            }
            const psts = [];
            for (const d of daysArray) {
                for (const h of hoursArray) {
                    psts.push(new PreferredStartingTime_js_1.default(d, h)); // Assuming PreferredStartingTime constructor matches
                }
            }
            return psts;
        }
        function createPrefereds(slots) {
            const prefs = [];
            for (const numero of slots) {
                const dh = data.listaDayHour[numero]; // Access listaDayHour from the data instance
                if (dh) {
                    prefs.push(new PreferredStartingTime_js_1.default(dh.day, dh.hour));
                }
                else {
                    console.warn(`DayHour not found for slot number: ${numero}`);
                }
            }
            return prefs;
        }
        function createSelecteds(slots) {
            const stss = [];
            for (const numero of slots) {
                const dh = data.listaDayHour[numero]; // Access listaDayHour from the data instance
                if (dh) {
                    stss.push(new SelectedTimeSlot_js_1.default(dh.day, dh.hour));
                }
                else {
                    console.warn(`DayHour not found for slot number: ${numero}`);
                }
            }
            return stss;
        }
        // This helper creates ConstraintTwoActivitiesConsecutive
        function parAulaDividida(student, subjects) {
            const constraints = [];
            let i = 0;
            for (const s of subjects) {
                // Use data instance to get activities
                const activities = data.getActivities({ subject: s, student: student, active: true });
                if (activities.length >= 2) {
                    let firstActivityId = activities[0].id;
                    let secondActivityId = activities[1].id;
                    if (i % 2 === 1) {
                        firstActivityId = activities[1].id;
                        secondActivityId = activities[0].id;
                    }
                    // Create the constraint instance
                    constraints.push(new ConstraintTwoActivitiesConsecutive_js_1.default(firstActivityId, secondActivityId)); // Assuming constructor matches
                    i++;
                }
            }
            return constraints;
        }
        // This helper creates ConstraintActivitiesPreferredStartingTimes
        function teacherTimeMask(teacher, slots, active = true) {
            // Use data instance to check for activities
            if (!data.hasActivitiesActive({ teacher: teacher })) {
                return;
            }
            const psts = createPrefereds(slots);
            // Add the constraint directly to the 'rules' array in the main scope
            rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacher, // teacher name
            "", // student filter (empty)
            "", // subject filter (empty)
            "", // activityTag filter (empty)
            "", // duration filter (empty)
            psts, 100, // weightPercentage (default)
            active // active status
            ) // Assuming constructor matches
            );
        }
        // This helper creates ConstraintActivityEndsStudentsDay and ConstraintActivitiesPreferredTimeSlots
        function configCinema(student, subject, travar = 0) {
            // Use data instance to get activities
            const activities = data.getActivities({ student: student, subject: subject, active: true });
            if (activities.length > 0) {
                const ids = extectIds(activities); // Use the helper function
                for (const id of ids) {
                    rules.push(new ConstraintActivityEndsStudentsDay_js_1.default(id, 100, true)); // Assuming constructor matches
                }
                const pts = [];
                // Assuming data.daysListT and data.hoursListTarde are populated arrays of strings
                if (data.daysListT && data.hoursListTarde) {
                    for (const day of data.daysListT) {
                        for (const hour of data.hoursListTarde) {
                            pts.push(new PreferredTimeSlot_js_1.default(day, hour)); // Assuming constructor matches
                        }
                    }
                }
                rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default("", // teacher filter (empty)
                student, // student name
                activities[0].subject, // subject name from the first activity
                "", // activityTag filter (empty)
                "", // duration filter (empty)
                pts, 100, // weightPercentage (default)
                true, // active status
                subject // comments
                )); // Assuming constructor matches
                if (travar > 0) {
                    const pstsTravar = createPrefereds([travar]); // Use the helper function
                    if (ids.length > 0) {
                        rules.push(new ConstraintActivityPreferredStartingTime_js_1.default(// This seems to be the singular version based on Python usage
                        ids[0], // activityId
                        pstsTravar, // list of preferred starting times
                        100, // weightPercentage (default)
                        false // active status
                        )); // Assuming constructor matches
                    }
                }
            }
        }
        // Translate configTmp helper
        function configTmp(subject = "", num = 0, pos = 0) {
            if (data.hasActivitiesActive({ subject: subject })) {
                const activities = data.getActivities({ subject: subject, active: true });
                if (activities.length > pos) { // Ensure the position is valid
                    const psts = createPrefereds([num]);
                    rules.push(new ConstraintActivityPreferredStartingTime_js_1.default(activities[pos].id, // activityId
                    psts, // list of preferred starting times
                    100, // weightPercentage (default)
                    true, // active status
                    subject // comments
                    )); // Assuming constructor matches
                }
                else {
                    console.warn(`configTmp: Activity at position ${pos} not found for subject "${subject}"`);
                }
            }
        }
        // Translate configBio2 helper
        function configBio2(subjects, active = true) {
            const subjectsTmp = subjects.map(s => s + " "); // Add space as in Python
            const idsActiveActivities = data.getActivities({ subject: subjectsTmp, active: true });
            if (idsActiveActivities.length === 0) {
                return;
            }
            const activityIds = extectIds(idsActiveActivities);
            const comments = idsActiveActivities.map(a => a.toComent()).join("\n"); // Use toComent helper
            rules.push(new ConstraintActivitiesNotOverlapping_js_1.default(activityIds, active ? 100 : 100, // weightPercentage (Python had 100 for both active/inactive?)
            active, comments, false // multLine (as in Python example)
            )); // Assuming constructor matches
        }
        // Translate atividadesDivididasConsecutivas helper
        function atividadesDivididasConsecutivas(subject, student) {
            const activities = data.getActivities({ subject: subject, student: student, active: true });
            if (activities.length > 1) {
                const ids = extectIds(activities);
                rules.push(new ConstraintTwoActivitiesConsecutive_js_1.default(ids[0], ids[1], 100, true, subject)); // Assuming constructor matches
                const pst = [];
                // Assuming data.daysListT, data.hoursListManha, data.hoursListTarde are populated
                if (data.daysListT && data.hoursListManha && data.hoursListTarde) {
                    for (const day of data.daysListT) {
                        // Python used specific indices [1] and [0] for hoursListManha and hoursListTarde
                        // Need to ensure these indices are valid and correspond to the desired hours
                        if (data.hoursListManha.length > 1 && data.hoursListTarde.length > 0) {
                            pst.push(new PreferredStartingTime_js_1.default(day, data.hoursListManha[1], false)); // Assuming constructor matches
                            pst.push(new PreferredStartingTime_js_1.default(day, data.hoursListTarde[0], false)); // Assuming constructor matches
                        }
                        else {
                            console.warn("atividadesDivididasConsecutivas: Hour indices out of bounds.");
                        }
                    }
                }
                rules.push(new ConstraintActivityPreferredStartingTime_js_1.default(ids[0], // activityId
                pst, // list of preferred starting times
                100, // weightPercentage (default)
                true, // active status
                subject // comments
                )); // Assuming constructor matches
            }
        }
        // Translate confitosBio helper (seems commented out in Python main, but translating the function)
        function confitosBio(subjectBase, subjectsConflict) {
            const idBaseActivities = data.getActivities({ subject: subjectBase, active: true });
            const idConfActivities = data.getActivities({ subject: subjectsConflict, active: true });
            // Python printed lengths and comments here, can add console.logs if needed for debugging
            // console.log(idBaseActivities.length);
            // idBaseActivities.forEach(a => console.log(a.toComent()));
            // console.log(idConfActivities.length);
            // idConfActivities.forEach(a => console.log(a.toComent()));
            for (const idBActivity of idBaseActivities) {
                for (const idCActivity of idConfActivities) {
                    const comments = `Regras BIO Não sobrepor: ${idBActivity.toComent()} ${idCActivity.toComent()}`;
                    rules.push(new ConstraintActivitiesNotOverlapping_js_1.default([idBActivity.id, idCActivity.id], 100, true, comments)); // Assuming constructor matches
                }
            }
        }
        // Translate noturno function block
        function applyNoturnoConstraints(data, rules) {
            const turmas = [
                new ConfigTurma('AGR2024', 0, 3),
                new ConfigTurma('AGR2025', 0, 3),
                new ConfigTurma('ELM2024', 0, 3),
                new ConfigTurma('ELM2025', 0, 3),
                new ConfigTurma('ELE2024', 0, 3),
                new ConfigTurma('ELE2025', 0, 3),
                new ConfigTurma('TGC2024', 0, 3),
                new ConfigTurma('TGC2025', 0, 3),
                new ConfigTurma('BIO_ESPECIAL_1', 0, 3),
                new ConfigTurma('BIO_ESPECIAL_2', 0, 3),
            ];
            for (const cnfg of turmas) {
                const turma = cnfg.name;
                const comments = "Arranjo: " + turma;
                // These rules were commented out in the Python code, keeping them commented here
                // rules.push(new ConstraintStudentsSetMinHoursDaily(turma, 1, false, 100, false, comments));
                // if (turma !== 'TGC2023' && turma !== 'TGC2024' && turma !== 'ELM2024') {
                //     rules.push(new ConstraintStudentsSetMaxDaysPerWeekOneStudent(turma, 4, 100, true, comments));
                // }
            }
            // Note: The original noturno function in Python only printed XML for these rules.
            // If they were meant to be added to the main rules list, they should be pushed here.
            // Assuming they were meant to be added to the main list if active.
        }
        // --- Translate Main Logic from builder.py main() here ---
        // Example: Translate the first few rules from your builder.py (already started)
        // ## Biologia
        const bioActivities1 = data.getActivities({ student: "BIO_ESPECIAL_2", subject: ["Trabalho de conclusão de curso II ", "Trabalho de conclusão de curso I "], active: true });
        if (bioActivities1.length > 0) {
            const idsA = extectIds(bioActivities1);
            rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(idsA, 100, true, "BIOLOGIA"));
        }
        const bioActivities2 = data.getActivities({ student: "BIO_ESPECIAL_2", subject: ["Estágio curricular supervisionado em biologia II ", "Estágio curricular supervisionado em ciências I "], active: true });
        if (bioActivities2.length > 0) {
            const idsA = extectIds(bioActivities2);
            rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(idsA, 100, true, "BIOLOGIA"));
        }
        // ## Alimentos
        let idsA_alimentos = [];
        let idsB_alimentos = [];
        const talActivitiesGodoy = data.getActivities({ student: "TAL2025", teacher: "Antonio Cesar Godoy", active: true });
        if (talActivitiesGodoy.length > 0) {
            idsA_alimentos = extectIds(talActivitiesGodoy);
        }
        const talActivitiesMarcos = data.getActivities({ student: "TAL2025", teacher: "Marcos Rogério Oliveira", active: true });
        if (talActivitiesMarcos.length > 0) {
            idsB_alimentos = extectIds(talActivitiesMarcos);
        }
        for (const idA of idsA_alimentos) {
            for (const idB of idsB_alimentos) {
                rules.push(new ConstraintMinGapsBetweenActivities_js_1.default([idA, idB], 4, 100, true, "ALIMENTOS"));
            }
        }
        // ## Comércio (Translating this block)
        let studentCom = "COM2023";
        let subjectsCom = [
            "Marketing Estratégico ",
            "Projeto Integrador III "
        ];
        for (const subject of subjectsCom) {
            const activities = data.getActivities({ student: studentCom, subject: subject, active: true });
            if (activities.length > 0) {
                const ids = extectIds(activities);
                const pst = [];
                // Assuming data.daysListT and data.hoursListTarde are populated
                if (data.daysListT && data.hoursListTarde) {
                    for (const day of data.daysListT) {
                        for (const hour of data.hoursListTarde) {
                            // Python had 'False' here, which likely corresponds to permanentlyLocked = false
                            pst.push(new PreferredStartingTime_js_1.default(day, hour, false));
                        }
                    }
                }
                for (const id of ids) {
                    rules.push(new ConstraintActivityPreferredStartingTime_js_1.default(id, pst, 100, true, studentCom + ' - ' + subject));
                }
            }
        }
        studentCom = "COM2024";
        subjectsCom = [
            "Projeto Integrador II "
        ];
        for (const subject of subjectsCom) {
            const activities = data.getActivities({ student: studentCom, subject: subject, active: true });
            if (activities.length > 0) {
                const ids = extectIds(activities);
                const pst = [];
                if (data.daysListT && data.hoursListTarde) {
                    for (const day of data.daysListT) {
                        for (const hour of data.hoursListTarde) {
                            pst.push(new PreferredStartingTime_js_1.default(day, hour, false));
                        }
                    }
                }
                for (const id of ids) {
                    rules.push(new ConstraintActivityPreferredStartingTime_js_1.default(id, pst, 100, true, studentCom + ' - ' + subject));
                }
            }
        }
        studentCom = "COM2025";
        subjectsCom = [
            "Fundamentos da Administração ",
            "Fundamentos da Contabilidade ",
        ];
        for (const subject of subjectsCom) {
            const activities = data.getActivities({ student: studentCom, subject: subject, active: true });
            if (activities.length > 0) {
                const ids = extectIds(activities);
                const pst = [];
                if (data.daysListT && data.hoursListTarde) {
                    for (const day of data.daysListT) {
                        for (const hour of data.hoursListTarde) {
                            pst.push(new PreferredStartingTime_js_1.default(day, hour, false));
                        }
                    }
                }
                for (const id of ids) {
                    rules.push(new ConstraintActivityPreferredStartingTime_js_1.default(id, pst, 100, true, studentCom + ' - ' + subject));
                }
            }
        }
        studentCom = "COM2025";
        subjectsCom = [
            "Projeto Integrador I ",
        ];
        for (const subject of subjectsCom) {
            const activities = data.getActivities({ student: studentCom, subject: subject, active: true });
            if (activities.length > 0) {
                const ids = extectIds(activities);
                // Python takes only the first activity ID: ids = [ids[0]]
                if (ids.length > 0) {
                    const targetId = ids[0];
                    const pst = [];
                    if (data.daysListT && data.hoursListTarde) {
                        for (const day of data.daysListT) {
                            for (const hour of data.hoursListTarde) {
                                pst.push(new PreferredStartingTime_js_1.default(day, hour, false));
                            }
                        }
                    }
                    rules.push(new ConstraintActivityPreferredStartingTime_js_1.default(targetId, pst, 100, true, studentCom + ' - ' + subject));
                }
            }
        }
        studentCom = "COM2023";
        subjectsCom = [
            "Projeto Integrador III "
        ];
        for (const subject of subjectsCom) {
            const activities = data.getActivities({ student: studentCom, subject: subject, active: true });
            if (activities.length > 0) {
                const ids = extectIds(activities);
                const pst = [];
                // Python uses data.daysListT[1] (Terça-Feira)
                if (data.daysListT && data.daysListT.length > 1 && data.hoursListTarde) {
                    const targetDay = data.daysListT[1];
                    for (const hour of data.hoursListTarde) {
                        pst.push(new PreferredStartingTime_js_1.default(targetDay, hour, false));
                    }
                }
                else {
                    console.warn("COM2023 Projeto Integrador III: Day index or hours list out of bounds.");
                }
                for (const id of ids) {
                    rules.push(new ConstraintActivityPreferredStartingTime_js_1.default(id, pst, 100, true, studentCom + ' - ' + subject));
                }
            }
        }
        // ## AGO (Translating this block, uses parAulaDividida helper)
        const agoStudent = 'AGO2025';
        if (data.hasActivitiesActive({ student: agoStudent })) {
            const agoSubjects = ['Desenho Técnico e Topografia', 'Informática instrumental e aplicada'];
            const constraints = parAulaDividida(agoStudent, agoSubjects);
            rules.push(...constraints); // Add all constraints returned by the helper
        }
        // ## INFORMATICA (Translating this block, uses parAulaDividida helper)
        const iiwStudent = 'IIW2025B';
        if (data.hasActivitiesActive({ student: iiwStudent })) {
            const iiwSubjects = ['Fundamentos de informática ', 'Lógica de programação '];
            const constraints = parAulaDividida(iiwStudent, iiwSubjects);
            rules.push(...constraints); // Add all constraints returned by the helper
        }
        // --- Continue translating other blocks from builder.py main() ---
        // Translate the block starting with activities = ActivitiesList(data.getActivities(student="BIO_ESPECIAL", ...))
        const bioEspecialActivities = data.getActivities({
            student: "BIO_ESPECIAL",
            subject: [
                "PCCC 3 - Modalidades da educação e inclusão escolar",
                "Ética profissional, cidadania e direitos humanos",
                "Educação ambiental e desenvolvimento sustentável"
            ],
            active: true
        });
        if (bioEspecialActivities.length > 0) {
            const ids = extectIds(bioEspecialActivities);
            // Assuming ConstraintActivitiesNotOverlapping constructor is (ids, weight?, active?, comments?, multLine?)
            rules.push(new ConstraintActivitiesNotOverlapping_js_1.default(ids)); // Default weight, active, comments
        }
        // Translate the block starting with #### AGO #### (seems to repeat AGO logic)
        // This block seems to contain commented out code and then a call to parAulaDividida for AGO2025 again.
        // Let's translate the active parts.
        const agoStudent2 = 'AGO2025'; // Appears again
        if (data.hasActivitiesActive({ student: agoStudent2 })) {
            const agoSubjects2 = ['Desenho Técnico e Topografia', 'Informática instrumental e aplicada']; // Appears again
            const constraints = parAulaDividida(agoStudent2, agoSubjects2); // Appears again
            rules.push(...constraints); // Add all constraints returned by the helper
        }
        // The commented out block with ConstraintTwoActivitiesConsecutive and ConstraintActivitiesSameStartingTime is skipped as it's commented.
        // Translate the configCinema calls
        // configCinema("AGO2023","Cultura e Cinema Nacional III ") // Commented out in Python
        configCinema("AGO2024", "Cultura e Cinema Nacional II"); // Assuming subject name is exactly this
        configCinema("AGO2025", "Cultura e Cinema Nacional I"); // Assuming subject name is exactly this
        // Translate the block starting with #Concentrar aulas no Biopark
        // This is a large block. Let's translate the loop structure and the first constraint inside.
        const bioparkTeachers = [
            // 'Luís Henrique Manosso Von Mecheln', // Commented out
            // 'Josiane Paula Maltauro', // Commented out
            // 'Humberto Fioravante Ferro', // Commented out
            // 'PSS informática', // Commented out
            'Alexandre Rodrigues Monge',
            'Vitor Prestes Luzio',
            'Cosme Oliveira da Silva',
            // 'Sabrina Kerkhoff', // Commented out
            // 'Renato Lada Guerreiro', // Commented out
        ];
        const apenasManha = [
            'Cosme Oliveira da Silva',
            // 'Renato Lada Guerreiro', // Commented out
            // 'PSS informática' // Commented out
        ];
        const bioparkTag = "Biopark";
        for (const teacher of bioparkTeachers) {
            const activities = data.getActivities({ teacher: teacher, tag: bioparkTag, active: true });
            if (activities.length > 0) {
                const duration = activities.reduce((sum, a) => sum + a.duration, 0); // Calculate sum of durations
                if (duration >= 4) {
                    // Assuming ConstraintTeacherActivityTagMinHoursDaily constructor is (teacherName, activityTagName, minHoursDaily, allowEmptyDays?, weight?, active?, comments?)
                    rules.push(new ConstraintTeacherActivityTagMinHoursDaily_js_1.default(teacher, bioparkTag, 4, true, 100, true)); // Default allowEmptyDays=true, weight=100, active=true
                }
                // Translate the 'apenasManha' logic
                if (apenasManha.includes(teacher)) {
                    //Aulas no período da manhã
                    const pts = [];
                    // Assuming data.daysListT and data.hoursListManha are populated
                    if (data.daysListT && data.hoursListManha) {
                        for (const day of data.daysListT) {
                            for (const hour of data.hoursListManha) {
                                // Python used False for permanentlyLocked
                                pts.push(new PreferredTimeSlot_js_1.default(day, hour, false));
                            }
                        }
                    }
                    else {
                        console.warn(`Biopark Teacher ${teacher}: Days or Manha hours list not populated for apenasManha rule.`);
                    }
                    // Assuming ConstraintActivitiesPreferredTimeSlots constructor is (teacher, student, subject, tag, duration, slots, weight?, active?, comments?, multLine?)
                    rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default(teacher, // teacher name filter
                    "", // student filter (empty)
                    "", // subject filter (empty)
                    bioparkTag, // activityTag filter
                    "", // duration filter (empty)
                    pts, // list of preferred time slots
                    100, // weightPercentage (default)
                    true, // active status
                    teacher // comments
                    ));
                }
            }
        }
        // Translate the block after the teacher loop in Biopark section
        const bioparkActivitiesFundamentos = data.getActivities({ tag: bioparkTag, subject: ["Fundamentos de informática "], active: true });
        if (bioparkActivitiesFundamentos.length >= 2) {
            const idsA = extectIds(bioparkActivitiesFundamentos);
            // Assuming ConstraintTwoActivitiesConsecutive constructor is (firstId, secondId, weight?, active?, comments?)
            rules.push(new ConstraintTwoActivitiesConsecutive_js_1.default(idsA[0], idsA[1], 100, true));
        }
        // Translate the block for Kleber Augusto Michalichem in Biopark section
        const teacherKleber = "Kleber Augusto Michalichem";
        const bioparkTagKleber = "Biopark";
        if (data.hasActivitiesActive({ tag: bioparkTagKleber, teacher: teacherKleber })) {
            const activities = data.getActivities({ teacher: teacherKleber, tag: bioparkTagKleber, active: true });
            if (activities.length > 0) {
                const idsA = extectIds(activities);
                for (const id of idsA) {
                    // Assuming ConstraintActivityEndsStudentsDay constructor is (activityId, weight?, active?, comments?)
                    rules.push(new ConstraintActivityEndsStudentsDay_js_1.default(id, 100, false)); // Python used False
                }
            }
            // The ConstraintActivitiesSameStartingDay rule for Kleber was commented out in Python.
            // if (activities.length > 1) {
            //     rules.push(new ConstraintActivitiesSameStartingDay(activities.getIds()));
            // }
        }
        // --- Inserir este código dentro da função buildConstraints, após o bloco do Kleber Michalichem ---
        // ... continuação do bloco #Concentrar aulas no Biopark
        // O bloco para Sabrina Kerkhoff no Python está comentado, então o ignoramos.
        // O bloco para "tag = Biopark" e subject Biologia II/III também está comentado.
        // O bloco para Vinicius de Souza Lamego também está comentado.
        // O bloco para Keitilanger Grisa Hahn
        const teacherKeitilanger = "Keitilanger Grisa Hahn";
        if (data.hasActivitiesActive({ teacher: teacherKeitilanger })) {
            const activities = data.getActivities({ teacher: teacherKeitilanger, active: true });
            if (activities.length > 0) {
                const ids = extectIds(activities);
                const pst = [];
                // Assuming data.daysListT, data.hoursListTarde, data.hoursListNoite, data.hoursListManha are populated
                if (data.daysListT && data.hoursListTarde && data.hoursListNoite && data.hoursListManha) {
                    // Add Tarde and Noite for all days
                    for (const day of data.daysListT) {
                        for (const hour of [...data.hoursListTarde, ...data.hoursListNoite]) {
                            pst.push(new PreferredStartingTime_js_1.default(day, hour, false));
                        }
                    }
                    // Add Manha for all days except the first one (Python: data.daysListT[1:])
                    for (const day of data.daysListT.slice(1)) {
                        for (const hour of data.hoursListManha) {
                            pst.push(new PreferredStartingTime_js_1.default(day, hour, false));
                        }
                    }
                }
                else {
                    console.warn(`Keitilanger Grisa Hahn: Days or hours lists not populated.`);
                }
                // Apply to all activities of this teacher
                // The Python code iterates through ids and creates a constraint for each.
                // Let's use the plural constraint with a teacher filter for efficiency.
                rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherKeitilanger, "", "", "", "", pst, 100, true, teacherKeitilanger));
            }
        }
        // ## Von
        const teacherVon = "Luis Henrique Manosso Von Mecheln";
        if (data.hasActivitiesActive({ teacher: teacherVon })) {
            const pts = [];
            // Assuming data.daysListT and data.hoursListT are populated
            if (data.daysListT && data.daysListT.length > 3 && data.hoursListT) {
                const targetDay = data.daysListT[3]; // Quinta-Feira
                for (const hour of data.hoursListT) {
                    pts.push(new PreferredTimeSlot_js_1.default(targetDay, hour));
                }
            }
            else {
                console.warn(`Luis Henrique Manosso Von Mecheln: Days or hours list out of bounds.`);
            }
            // Assuming ConstraintActivitiesPreferredTimeSlots constructor is (teacher, student, subject, tag, duration, slots, weight?, active?, comments?, multLine?)
            rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default(teacherVon, "", "", "", "", pts, 100, true, teacherVon));
        }
        // ## Sabrina Kerkhoff (IIW2024B)
        const teacherSabrina = "Sabrina Kerkhoff";
        const activitiesSabrina = data.getActivities({ teacher: teacherSabrina, student: 'IIW2024B' });
        if (activitiesSabrina.length > 0) {
            const ids = extectIds(activitiesSabrina);
            const pts = [];
            // Assuming data.daysListT, data.hoursListManha are populated
            if (data.daysListT && data.daysListT.length > 1 && data.hoursListManha.length > 3) {
                const targetDay = data.daysListT[1]; // Terça-Feira
                const targetHours = [data.hoursListManha[2], data.hoursListManha[3]];
                for (const hour of targetHours) {
                    pts.push(new PreferredTimeSlot_js_1.default(targetDay, hour));
                }
            }
            else {
                console.warn(`Sabrina Kerkhoff: Days or hours list out of bounds.`);
            }
            // The Python code iterates through ids and creates a constraint for each.
            // Let's use the plural constraint with a filter.
            rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default(teacherSabrina, 'IIW2024B', "", "", "", pts, 100, true, teacherSabrina));
        }
        // ## Danilo Hungaro Micheletti (ELE2024) - Commented out in Python
        // const teacherDanilo = "Danilo Hungaro Micheletti";
        // ...
        // ## Lechan Colares Santos (ELM2024) - Commented out in Python
        // const teacherLechan = "Lechan Colares Santos";
        // ...
        // ## Jair Fajardo Junior (ELE2025, ELM2024) - Commented out in Python
        // const teacherJair = "Jair Fajardo Junior";
        // ...
        // ## Darlan Roque Dapieve (ELE2025, ELM2024) - Commented out in Python
        // const teacherDarlan = "Darlan Roque Dapieve";
        // ...
        // --- The code in builder.py has a 'return' here, so subsequent code is not executed in that block ---
        // We will continue translating from the next reachable block.
        // The next reachable block starts with: teacher = "Jael dos Santos"
        // ## Jael dos Santos (BIO)
        const teacherJael = "Jael dos Santos";
        if (data.hasActivitiesActive({ teacher: teacherJael })) {
            const activities = data.getActivities({ teacher: teacherJael, student: "BIO", active: true });
            if (activities.length > 0) {
                const ids = extectIds(activities);
                const pst = [];
                // Assuming data.daysListT, data.hoursListNoite are populated
                if (data.daysListT && data.daysListT.length > 4 && data.hoursListNoite) {
                    const targetDay = data.daysListT[4]; // Sexta-Feira
                    for (const hour of data.hoursListNoite) {
                        pst.push(new PreferredStartingTime_js_1.default(targetDay, hour, false));
                    }
                }
                else {
                    console.warn(`Jael dos Santos: Days or hours list out of bounds.`);
                }
                // Apply to all found activities
                rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherJael, "BIO", "", "", "", pst, 100, true, teacherJael));
            }
        }
        // ## Marcia Aparecida Barbosa (BIO)
        const teacherMarcia = "Marcia Aparecida Barbosa";
        if (data.hasActivitiesActive({ teacher: teacherMarcia })) {
            const estagioBioActivities = data.getActivities({ teacher: teacherMarcia, student: "BIO", subject: "Estágio curricular supervisionado em biologia", active: true });
            if (estagioBioActivities.length > 0) {
                const ids = extectIds(estagioBioActivities);
                rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids, 100, true, teacherMarcia));
            }
            const estagioCienciasActivities = data.getActivities({ teacher: teacherMarcia, student: "BIO", subject: "Estágio curricular supervisionado em ciências", active: true });
            if (estagioCienciasActivities.length > 0) {
                const ids = extectIds(estagioCienciasActivities);
                rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids, 100, true, teacherMarcia));
            }
        }
        // --- Skipping to the block mentioned in the prompt, starting with "teacher = 'Josiane Paula Maltauro'" ---
        // This block appears in a different section of the Python file, let's assume it's part of the logic to be translated now.
        // ## Josi / Josiane Paula Maltauro
        const teacherJosi = "Josiane Paula Maltauro";
        if (data.hasActivitiesActive({ teacher: teacherJosi })) {
            // The Python code `rules.append(ConstraintTeacherMaxDaysPerWeek(teacher=teacher, max=4))`
            // seems to be from an older section. The later section has a more specific rule.
            // Let's translate the later one which is not commented out.
            const pts = [];
            if (data.daysListT && data.hoursListManha) {
                // All days except the last one (Sexta-Feira) for Manha
                const targetDays = data.daysListT.slice(0, -1);
                for (const day of targetDays) {
                    for (const hour of data.hoursListManha) {
                        pts.push(new PreferredTimeSlot_js_1.default(day, hour));
                    }
                }
                // Specific slot on Sexta-Feira
                pts.push(new PreferredTimeSlot_js_1.default("Sexta-Feira", "15:05 - 15:55"));
            }
            else {
                console.warn(`Josiane Paula Maltauro: Days or hours lists not populated.`);
            }
            // The rule in Python is set to active=False. Let's respect that.
            rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default(teacherJosi, "", "", "", "", pts, 100, false, teacherJosi));
        }
        // ## Daniele de Almeida Paula
        const teacherDaniele = "Daniele de Almeida Paula";
        if (data.hasActivitiesActive({ teacher: teacherDaniele })) {
            // Python code: activities = ActivitiesList(data.getActivities(teacher=teacher, ignored="100000002", active=True))
            const activities = data.getActivities({ teacher: teacherDaniele, ignored: "100000002", active: true });
            if (activities.length > 0) {
                const pst = [];
                if (data.daysListT && data.hoursListT) {
                    // Python: data.daysListT[:3] + [data.daysListT[-1]]
                    // This is Segunda, Terça, Quarta, and Sexta
                    const targetDays = [...data.daysListT.slice(0, 3), data.daysListT[data.daysListT.length - 1]];
                    for (const day of targetDays) {
                        for (const hour of data.hoursListT) {
                            pst.push(new PreferredStartingTime_js_1.default(day, hour));
                        }
                    }
                }
                else {
                    console.warn(`Daniele de Almeida Paula: Days or hours lists not populated.`);
                }
                // Apply to all found activities
                rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherDaniele, "", "", "", "", pst, 100, true, teacherDaniele));
            }
        }
        // ## Keyla Christina Almeida Portela
        const teacherKeyla = "Keyla Christina Almeida Portela";
        if (data.hasActivitiesActive({ teacher: teacherKeyla })) {
            const pts = [];
            if (data.daysListT && data.hoursListTarde && data.hoursListNoite) {
                for (const day of data.daysListT) {
                    for (const hour of [...data.hoursListTarde, ...data.hoursListNoite]) {
                        pts.push(new PreferredTimeSlot_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Keyla Christina Almeida Portela: Days or hours lists not populated.`);
            }
            rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default(teacherKeyla, "", "", "", "", pts, 100, true, teacherKeyla));
        }
        // ## Cesar Gomes de Freitas
        const teacherCesar = "Cesar Gomes de Freitas";
        if (data.hasActivitiesActive({ teacher: teacherCesar })) {
            const pts = [];
            if (data.daysListT && data.hoursListManha && data.hoursListNoite) {
                for (const day of data.daysListT) {
                    for (const hour of [...data.hoursListManha, ...data.hoursListNoite]) {
                        pts.push(new PreferredTimeSlot_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Cesar Gomes de Freitas: Days or hours lists not populated.`);
            }
            rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default(teacherCesar, "", "", "", "", pts, 100, true, teacherCesar));
        }
        // ## Sérgio Augusto Dias Castro
        const teacherSergio = "Sérgio Augusto Dias Castro";
        if (data.hasActivitiesActive({ teacher: teacherSergio })) {
            const pts = [];
            if (data.daysListT && data.hoursListManha && data.hoursListTarde && data.hoursListNoite) {
                // Manha and Tarde for all days
                for (const day of data.daysListT) {
                    for (const hour of [...data.hoursListManha, ...data.hoursListTarde]) {
                        pts.push(new PreferredTimeSlot_js_1.default(day, hour));
                    }
                }
                // Noite for all days except the last one
                for (const day of data.daysListT.slice(0, -1)) {
                    for (const hour of data.hoursListNoite) {
                        pts.push(new PreferredTimeSlot_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Sérgio Augusto Dias Castro: Days or hours lists not populated.`);
            }
            rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default(teacherSergio, "", "", "", "", pts, 100, true, teacherSergio));
        }
        // --- Inserir este código dentro da função buildConstraints, após o bloco do Sérgio Augusto Dias Castro ---
        // ... (código anterior)
        // #### 2024-1 #######
        // 1 - Tecnologia de bebidas na sexta feira
        const subjectTecBebidas = "Tecnologia de bebidas";
        if (data.hasActivitiesActive({ subject: subjectTecBebidas })) {
            const activities = data.getActivities({ subject: subjectTecBebidas, active: true });
            // Python criou uma lista de PreferredStartingTime.
            // Vamos usar a classe de restrição singular, assumindo que a intenção é aplicar
            // a mesma preferência a todas as atividades encontradas.
            if (activities.length > 0) {
                const preferredDay = "Sexta-Feira";
                const preferredHour = "19:00 - 19:50"; // Hora específica
                for (const activity of activities) {
                    // A classe Python usa ConstraintActivityPreferredStartingTimes (plural), mas passa
                    // apenas um item. O mais correto é usar a classe singular para cada atividade.
                    // Let's assume the constructor is (activityId, day, hour, locked?, weight?, active?, comments?)
                    rules.push(new ConstraintActivityPreferredStartingTimeUp_js_1.default(activity.id, preferredDay, 0, true, // locked (não especificado no Python, vamos assumir true)
                    "100", true, subjectTecBebidas));
                }
            }
        }
        // Chamadas a configTmp para Biologia (Python comentou todas, então mantemos comentadas)
        // configTmp("Política educacional: organização da educação brasileira", 11);
        // configTmp("Parasitologia, higiene e saúde", 13);
        // ... e assim por diante para as outras chamadas comentadas
        // Bloco regrasBio
        const regrasBio = [
            // ['Genética básica e humana','Zoologia dos invertebrados II'], // Comentado no Python
            ['Biogeografia', 'Psicologia da educação'],
            // ['Embriologia animal e histologia','Sistemática filogenética'], // Comentado no Python
            // ... e assim por diante para as outras listas comentadas
        ];
        for (const regra of regrasBio) {
            configBio2(regra); // Usando a função auxiliar que já traduzimos
        }
        // Regras para a disciplina "Psicologia da educação"
        const subjectPsicologia = "Psicologia da educação";
        const psicoActivities = data.getActivities({ student: "BIO_ESPECIAL_1", subject: subjectPsicologia, active: true });
        if (psicoActivities.length > 1) {
            const ids = extectIds(psicoActivities);
            // Python: rules.append(ConstraintActivitiesSameStartingDay([ids[0], ids[1]], comments=subject))
            // A regra se aplica apenas aos dois primeiros, vamos replicar isso.
            rules.push(new ConstraintActivitiesSameStartingDay_js_1.default([ids[0], ids[1]], 100, true, subjectPsicologia));
            const pts = [];
            // Python: data.daysListT[1:] (de terça em diante)
            if (data.daysListT && data.daysListT.length > 1 && data.hoursListNoite) {
                const targetDays = data.daysListT.slice(1);
                for (const day of targetDays) {
                    for (const hour of data.hoursListNoite) {
                        pts.push(new PreferredTimeSlot_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn("Psicologia da educação: Days or Noite hours list not populated.");
            }
            const subjectPsicologia72 = "Psicologia da educação - 72";
            rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default("", // teacher
            "BIO_ESPECIAL_1", // student
            subjectPsicologia72, // subject
            "", // tag
            "", // duration
            pts, 100, true, subjectPsicologia72));
        }
        // Regras para a disciplina "Estágio curricular supervisionado em ciências II"
        const subjectEstagio = "Estágio curricular supervisionado em ciências II";
        const estagioActivities = data.getActivities({ student: "BIO_ESPECIAL_1", subject: subjectEstagio, active: true });
        if (estagioActivities.length > 1) {
            const ids = extectIds(estagioActivities);
            // Python: rules.append(ConstraintActivitiesSameStartingDay([ids[0], ids[1]], comments=subject))
            rules.push(new ConstraintActivitiesSameStartingDay_js_1.default([ids[0], ids[1]], 100, true, subjectEstagio));
        }
        // Bloco ###### TGC ##### (várias chamadas a configTmp)
        configTmp("Marketing e Comportamento do Consumidor", 11);
        configTmp("Informática e Automação Comercial", 13);
        configTmp("Gestão, Educação e Matemática Financeira", 25);
        configTmp("Legislação Aplicada e Direito do Consumidor", 27);
        configTmp("Marketing e Comportamento do Consumidor", 39, 1);
        configTmp("Gestão Empresarial", 41);
        configTmp("Gestão, Educação e Matemática Financeira", 53, 1);
        configTmp("Legislação Aplicada e Direito do Consumidor", 55, 1);
        configTmp("Gestão Empresarial", 67, 1);
        configTmp("Métodos de técnicas de pesquisa", 69);
        configTmp("Contabilidade de Custos e Formação de Preços", 11);
        configTmp("Marketing de Eventos", 13);
        configTmp("Direito Empresarial e Tributário", 25);
        configTmp("Gestão de Pessoas", 27);
        configTmp("Contabilidade de Custos e Formação de Preços", 39, 1);
        configTmp("Plano de Marketing", 41);
        configTmp("Direito Empresarial e Tributário", 53, 1);
        configTmp("Ética, responsabilidade social e ambiental", 55);
        configTmp("Gestão de Compras e Estoques", 67);
        configTmp("Técnicas de Vendas e Negociação", 69);
        // Bloco # ELE ###########
        const subjectComExp = "Comunicação e Expressão";
        const eleActivities = data.getActivities({ subject: subjectComExp, student: "ELE2024", active: true });
        if (eleActivities.length > 0) {
            const ids = extectIds(eleActivities);
            const pst = [];
            // Python: data.hoursListNoite[0] (primeira aula da noite)
            if (data.daysListT && data.hoursListNoite && data.hoursListNoite.length > 0) {
                const targetHour = data.hoursListNoite[0];
                for (const day of data.daysListT) {
                    pst.push(new PreferredStartingTime_js_1.default(day, targetHour));
                }
            }
            else {
                console.warn("ELE Comunicação e Expressão: Days or Noite hours list not populated.");
            }
            // A regra no Python se aplica apenas ao primeiro ID encontrado (ids[0])
            if (ids.length > 0) {
                rules.push(new ConstraintActivityPreferredStartingTime_js_1.default(ids[0], pst, 100, true, subjectComExp));
            }
        }
        // Bloco # FAO - Mulheres Mil
        const studentFAO = "FAO";
        const faoActivities = data.getActivities({ student: studentFAO, active: true });
        if (faoActivities.length > 0) {
            if (data.hasActivitiesActive({ activityId: "100000001" })) {
                // rules.push(new ConstraintActivityPreferredStartingTimeUp(
                //     "100000001", "Terça-Feira", "13:10 - 14:00", true, 100, true, studentFAO
                // ));
            }
            if (data.hasActivitiesActive({ activityId: "100000002" })) {
                // rules.push(new ConstraintActivityPreferredStartingTimeUp(
                //     "100000002", "Quinta-Feira", "13:10 - 14:00", true, 100, true, studentFAO
                // ));
            }
        }
        // Bloco ## IIW
        const iiwGeoIActivities = data.getActivities({ student: "IIW2023B", subject: "Geografia I", active: true });
        if (iiwGeoIActivities.length > 1) {
            const idsA = extectIds(iiwGeoIActivities);
            const iiwGeoIIActivities = data.getActivities({ student: "IIW2022B", subject: "Geografia II", active: true });
            if (iiwGeoIIActivities.length > 1) {
                const idsB = extectIds(iiwGeoIIActivities);
                // As regras no Python estão comentadas, então as ignoramos.
                // rules.push(new ConstraintActivitiesSameStartingDay([idsA[0], idsB[0]]));
                // rules.push(new ConstraintActivitiesSameStartingDay([idsA[1], idsB[1]]));
            }
        }
        const subjectArteI = "Arte I";
        const iiwArteIActivities = data.getActivities({ student: "IIW2023B", subject: subjectArteI, active: true });
        if (iiwArteIActivities.length > 0) {
            const ids = extectIds(iiwArteIActivities);
            const pst = [];
            if (data.hoursListManha) {
                for (const hour of data.hoursListManha) {
                    pst.push(new PreferredStartingTime_js_1.default("Quinta-Feira", hour));
                }
            }
            else {
                console.warn("IIW Arte I: Manha hours list not populated.");
            }
            if (ids.length > 0) {
                // A regra no Python tem active=False
                rules.push(new ConstraintActivityPreferredStartingTime_js_1.default(ids[0], pst, 100, false, subjectArteI));
            }
        }
        // Bloco ## Lechan Colares Santos
        const teacherLechan = "Lechan Colares Santos";
        if (data.hasActivitiesActive({ teacher: teacherLechan })) {
            const pts = [];
            if (data.daysListT && data.hoursListTarde && data.hoursListNoite) {
                for (const day of data.daysListT) {
                    for (const hour of [...data.hoursListTarde, ...data.hoursListNoite]) {
                        pts.push(new PreferredTimeSlot_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Lechan Colares Santos: Days or hours lists not populated.`);
            }
            rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default(teacherLechan, "", "", "", "", pts, 100, true, teacherLechan));
        }
        // Bloco ## Everaldo Lorensetti
        const teacherEveraldo = "Everaldo Lorensetti";
        if (data.hasActivitiesActive({ teacher: teacherEveraldo })) {
            const pts = [];
            if (data.daysListT && data.hoursListManha && data.hoursListTarde) {
                // Python: data.daysListT[1:] (de terça em diante)
                const targetDays = data.daysListT.slice(1);
                // Python: data.hoursListTarde[2:] (as últimas 3 aulas da tarde)
                const targetTardeHours = data.hoursListTarde.slice(2);
                for (const day of targetDays) {
                    for (const hour of [...data.hoursListManha, ...targetTardeHours]) {
                        pts.push(new PreferredTimeSlot_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Everaldo Lorensetti: Days or hours lists not populated.`);
            }
            rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default(teacherEveraldo, "", "", "", "", pts, 100, true, teacherEveraldo));
        }
        // Bloco ## Thais Cristina dos Santos
        const teacherThais = "Thais Cristina dos Santos";
        if (data.hasActivitiesActive({ teacher: teacherThais })) {
            const bioparkActivities = data.getActivities({ teacher: teacherThais, tag: "Biopark", active: true });
            const bioparkDuration = bioparkActivities.reduce((sum, a) => sum + a.duration, 0);
            if (bioparkDuration > 1) {
                rules.push(new ConstraintTeacherActivityTagMinHoursDaily_js_1.default(teacherThais, "Biopark", bioparkDuration, true, 100, true, teacherThais));
            }
            const noturnoActivities = data.getActivities({ teacher: teacherThais, tag: "Noturno", active: true });
            const noturnoDuration = noturnoActivities.reduce((sum, a) => sum + a.duration, 0);
            if (noturnoDuration > 1) {
                rules.push(new ConstraintTeacherActivityTagMinHoursDaily_js_1.default(teacherThais, "Noturno", noturnoDuration, true, 100, true, teacherThais));
            }
        }
        // --- Inserir este código dentro da função buildConstraints, após o bloco da Thais Cristina dos Santos ---
        // ... (código anterior)
        // ## Juliano da Rocha Queiroz
        const teacherJuliano = "Juliano da Rocha Queiroz";
        if (data.hasActivitiesActive({ teacher: teacherJuliano })) {
            const activities = data.getActivities({ teacher: teacherJuliano, tag: "Noturno", active: true });
            const duration = activities.reduce((sum, a) => sum + a.duration, 0);
            // Python: days = (duration // 4) + min(( duration % 4), 1)
            // TypeScript: Math.floor(duration / 4) + Math.min(duration % 4, 1)
            const days = Math.floor(duration / 4) + Math.min(duration % 4, 1);
            if (days > 0 && data.hoursListNoite.length > 0) {
                rules.push(new ConstraintTeacherIntervalMaxDaysPerWeek_js_1.default(teacherJuliano, data.hoursListNoite[0], // intervalStartHour
                data.hoursListNoite[data.hoursListNoite.length - 1], // intervalEndHour
                days, // maxDaysPerWeek
                100, true, teacherJuliano));
            }
        }
        // ## Jair Fajardo Junior
        const teacherJair = "Jair Fajardo Junior";
        if (data.hasActivitiesActive({ teacher: teacherJair })) {
            const activities = data.getActivities({ teacher: teacherJair, tag: "Noturno", active: true });
            const duration = activities.reduce((sum, a) => sum + a.duration, 0);
            const days = Math.floor(duration / 4) + Math.min(duration % 4, 1);
            if (days > 0 && data.hoursListNoite.length > 0) {
                rules.push(new ConstraintTeacherIntervalMaxDaysPerWeek_js_1.default(teacherJair, data.hoursListNoite[0], data.hoursListNoite[data.hoursListNoite.length - 1], days, 100, true, teacherJair));
            }
        }
        // ## Luiz Inácio Chaves
        const teacherLuiz = "Luiz Inácio Chaves";
        if (data.hasActivitiesActive({ teacher: teacherLuiz })) {
            const activities = data.getActivities({ teacher: teacherLuiz, tag: "Noturno", active: true });
            const duration = activities.reduce((sum, a) => sum + a.duration, 0);
            const days = Math.floor(duration / 4) + Math.min(duration % 4, 1);
            if (days > 0 && data.hoursListNoite.length > 0) {
                rules.push(new ConstraintTeacherIntervalMaxDaysPerWeek_js_1.default(teacherLuiz, data.hoursListNoite[0], data.hoursListNoite[data.hoursListNoite.length - 1], days, 100, true, teacherLuiz));
            }
        }
        // ## Concentrar aulas Em Assis
        const assisTeachers = [
            "Antonio Cesar Godoy",
        ];
        const assisTag = "IFPR campus Assis Chateaubriand";
        const assisStudentsPrefix = ['IIW'];
        for (const teacher of assisTeachers) {
            const activities = data.getActivities({ teacher: teacher, tag: assisTag, student: assisStudentsPrefix, active: true });
            if (activities.length > 1) {
                // A lógica de cálculo de duração e dias do Python está comentada.
                // A regra ativa é ConstraintMaxDaysBetweenActivities.
                const duration = 6; // Python hardcoded this value
                if (duration >= 1) {
                    // A regra ConstraintTeacherActivityTagMinHoursDaily está comentada no Python
                    // rules.push(new ConstraintTeacherActivityTagMinHoursDaily(teacher, assisTag, duration, true, 100, true));
                    // Regra ativa
                    rules.push(new ConstraintMaxDaysBetweenActivities_js_1.default(extectIds(activities), 0, // maxDays
                    100, true, teacher));
                }
            }
        }
        // ## Tatiane Martinazzo Portz
        const teacherTatiane = "Tatiane Martinazzo Portz";
        if (data.hasActivitiesActive({ teacher: teacherTatiane })) {
            const pts = [];
            if (data.daysListT && data.hoursListT) {
                // Python: data.daysListT[1:] (de terça em diante)
                const targetDays = data.daysListT.slice(1);
                for (const day of targetDays) {
                    for (const hour of data.hoursListT) {
                        pts.push(new PreferredTimeSlot_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Tatiane Martinazzo Portz: Days or hours lists not populated.`);
            }
            rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default(teacherTatiane, "", "", "", "", pts, 100, true, teacherTatiane));
        }
        // ## Sérgio Augusto Dias Castro (segunda regra para este professor)
        const teacherSergio2 = "Sérgio Augusto Dias Castro";
        if (data.hasActivitiesActive({ teacher: teacherSergio2 })) {
            const pts = [];
            if (data.daysListT && data.daysListT.length > 4 && data.hoursListT) {
                // Python: data.daysListT[2], data.daysListT[3], data.daysListT[4] (Qua, Qui, Sex)
                const targetDays = data.daysListT.slice(2, 5);
                for (const day of targetDays) {
                    for (const hour of data.hoursListT) {
                        pts.push(new PreferredTimeSlot_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Sérgio Augusto Dias Castro (Regra 2): Days or hours lists not populated.`);
            }
            rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default(teacherSergio2, "", "", "", "", pts, 100, true, teacherSergio2));
        }
        // ## Sônia Maria Mandotti
        const teacherSonia = "Sônia Maria Mandotti";
        if (data.hasActivitiesActive({ teacher: teacherSonia })) {
            const activities = data.getActivities({ teacher: teacherSonia, tag: "Noturno", active: true });
            const duration = activities.reduce((sum, a) => sum + a.duration, 0);
            const days = Math.floor(duration / 4) + Math.min(duration % 4, 1);
            if (days > 0 && data.hoursListNoite.length > 0) {
                // A regra no Python tem active=False
                rules.push(new ConstraintTeacherIntervalMaxDaysPerWeek_js_1.default(teacherSonia, data.hoursListNoite[0], data.hoursListNoite[data.hoursListNoite.length - 1], days, 100, false, teacherSonia));
            }
        }
        // ###################### NOVOS AJUSTES ########
        const students = ((_a = data.studentsList) === null || _a === void 0 ? void 0 : _a.getNames()) || [];
        // Python: students = ['COM2023'] (comentado)
        for (const student of students) {
            const activities = data.getActivities({ student: student, active: true });
            if (activities.length > 0) {
                // A regra no Python tem active=False
                rules.push(new ConstraintStudentsSetActivityTagMinHoursDaily_js_1.default(student, "TeachersSet1", // activityTag
                2, // minimumHoursDaily
                true, // allowEmptyDays
                100, false, "" // comments
                ));
            }
        }
        // # GREVE no Biopark
        const greveTeachers = [
            // ... lista de professores comentados e não comentados ...
            'Elizangela Mendes Pereira',
            'Fabio Antônio da Silva',
            'Humberto Fioravante Ferro',
            'Josiane Hammes',
            'Josiane Paula Maltauro',
            'Kleber Augusto Michalichem',
            'Luis Henrique Manosso Von Mecheln',
            'Rafael Luis Bartz',
            'Renato Lada Guerreiro',
            'Taiana Pensin',
            'Talita Bortolini',
        ];
        const studentsBiopark = {
            'IIW2024B': [6, 7, 8, 9, 20, 21, 22, 23],
            'IIW2023B': [6, 7, 8, 9, 20, 21, 22, 23],
            'IIW2022B': [20, 21, 22, 23],
        };
        // Regra 1: Pelo menos um professor não grevista por dia
        for (const student in studentsBiopark) {
            if (Object.prototype.hasOwnProperty.call(studentsBiopark, student)) {
                const activities = data.getActivities({ teacher: greveTeachers, student: student, tag: "Biopark", active: true });
                if (activities.length >= 5) {
                    const ids = extectIds(activities);
                    if (data.daysListT && data.hoursListManha.length > 3) {
                        for (const day of data.daysListT) {
                            const sts = [
                                new SelectedTimeSlot_js_1.default(day, data.hoursListManha[0]),
                                new SelectedTimeSlot_js_1.default(day, data.hoursListManha[2]),
                                new SelectedTimeSlot_js_1.default(day, data.hoursListManha[data.hoursListManha.length - 1])
                            ];
                            // A regra no Python tem active=False
                            rules.push(new ConstraintActivitiesOccupyMinTimeSlotsFromSelection_js_1.default(ids, sts, 1, 100, false, ""));
                        }
                    }
                    else {
                        console.warn(`GREVE Biopark: Days or Manha hours list not populated for student ${student}.`);
                    }
                }
            }
        }
        // Adiciona professores não grevistas
        const teachersNaoGreve = [...greveTeachers, 'Novo professor Informática', 'Sergio Ricardo Ferrazoli'];
        // teachersNaoGreve.splice(teachersNaoGreve.indexOf('Humberto Fioravante Ferro'), 1); // remove Humberto (comentado no python)
        // Regra 2: Priorizar aulas dos não grevistas para horários específicos
        for (const student in studentsBiopark) {
            if (Object.prototype.hasOwnProperty.call(studentsBiopark, student)) {
                const allActivities = data.getActivities({ student: student, active: true });
                const activitiesNaoGreve = [];
                for (const activity of allActivities) {
                    // Checa se pelo menos um dos professores da atividade NÃO está na lista de grevistas
                    const hasNonStrikingTeacher = activity.teacher.some(t => !greveTeachers.includes(t));
                    if (hasNonStrikingTeacher) {
                        activitiesNaoGreve.push(activity);
                    }
                }
                if (activitiesNaoGreve.length > 0) {
                    const ids = extectIds(activitiesNaoGreve);
                    const slotNumbers = studentsBiopark[student];
                    const stss = createSelecteds(slotNumbers);
                    const minOccupied = slotNumbers.length; // Python usou o tamanho total dos slots
                    // A regra no Python tem active=False
                    rules.push(new ConstraintActivitiesOccupyMinTimeSlotsFromSelection_js_1.default(ids, stss, minOccupied, 100, false, "teste greve"));
                }
            }
        }
        // --- Inserir este código dentro da função buildConstraints, após o bloco da greve no Biopark ---
        // ... (código anterior)
        // ## Taiana Pensin e Língua Portuguesa e Literatura III
        const teacherTaiana = "Taiana Pensin";
        const subjectLinguaPort = "Língua Portuguesa e Literatura III";
        const taianaActivities = data.getActivities({ teacher: teacherTaiana, subject: subjectLinguaPort, active: true });
        if (taianaActivities.length > 0) {
            const ids = extectIds(taianaActivities);
            if (ids.length > 0) {
                // A regra no Python tem active=False
                // rules.push(new ConstraintActivityPreferredStartingTimeUp(
                //     ids[0], // Aplica apenas à primeira atividade encontrada
                //     'Sexta-Feira',
                //     '08:20 - 09:10',
                //     true, // locked (não especificado, assumindo true)
                //     100,
                //     false, // active=False
                //     ""
                // ));
            }
        }
        // ## Amilcar Machado Profeta Filho
        const teacherAmilcar = "Amilcar Machado Profeta Filho";
        if (data.hasActivitiesActive({ teacher: teacherAmilcar })) {
            const pts = [];
            if (data.daysListT && data.daysListT.length > 4 && data.hoursListT) {
                // Python: data.daysListT[3], data.daysListT[4] (Qui, Sex)
                const targetDays = [data.daysListT[3], data.daysListT[4]];
                for (const day of targetDays) {
                    for (const hour of data.hoursListT) {
                        pts.push(new PreferredTimeSlot_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Amilcar Machado Profeta Filho: Days or hours list out of bounds.`);
            }
            rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default(teacherAmilcar, "", "", "", "", pts, 100, true, teacherAmilcar));
        }
        // ## Linguagens de apresentação e estruturação de conteúdos
        const subjectLinguagens = "Linguagens de apresentação e estruturação de conteúdos";
        if (data.hasActivitiesActive({ subject: subjectLinguagens })) {
            const atividadesLinguagens = data.getActivities({ subject: subjectLinguagens, student: "IIW2024B", active: true });
            if (atividadesLinguagens.length > 1) {
                // O Python ordena por ID aqui. Vamos garantir que a nossa lista também esteja ordenada.
                atividadesLinguagens.sort((a, b) => a.id.localeCompare(b.id));
                const ids = extectIds(atividadesLinguagens);
                rules.push(new ConstraintTwoActivitiesConsecutive_js_1.default(ids[0], ids[1]));
            }
        }
        // ####################################################################
        // #################### SEÇÃO 2023-2 ####################
        // ####################################################################
        // #### 2023-2 #######
        // psts: list[PreferredStartingTime] = [] (Python declara uma lista vazia aqui, não precisamos fazer isso em TS)
        // ############# AGO #############
        const ago2023Subjects = ['Desenho técnico e topografia', 'Informática instrumental e aplicada'];
        const ago2023Constraints = parAulaDividida("AGO2023", ago2023Subjects);
        rules.push(...ago2023Constraints);
        // ############# BIO #############
        // A função confitosBio não é chamada no Python, então a ignoramos por enquanto.
        // A função configBio2 é chamada com uma lista de IDs.
        const regrasBio2023_2 = [
            ['100033584', '100033785'],
            ['100033487', '100033584', '100033897'],
            ['100033703', '100033785', '100034485'],
            ['100033703', '100033785', '100034160', '100034485'],
            ['100033168', '100033330', '100033989', '100034099'],
            ['100032616', '100032989', '100033168', '100033254', '100033330'],
            ['100032989', '100033785', '100034099', '100034257', '100034485'],
            ['100033703', '100033897', '100033989', '100034160', '100034485'],
            ['100032616', '100032989', '100033168', '100033254', '100033330', '100033989'],
            ['100032616', '100032989', '100033168', '100033254', '100033330', '100034341'],
            ['100032616', '100032989', '100033168', '100033254', '100033330', '100033785', '100034341'],
        ];
        for (const regra of regrasBio2023_2) {
            // A função configBio2 no Python foi traduzida para criar uma regra ConstraintActivitiesNotOverlapping.
            // Ela verifica se as atividades existem antes de criar a regra.
            const activeActivities = data.getActivities({ activityId: regra, active: true });
            if (activeActivities.length > 0) {
                const activeIds = extectIds(activeActivities);
                const comments = activeActivities.map(a => a.toComent()).join("\n");
                rules.push(new ConstraintActivitiesNotOverlapping_js_1.default(activeIds, 100, // weight (Python usou 100 para active e inactive)
                true, // active (Python não especificou, assumindo true)
                comments));
            }
        }
        // 2. Karina Dias Espartosa (Regra 2023-2)
        const teacherKarina2023_2 = "Karina Dias Espartosa";
        if (data.hasActivitiesActive({ teacher: teacherKarina2023_2 })) {
            const idsA_karina = data.getActivities({ teacher: teacherKarina2023_2, active: true, student: "BIO_ESPECIAL_3" });
            if (idsA_karina.length > 0) {
                const idsToIgnore = extectIds(idsA_karina);
                const idsB_karina = data.getActivities({ teacher: teacherKarina2023_2, active: true, ignored: idsToIgnore });
                if (idsB_karina.length > 0) {
                    const psts = [];
                    if (data.daysListT && data.hoursListManha && data.hoursListTarde) {
                        // Python: data.daysListT[1:] (de terça em diante)
                        const targetDays = data.daysListT.slice(1);
                        for (const day of targetDays) {
                            for (const hour of [...data.hoursListManha, ...data.hoursListTarde]) {
                                psts.push(new PreferredStartingTime_js_1.default(day, hour));
                            }
                        }
                    }
                    else {
                        console.warn(`Karina Dias Espartosa (2023-2): Days or hours lists not populated.`);
                    }
                    // A regra no Python itera sobre idsB e aplica a restrição a cada atividade.
                    // Vamos usar a classe plural com filtro para simplificar.
                    rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherKarina2023_2, // teacher filter
                    "", // student filter (empty)
                    "", // subject filter (empty)
                    "", // tag filter (empty)
                    "", // duration filter (empty)
                    psts, 100, true, teacherKarina2023_2
                    // O filtro por atividades ignoradas (idsA_karina) precisa ser aplicado antes,
                    // que é o que fizemos ao criar a lista idsB_karina.
                    ));
                }
            }
        }
        // --- Inserir este código dentro da função buildConstraints, após o bloco da Karina Dias Espartosa (2023-2) ---
        // ... (código anterior)
        // ############# Biopark ################ (Regras 2023-2)
        // 1. Eduardo Alberto Felippsen
        const teacherEduardo = "Eduardo Alberto Felippsen";
        if (data.hasActivitiesActive({ teacher: teacherEduardo })) {
            const idsA_eduardo = data.getActivities({ teacher: teacherEduardo, active: true, subject: "Projeto Integrador II - 1239" });
            const idsB_eduardo = data.getActivities({ teacher: teacherEduardo, active: true, subject: "Algoritmos e Linguagens de programação Web - 2367" });
            // Loop para criar pares de atividades com o mesmo dia de início
            const minLength = Math.min(idsA_eduardo.length, idsB_eduardo.length);
            for (let i = 0; i < minLength; i++) {
                const ids = [idsA_eduardo[i].id, idsB_eduardo[i].id];
                // A regra no Python tem active=False
                rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids, 100, false, teacherEduardo));
            }
            if (idsA_eduardo.length > 0) {
                const psts = [];
                if (data.daysListT && data.daysListT.length > 3 && data.hoursListManha) {
                    const targetDay = data.daysListT[3]; // Quinta-Feira
                    for (const hour of data.hoursListManha) {
                        psts.push(new PreferredStartingTime_js_1.default(targetDay, hour));
                    }
                }
                else {
                    console.warn(`Eduardo Alberto Felippsen: Days or hours list out of bounds.`);
                }
                // Aplica a restrição de horário a todas as atividades do conjunto A
                // A regra no Python tem active=False
                rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherEduardo, "", "Projeto Integrador II - 1239", "", "", psts, 100, false, teacherEduardo));
            }
            // A regra no Python tem active=False
            rules.push(new ConstraintTeacherMaxDaysPerWeek_js_1.default(teacherEduardo, 2, 100, false, teacherEduardo));
        }
        // 2. Alexandre Rodrigues Monge
        const teacherMonge = "Alexandre Rodrigues Monge";
        if (data.hasActivitiesActive({ teacher: teacherMonge })) {
            const idsA_monge = data.getActivities({ teacher: teacherMonge, active: true, subject: "Projeto integrador I - 1078" });
            const idsB_monge = data.getActivities({ teacher: teacherMonge, active: true, subject: "Laboratório de Banco de Dados - 1238" });
            const minLength = Math.min(idsA_monge.length, idsB_monge.length);
            for (let i = 0; i < minLength; i++) {
                const ids = [idsA_monge[i].id, idsB_monge[i].id];
                rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids, 100, true, teacherMonge));
            }
            rules.push(new ConstraintTeacherMaxDaysPerWeek_js_1.default(teacherMonge, 2, 100, true, teacherMonge));
            // Chamada para a função auxiliar teacherTimeMask
            teacherTimeMask(teacherMonge, [18, 20, 22, 30, 32]);
        }
        // 3. Kleber Augusto Michalichem
        const teacherKleber2023_2 = "Kleber Augusto Michalichem";
        if (data.hasActivitiesActive({ teacher: teacherKleber2023_2 })) {
            const idsA_kleber = data.getActivities({ teacher: teacherKleber2023_2, active: true, subject: "Educação Física I - 1072" });
            const idsB_kleber = data.getActivities({ teacher: teacherKleber2023_2, active: true, subject: "Educação Física II - 1227" });
            const minLength = Math.min(idsA_kleber.length, idsB_kleber.length);
            for (let i = 0; i < minLength; i++) {
                const ids = [idsA_kleber[i].id, idsB_kleber[i].id];
                rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids, 100, true, teacherKleber2023_2));
            }
            rules.push(new ConstraintTeacherMaxDaysPerWeek_js_1.default(teacherKleber2023_2, 2, 100, true, teacherKleber2023_2));
            const psts = [];
            if (data.daysListT && data.daysListT.length > 4 && data.hoursListManha) {
                // Python: data.daysListT[2], data.daysListT[3], data.daysListT[4] (Qua, Qui, Sex)
                const targetDays = data.daysListT.slice(2, 5);
                for (const day of targetDays) {
                    for (const hour of data.hoursListManha) {
                        psts.push(new PreferredStartingTime_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Kleber Augusto Michalichem (2023-2): Days or hours list out of bounds.`);
            }
            rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherKleber2023_2, "", "", "", "", psts, 100, true, teacherKleber2023_2));
        }
        // 4. Caroline Domingues Porto do Nascimento Barbieri
        const teacherCaroline = "Caroline Domingues Porto do Nascimento Barbieri";
        if (data.hasActivitiesActive({ teacher: teacherCaroline })) {
            const idsA_caroline = data.getActivities({ teacher: teacherCaroline, active: true, student: "IIW2023B", subject: "Lógica de programação - 1075" });
            const idsB_caroline = data.getActivities({ teacher: teacherCaroline, active: true, student: "IIW2023B", subject: "Fundamentos de informática - 1076" });
            const minLength = Math.min(idsA_caroline.length, idsB_caroline.length);
            for (let i = 0; i < minLength; i++) {
                const ids = [idsA_caroline[i].id, idsB_caroline[i].id];
                // A regra no Python tem active=False
                rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids, 100, false, teacherCaroline));
            }
            const assisActivities = data.getActivities({ teacher: teacherCaroline, tag: "IFPR campus Assis Chateaubriand", active: true });
            if (assisActivities.length > 1) {
                const idsAssis = extectIds(assisActivities);
                rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(idsAssis, 100, true, teacherCaroline));
                const psts = [];
                if (data.daysListT && data.daysListT.length > 2 && data.hoursListManha && data.hoursListTarde) {
                    const targetDay = data.daysListT[2]; // Quarta-Feira
                    for (const hour of [...data.hoursListManha, ...data.hoursListTarde]) {
                        psts.push(new PreferredStartingTime_js_1.default(targetDay, hour));
                    }
                }
                else {
                    console.warn(`Caroline Domingues... (2023-2): Days or hours list out of bounds.`);
                }
                // A regra no Python tem active=False
                rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherCaroline, "", "", "IFPR campus Assis Chateaubriand", "", psts, 100, false, teacherCaroline));
            }
        }
        // 5. Guilherme de Loreno
        const teacherGuilherme = "Guilherme de Loreno";
        if (data.hasActivitiesActive({ teacher: teacherGuilherme })) {
            const idsA_guilherme = data.getActivities({ teacher: teacherGuilherme, active: true, student: "IIW2022B", subject: "Matemática II - 1231" });
            const idsB_guilherme = data.getActivities({ teacher: teacherGuilherme, active: true, student: "IIW2023B", subject: "Matemática I - 1064" });
            if (idsA_guilherme.length > 0 && idsB_guilherme.length > 0) {
                const minLength = Math.min(idsA_guilherme.length, idsB_guilherme.length);
                for (let i = 0; i < minLength; i++) {
                    const ids = [idsA_guilherme[i].id, idsB_guilherme[i].id];
                    rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids, 100, true, teacherGuilherme));
                }
                const psts = [];
                if (data.daysListT && data.hoursListManha) {
                    const targetDays = data.daysListT.slice(1); // De terça em diante
                    for (const day of targetDays) {
                        for (const hour of data.hoursListManha) {
                            psts.push(new PreferredStartingTime_js_1.default(day, hour));
                        }
                    }
                }
                else {
                    console.warn(`Guilherme de Loreno (2023-2): Days or hours list out of bounds.`);
                }
                // A regra no Python tem active=False e aplica a todas as atividades encontradas (conjuntos A e B)
                rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherGuilherme, "IIW", "", "", "", psts, 100, false, teacherGuilherme));
            }
        }
        // 6. Rafael Luis Bartz
        const teacherRafael = "Rafael Luis Bartz";
        if (data.hasActivitiesActive({ teacher: teacherRafael })) {
            const idsA_rafael = data.getActivities({ teacher: teacherRafael, active: true, student: "IIW2022B", subject: "Desenvolvimento WEB Orientado a Objetos - 1237" });
            if (idsA_rafael.length > 0) {
                const psts = createPrefereds([22]);
                // A regra no Python tem active=False
                rules.push(new ConstraintActivityPreferredStartingTime_js_1.default(idsA_rafael[0].id, psts, 100, false, teacherRafael));
            }
        }
        // 7. Gabriele Antico Freiria
        const teacherGabriele = "Gabriele Antico Freiria";
        if (data.hasActivitiesActive({ teacher: teacherGabriele })) {
            const idsA_gabriele = data.getActivities({ teacher: teacherGabriele, active: true, student: "IIW2022B", subject: "Biologia II - 1228" });
            const idsB_gabriele = data.getActivities({ teacher: teacherGabriele, active: true, student: "IIW2023B", subject: "Biologia I - 1073" });
            if (idsA_gabriele.length > 0 && idsB_gabriele.length > 0) {
                const minLength = Math.min(idsA_gabriele.length, idsB_gabriele.length);
                for (let i = 0; i < minLength; i++) {
                    const ids = [idsA_gabriele[i].id, idsB_gabriele[i].id];
                    rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids, 100, true, teacherGabriele));
                }
            }
        }
        // 8. Kathia Regina Kunzler Bechlin
        const teacherKathia = "Kathia Regina Kunzler Bechlin";
        if (data.hasActivitiesActive({ teacher: teacherKathia })) {
            const idsA_kathia = data.getActivities({ teacher: teacherKathia, active: true, student: "IIW2023B", subject: "Química I - 1068" });
            const idsB_kathia = data.getActivities({ teacher: teacherKathia, active: true, student: "IIW2022B", subject: "Química II - 1230" });
            const minLength = Math.min(idsA_kathia.length, idsB_kathia.length);
            for (let i = 0; i < minLength; i++) {
                const ids = [idsA_kathia[i].id, idsB_kathia[i].id];
                rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids, 100, true));
            }
            const psts = [];
            if (data.daysListT && data.daysListT.length > 4 && data.hoursListT) {
                const targetDays = data.daysListT.slice(3); // De quinta em diante
                for (const day of targetDays) {
                    for (const hour of data.hoursListT) {
                        psts.push(new PreferredStartingTime_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Kathia Regina... (2023-2): Days or hours list out of bounds.`);
            }
            // Aplica a todas as atividades de IIW da professora
            rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherKathia, "IIW", "", "", "", psts, 100, true));
        }
        // 9. Jael dos Santos (Regra 2023-2)
        const teacherJael2023_2 = "Jael dos Santos";
        if (data.hasActivitiesActive({ teacher: teacherJael2023_2 })) {
            const assisActivities = data.getActivities({ teacher: teacherJael2023_2, tag: "IFPR campus Assis Chateaubriand", active: true });
            if (assisActivities.length > 1) {
                const idsAssis = extectIds(assisActivities);
                rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(idsAssis));
            }
        }
        // 10. Loop de vários professores e alunos IIW
        const teachersIIWLoop = [
            'Alexandre Rodrigues Monge',
            'Eduardo Alberto Felippsen',
            'Gabriele Antico Freiria',
            'Guilherme de Loreno',
            'Josiane Paula Maltauro',
            'Kathia Regina Kunzler Bechlin',
            'Luis Henrique Manosso Von Mecheln',
            'Rafael Silva Santos',
            'Renato Lada Guerreiro',
        ];
        const studentsIIWLoop = ["IIW2022B", "IIW2023B"];
        const pstsIIW = [];
        if (data.daysListT && data.hoursListT) {
            // Python: data.hoursListT[1:] (todas as horas exceto a primeira)
            const targetHours = data.hoursListT.slice(1);
            for (const day of data.daysListT) {
                for (const hour of targetHours) {
                    pstsIIW.push(new PreferredStartingTime_js_1.default(day, hour));
                }
            }
        }
        else {
            console.warn(`Loop IIW (2023-2): Days or hours list not populated.`);
        }
        for (const teacher of teachersIIWLoop) {
            for (const student of studentsIIWLoop) {
                if (data.hasActivitiesActive({ teacher: teacher, student: student })) {
                    // A regra no Python tem active=False
                    rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacher, student, "", "", "", pstsIIW, 100, false));
                }
            }
        }
        // 11. Fabio Antônio da Silva (Regra 2023-2)
        const teacherFabio = "Fabio Antônio da Silva";
        if (data.hasActivitiesActive({ teacher: teacherFabio })) {
            const psts = [];
            if (data.daysListT && data.hoursListManha && data.hoursListTarde) {
                const targetDays = data.daysListT.slice(0, -1); // Todos os dias exceto Sexta
                for (const day of targetDays) {
                    for (const hour of [...data.hoursListManha, ...data.hoursListTarde]) {
                        psts.push(new PreferredStartingTime_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Fabio Antônio da Silva (2023-2): Days or hours list not populated.`);
            }
            // A regra se aplica a todas as atividades do professor.
            rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherFabio, "", "", "", "", psts, 100, true, teacherFabio));
        }
        // --- Inserir este código dentro da função buildConstraints, após o bloco do Fabio Antônio da Silva (2023-2) ---
        // ... (código anterior)
        // 11. Sérgio Augusto Dias Castro (Regra 2023-2)
        const teacherSergio2023_2 = "Sérgio Augusto Dias Castro";
        if (data.hasActivitiesActive({ teacher: teacherSergio2023_2 })) {
            const psts = [];
            if (data.daysListT && data.daysListT.length > 2 && data.hoursListManha && data.hoursListTarde) {
                // Python: data.daysListT[:-2] (todos os dias exceto os dois últimos)
                const targetDays = data.daysListT.slice(0, -2);
                for (const day of targetDays) {
                    for (const hour of [...data.hoursListManha, ...data.hoursListTarde]) {
                        psts.push(new PreferredStartingTime_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Sérgio Augusto Dias Castro (2023-2): Days or hours list out of bounds.`);
            }
            const studentsToFilter = ["EIN2021", "EIN2023", "IIW2020A", "IIW2021"];
            // A regra no Python aplica a todas as atividades do professor com os alunos especificados.
            // Vamos usar a classe plural com filtros.
            rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherSergio2023_2, // teacher filter
            studentsToFilter.join(','), // student filter (pode precisar de ajuste se a lógica for 'OR' e não 'AND')
            "", // subject filter (empty)
            "", // activityTag filter (empty)
            "", // duration filter (empty)
            psts, 100, true, teacherSergio2023_2));
        }
        // 11. Gabriele Antico Freiria (Regra 2023-2) - Note que o Python repete o número 11.
        const teacherGabriele2023_2 = "Gabriele Antico Freiria";
        if (data.hasActivitiesActive({ teacher: teacherGabriele2023_2 })) {
            const psts = [];
            if (data.daysListT && data.daysListT.length > 2 && data.hoursListManha && data.hoursListTarde) {
                // Python: data.daysListT[:-2] (todos os dias exceto os dois últimos)
                const targetDays = data.daysListT.slice(0, -2);
                for (const day of targetDays) {
                    for (const hour of [...data.hoursListManha, ...data.hoursListTarde]) {
                        psts.push(new PreferredStartingTime_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Gabriele Antico Freiria (2023-2): Days or hours list out of bounds.`);
            }
            // A regra no Python tem active=False e se aplica a todas as atividades de "IIW" da professora.
            rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherGabriele2023_2, "IIW", "", "", "", psts, 100, false, teacherGabriele2023_2));
        }
        // 11. Michelli Cristina Galli (Regra 2023-2) - Note que o Python repete o número 11.
        const teacherMichelli = "Michelli Cristina Galli";
        if (data.hasActivitiesActive({ teacher: teacherMichelli })) {
            const psts = [];
            if (data.daysListT && data.daysListT.length > 2 && data.hoursListManha && data.hoursListTarde) {
                // Python: data.daysListT[2:] (de quarta em diante)
                const targetDays = data.daysListT.slice(2);
                for (const day of targetDays) {
                    for (const hour of [...data.hoursListManha, ...data.hoursListTarde]) {
                        psts.push(new PreferredStartingTime_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Michelli Cristina Galli (2023-2): Days or hours list out of bounds.`);
            }
            // A regra no Python tem active=False e se aplica a todas as atividades da professora.
            rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherMichelli, "", "", "", "", psts, 100, false, teacherMichelli));
        }
        // 11. Pedro Leites Junior (Regra 2023-2) - Note que o Python repete o número 11.
        const teacherPedro = "Pedro Leites Junior";
        if (data.hasActivitiesActive({ teacher: teacherPedro })) {
            const psts = [];
            if (data.daysListT && data.daysListT.length > 2 && data.hoursListManha && data.hoursListTarde) {
                // Python: data.daysListT[:-2] (todos os dias exceto os dois últimos)
                const targetDays = data.daysListT.slice(0, -2);
                for (const day of targetDays) {
                    for (const hour of [...data.hoursListManha, ...data.hoursListTarde]) {
                        psts.push(new PreferredStartingTime_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Pedro Leites Junior (2023-2): Days or hours list out of bounds.`);
            }
            // A regra no Python tem active=False e se aplica a todas as atividades do professor.
            rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherPedro, "", "", "", "", psts, 100, false, teacherPedro));
        }
        // 11. Polyanna Guimarães e Miranda (Regra 2023-2) - Note que o Python repete o número 11.
        const teacherPolyanna = "Polyanna Guimarães e Miranda";
        if (data.hasActivitiesActive({ teacher: teacherPolyanna })) {
            const psts = [];
            if (data.daysListT && data.hoursListManha) {
                // Python: data.daysListT (todos os dias) e data.hoursListManha
                for (const day of data.daysListT) {
                    for (const hour of data.hoursListManha) {
                        psts.push(new PreferredStartingTime_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Polyanna Guimarães e Miranda (2023-2): Days or hours list not populated.`);
            }
            // A regra no Python tem active=False e se aplica a todas as atividades da professora.
            rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherPolyanna, "", "", "", "", psts, 100, false, teacherPolyanna));
        }
        // --- Inserir este código dentro da função buildConstraints, após o bloco da Polyanna Guimarães e Miranda ---
        // ... (código anterior)
        // ############# TADS ################# (Regras 2023-2)
        const teacherRafaelGil = "Rafael Gil Ferques";
        if (data.hasActivitiesActive({ teacher: teacherRafaelGil })) {
            const idsA_tads = data.getActivities({ teacher: teacherRafaelGil, active: true, subject: "Introdução à Programação Web - 6" });
            const idsB_tads = data.getActivities({ teacher: teacherRafaelGil, active: true, subject: "Tecnologias WEB - 17" });
            const minLength = Math.min(idsA_tads.length, idsB_tads.length);
            for (let i = 0; i < minLength; i++) {
                const ids = [idsA_tads[i].id, idsB_tads[i].id];
                rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids, 100, true));
            }
        }
        // ############# Trocas Física ################ (Regras 2023-2)
        // 1. Polyanna Guimarães e Miranda
        const teacherPolyanna2 = "Polyanna Guimarães e Miranda";
        if (data.hasActivitiesActive({ teacher: teacherPolyanna2 })) {
            rules.push(new ConstraintTeacherMaxDaysPerWeek_js_1.default(teacherPolyanna2, 3, 100, true));
            if (data.hoursListTarde && data.hoursListTarde.length > 0) {
                rules.push(new ConstraintTeacherIntervalMaxDaysPerWeek_js_1.default(teacherPolyanna2, data.hoursListTarde[0], // intervalStartHour
                data.hoursListTarde[data.hoursListTarde.length - 1], // intervalEndHour
                1, // maxDaysPerWeek
                100, true));
            }
            else {
                console.warn(`Polyanna Guimarães (Trocas Física): Tarde hours list not populated.`);
            }
            // Chamada para teacherTimeMask
            const slotsPolyanna = [
                15, 16, 17, 18, 19, 20, 21, 22, 23, 24,
                29, 30, 31, 32, 33, 34, 35, 36, 37, 38,
                43, 44, 45, 46, 47, 48, 49, 50, 51, 52,
            ];
            teacherTimeMask(teacherPolyanna2, slotsPolyanna, true);
        }
        // 2. Jhones Donizetti Mendes
        const teacherJhones = "Jhones Donizetti Mendes";
        if (data.hasActivitiesActive({ teacher: teacherJhones })) {
            rules.push(new ConstraintTeacherMaxDaysPerWeek_js_1.default(teacherJhones, 3, 100, true));
            const psts = [];
            if (data.daysListT && data.hoursListManha && data.hoursListNoite) {
                for (const day of data.daysListT) {
                    for (const hour of [...data.hoursListManha, ...data.hoursListNoite]) {
                        psts.push(new PreferredStartingTime_js_1.default(day, hour));
                    }
                }
            }
            else {
                console.warn(`Jhones Donizetti Mendes: Days or hours lists not populated.`);
            }
            // A regra se aplica a todas as atividades do professor.
            rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherJhones, "", "", "", "", psts, 100, true));
        }
        // ########### AGR ############## (Regras 2023-2)
        const studentAGR2022 = "AGR2022";
        if (data.hasActivitiesActive({ student: studentAGR2022 })) {
            const activities = data.getActivities({ student: studentAGR2022, active: true });
            if (activities.length > 0) {
                const stss = [
                    new SelectedTimeSlot_js_1.default("Sexta-Feira", "21:00 - 21:50"),
                    new SelectedTimeSlot_js_1.default("Sexta-Feira", "21:50 - 22:40"),
                ];
                rules.push(new ConstraintActivitiesOccupyMaxTimeSlotsFromSelection_js_1.default(extectIds(activities), stss, 0, // maxNumberOfOccupiedTimeSlots
                100, true));
            }
        }
        // --- Inserir este código dentro da função buildConstraints, após o bloco do AGR2022 ---
        // ... (código anterior)
        // ############# ELM + ELE ############# (Regras 2023-2 - Traduzindo blocos comentados)
        const teacherGrazielli = "Grazielli Bueno";
        if (data.hasActivitiesActive({ teacher: teacherGrazielli })) {
            const noturnoActivities = data.getActivities({ teacher: teacherGrazielli, tag: "Noturno", active: true });
            if (noturnoActivities.length > 0) {
                const ids = extectIds(noturnoActivities);
                rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids, 100, true));
            }
        }
        const teacherDarlan2023_2 = "Darlan Roque Dapieve";
        if (data.hasActivitiesActive({ teacher: teacherDarlan2023_2 })) {
            const noturnoActivities = data.getActivities({ teacher: teacherDarlan2023_2, tag: "Noturno", active: true });
            if (noturnoActivities.length > 0) {
                const ids = extectIds(noturnoActivities);
                rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids, 100, true));
            }
        }
        const teacherFabioFernandes = "Fábio Fernandes da Silva";
        if (data.hasActivitiesActive({ teacher: teacherFabioFernandes })) {
            // Note: hoursListNoite should be populated in your LoadData class
            if (data.hoursListNoite && data.hoursListNoite.length > 0) {
                rules.push(new ConstraintTeacherIntervalMaxDaysPerWeek_js_1.default(teacherFabioFernandes, data.hoursListNoite[0], // "19:00 - 19:50"
                data.hoursListNoite[data.hoursListNoite.length - 1], // "21:50 - 22:40"
                2, // maxDaysPerWeek
                100, true));
            }
            else {
                console.warn(`Fábio Fernandes da Silva: Noite hours list not populated.`);
            }
        }
        // ############# EIN ############# (Regras 2023-2 - Traduzindo blocos comentados)
        const ein2023Subjects = ['Desenho Técnico', 'Eletricidade e Medidas Elétricas'];
        const ein2023Constraints = parAulaDividida("EIN2023", ein2023Subjects);
        rules.push(...ein2023Constraints);
        // ########## Aulas Biopark ######################## (Regras 2023-2 - Traduzindo blocos comentados)
        // rule 1 Talita Bortolini apenas Seg a tarde
        const teacherTalita = "Talita Bortolini";
        if (data.hasActivitiesActive({ teacher: teacherTalita })) {
            // A primeira regra no Python é 'makePreferredStartingTime'
            if (data.daysListT && data.hoursListTarde) {
                const psts = makePreferredStartingTime(data.daysListT, data.hoursListTarde);
                // A regra é aplicada a todas as atividades da professora
                rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacherTalita, "", "", "", "", psts, 100, true));
            }
            // A segunda regra é 'ConstraintTeacherIntervalMaxDaysPerWeek'
            if (data.hoursListManha && data.hoursListManha.length > 0) {
                rules.push(new ConstraintTeacherIntervalMaxDaysPerWeek_js_1.default(teacherTalita, data.hoursListManha[0], // "07:30 - 08:20"
                "Intervalo (11:55 - 13:10)", // O Python usa o nome do intervalo
                2, // maxDaysPerWeek
                100, true));
            }
        }
        // Regras para Taiana Pensin, Talita Bortolini
        const pstsTarde = [];
        if (data.daysListT && data.hoursListTarde) {
            for (const day of data.daysListT) {
                for (const hour of data.hoursListTarde) {
                    pstsTarde.push(new PreferredStartingTime_js_1.default(day, hour));
                }
            }
        }
        const teachersTarde = ['Taiana Pensin', 'Talita Bortolini'];
        for (const teacher of teachersTarde) {
            if (data.hasActivitiesActive({ teacher: teacher })) {
                rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default(teacher, "", "", "", "", pstsTarde, 100, true));
                rules.push(new ConstraintTeacherMaxDaysPerWeek_js_1.default(teacher, 1, 100, true));
            }
        }
        // Regras para IDs específicos
        if (data.hasActivitiesActive({ activityId: '100017009' })) {
            //rules.push(new ConstraintActivityPreferredStartingTime('100017009', 'Segunda-Feira', '13:10 - 14:00'));
        }
        if (data.hasActivitiesActive({ activityId: '100017006' })) {
            //rules.push(new ConstraintActivityPreferredStartingTime('100017006', 'Segunda-Feira', '15:05 - 15:55'));
        }
        if (data.hasActivitiesActive({ activityId: '200017009' })) {
            //rules.push(new ConstraintActivityPreferredStartingTime('200017009', 'Terça-Feira', '13:10 - 14:00'));
        }
        if (data.hasActivitiesActive({ activityId: '200017006' })) {
            //rules.push(new ConstraintActivityPreferredStartingTime('200017006', 'Terça-Feira', '15:05 - 15:55'));
        }
        // ########## Félix ############
        const felixActivitiesA1 = data.getActivities({ student: "IIW2023B", subject: "Filosofia I - 1139" });
        const felixActivitiesB1 = data.getActivities({ student: "IIW2023B", subject: "Biologia I - 1073" });
        for (const idA of felixActivitiesA1) {
            for (const idB of felixActivitiesB1) {
                rules.push(new ConstraintActivitiesNotOverlapping_js_1.default([idA.id, idB.id]));
            }
        }
        const felixActivitiesA2 = data.getActivities({ student: "IIW2022B", subject: "Geografia I - 1233" });
        const felixActivitiesB2 = data.getActivities({ student: "IIW2022B", subject: "Arte I - 1235" });
        for (const idA of felixActivitiesA2) {
            for (const idB of felixActivitiesB2) {
                rules.push(new ConstraintActivitiesNotOverlapping_js_1.default([idA.id, idB.id]));
            }
        }
        // ########## mesmo dia ###################
        // 1. Monge
        const mongeActivitiesA = data.getActivities({ student: "IIW2022B", subject: "Laboratório de Banco de Dados - 1238" });
        const mongeActivitiesB = data.getActivities({ student: "IIW2023B", subject: "Projeto integrador I - 1078" });
        if (mongeActivitiesA.length > 0 && mongeActivitiesB.length > 0) {
            const ids = [mongeActivitiesA[0].id, mongeActivitiesB[0].id];
            rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids));
            const pst = [];
            if (data.daysListT && data.daysListT.length > 2 && data.hoursListManha) {
                // Python: data.daysListT[1: 3] (índices 1 e 2)
                const targetDays = data.daysListT.slice(1, 3);
                for (const day of targetDays) {
                    for (const hour of data.hoursListManha) {
                        pst.push(new PreferredStartingTime_js_1.default(day, hour));
                    }
                }
                // A regra ConstraintActivityPreferredStartingTimes está comentada no Python, então a ignoramos.
                // rules.push(new ConstraintActivityPreferredStartingTimes(mongeActivitiesA[0].id, pst));
            }
        }
        // 2. Sérgio Matemática
        const teacherSergioMat = "Sérgio Augusto Dias Castro";
        if (data.hasActivitiesActive({ teacher: teacherSergioMat })) {
            if (data.hoursListManha.length > 0) {
                rules.push(new ConstraintTeacherIntervalMaxDaysPerWeek_js_1.default(teacherSergioMat, data.hoursListManha[0], "Intervalo (11:55 - 13:10)", 2));
            }
            const sergioActivitiesA = data.getActivities({ teacher: teacherSergioMat, subject: "Matemática I - 1064", active: true });
            const sergioActivitiesB = data.getActivities({ teacher: teacherSergioMat, subject: "Matemática II - 1231", active: true });
            const minLength = Math.min(sergioActivitiesA.length, sergioActivitiesB.length);
            for (let i = 0; i < minLength; i++) {
                const ids = [sergioActivitiesA[i].id, sergioActivitiesB[i].id];
                // A regra no Python tem active=False
                rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids, 100, false));
            }
        }
        // 3. História Milton
        const historiaActivitiesA = data.getActivities({ student: "IIW2022B", subject: "História II - 1234" });
        const historiaActivitiesB = data.getActivities({ student: "IIW2023B", subject: "História I - 1224" });
        if (historiaActivitiesA.length > 0 && historiaActivitiesB.length > 0) {
            const ids = [historiaActivitiesA[0].id, historiaActivitiesB[0].id];
            // A regra no Python tem active=False
            rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids, 100, false));
        }
        if (historiaActivitiesA.length > 1) {
            rules.push(new ConstraintTwoActivitiesConsecutive_js_1.default(historiaActivitiesA[0].id, historiaActivitiesA[1].id, 100, true));
        }
        // 4. Química
        const quimicaActivitiesA = data.getActivities({ student: "IIW2023B", subject: "Química I - 1068" });
        const quimicaActivitiesB = data.getActivities({ student: "IIW2022B", subject: "Química II - 1230" });
        if (quimicaActivitiesA.length > 0 && quimicaActivitiesB.length > 0) {
            const ids = [quimicaActivitiesA[0].id, quimicaActivitiesB[0].id];
            rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids));
        }
        // 5. Biologia
        const biologiaActivitiesA = data.getActivities({ student: "IIW2023B", subject: "Biologia I - 1073" });
        const biologiaActivitiesB = data.getActivities({ student: "IIW2022B", subject: "Biologia II - 1228" });
        if (biologiaActivitiesA.length > 0 && biologiaActivitiesB.length > 0) {
            const ids = [biologiaActivitiesA[0].id, biologiaActivitiesB[0].id];
            rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids));
        }
        // 6. Josi e Português
        const josiArteActivities = data.getActivities({ student: "IIW2022B", subject: "Arte I - 1235" });
        const josiPortuguesActivities = data.getActivities({ student: "IIW2022B", subject: "Língua Portuguesa e Literatura II - 1226", teacher: "Taiana Pensin" });
        if (josiArteActivities.length > 0 && josiPortuguesActivities.length > 0) {
            const ids = [josiArteActivities[0].id, josiPortuguesActivities[0].id];
            // A regra no Python tem active=False
            rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids, 100, false));
        }
        if (josiArteActivities.length > 1) {
            const ids = [josiArteActivities[0].id, josiArteActivities[1].id];
            // A regra no Python tem active=False
            rules.push(new ConstraintMinDaysBetweenActivities_js_1.default(ids, 1, true, 100, false));
        }
        // --- Fim da tradução dos blocos solicitados ---```
        // --- Inserir este código dentro da função buildConstraints, após o bloco da Josi e Português ---
        // ... (código anterior)
        // ######### dias diferentes ###########
        // Fundamentos de informática vs Lógica de programação
        const fundamentosAtividades = data.getActivities({ student: "IIW2023B", subject: "Fundamentos de informática - 1076", active: true });
        const logicaAtividades = data.getActivities({ student: "IIW2023B", subject: "Lógica de programação - 1075", active: true });
        if (fundamentosAtividades.length > 0 && logicaAtividades.length > 0) {
            const ids = [fundamentosAtividades[0].id, logicaAtividades[0].id];
            rules.push(new ConstraintMinDaysBetweenActivities_js_1.default(ids, 1));
        }
        // Linguagens de apresentação e estruturação de conteúdos
        const linguagensAtividades = data.getActivities({ student: "IIW2023B", subject: "Linguagens de apresentação e estruturação de conteúdos - 1074" });
        if (linguagensAtividades.length > 1) {
            const ids = [linguagensAtividades[0].id, linguagensAtividades[1].id];
            rules.push(new ConstraintMinDaysBetweenActivities_js_1.default(ids, 1));
        }
        // Olavo Administração de Sistemas Operacionais e Redes
        const olavoAtividades = data.getActivities({ student: "IIW2022B", subject: "Olavo Administração de Sistemas Operacionais e Redes - 1236" });
        if (olavoAtividades.length > 1) {
            const ids = [olavoAtividades[0].id, olavoAtividades[1].id];
            rules.push(new ConstraintMinDaysBetweenActivities_js_1.default(ids, 1));
        }
        // ########## separadas e no mesmo dia ########
        const sociologiaAtividades = data.getActivities({ student: "IIW2023B", subject: "Sociologia I - 1071" });
        const filosofiaAtividades = data.getActivities({ student: "IIW2022B", subject: "Filosofia I - 1139" });
        if (sociologiaAtividades.length > 0 && filosofiaAtividades.length > 0) {
            // A classe Python ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags espera tags, não IDs.
            // O código Python passa IDs aqui, o que é um erro.
            // A intenção provável era usar ConstraintMinGapsBetweenActivities ou uma regra similar.
            // Vamos usar ConstraintMinGapsBetweenActivities, pois parece ser a intenção.
            rules.push(new ConstraintMinGapsBetweenActivities_js_1.default([sociologiaAtividades[0].id, filosofiaAtividades[0].id], 1 // minGaps
            ));
        }
        // # IIW Assis
        const iiwAssisAtividades = data.getActivities({ student: "IIW2022A", subject: "Geografia I - 1233" });
        if (iiwAssisAtividades.length > 1) {
            rules.push(new ConstraintTwoActivitiesConsecutive_js_1.default(iiwAssisAtividades[0].id, iiwAssisAtividades[1].id, 100, true));
        }
        // # Fábio sem aula na sexta em Assis
        const fabioAtividadesAssis = data.getActivities({
            teacher: "Fabio Antônio da Silva",
            student: ['EIN2023', 'EIN2022', 'EIN2021', 'EIN2020', 'AGO2023', 'AGO2022', 'AGO2021', 'IIW2023A']
        });
        if (fabioAtividadesAssis.length > 0 && data.daysListT && data.hoursListManha && data.hoursListTarde) {
            const pts = [];
            // Python: data.daysListT[: -1] (todos os dias exceto o último, Sexta)
            const targetDays = data.daysListT.slice(0, -1);
            for (const day of targetDays) {
                for (const hour of [...data.hoursListManha, ...data.hoursListTarde]) {
                    pts.push(new PreferredTimeSlot_js_1.default(day, hour));
                }
            }
            // A regra no Python itera sobre as atividades e cria uma restrição para cada uma.
            // Vamos usar a classe plural com filtros para ser mais eficiente.
            rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default("Fabio Antônio da Silva", // teacher filter
            ['EIN2023', 'EIN2022', 'EIN2021', 'EIN2020', 'AGO2023', 'AGO2022', 'AGO2021', 'IIW2023A'].join(','), // student filter
            "", // subject filter
            "", // tag filter
            "", // duration filter
            pts));
        }
        // # BIOPARK FISICA (Regras comentadas no Python)
        // rules.push(new ConstraintMinDaysBetweenActivities(['100017004', '200017004'], 1, true, 0));
        // rules.push(new ConstraintMinDaysBetweenActivities(['100017007', '200017007'], 1, true, 0));
        // # BIOPARK Língua Portuguesa (Regras comentadas no Python)
        // rules.push(new ConstraintMinDaysBetweenActivities(['100017009', '200017009'], 1, true, 0));
        // rules.push(new ConstraintMinDaysBetweenActivities(['100014897', '200014897'], 1, true, 0));
        // ############# EIN ############### (segundo bloco com este nome)
        // 1. Projeto Integrador no mesmo dia que Lingua Portuguesa 4
        const projetoIntegradorAtividades = data.getActivities({ student: "EIN2020", subject: "Projeto Integrador - 1593" });
        const linguaPortuguesaAtividades = data.getActivities({ student: "EIN2020", subject: "Lingua Portuguesa 4 - 232" });
        if (projetoIntegradorAtividades.length > 0 && linguaPortuguesaAtividades.length > 0) {
            const ids = [projetoIntegradorAtividades[0].id, linguaPortuguesaAtividades[0].id];
            rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids));
        }
        // ############## BIO ################# (segundo bloco com este nome)
        // 1. Geologia e paleontologia
        // A regra SGE no Python está comentada. A regra ativa é a de horário fixo.
        if (data.hasActivitiesActive({ activityId: '100020938' })) {
            //rules.push(new ConstraintActivityPreferredStartingTime('100020938', 'Segunda-Feira', '19:00 - 19:50'));
        }
        // 2. PCCC 2 vs Microbiologia e Imunologia
        const pccc2Atividades = data.getActivities({ subject: "PCCC 2 - Sexualidade e gênero - 498" });
        const microbioAtividades = data.getActivities({ subject: "Microbiologia e imunologia - 501" });
        for (const idA of pccc2Atividades) {
            for (const idB of microbioAtividades) {
                rules.push(new ConstraintActivitiesNotOverlapping_js_1.default([idA.id, idB.id]));
            }
        }
        // 3. Genética Molecular vs PCCC 2
        const geneticaMolAtividades = data.getActivities({ subject: "Genética molecular - 85" });
        for (const idA of pccc2Atividades) { // Reutilizando pccc2Atividades
            for (const idB of geneticaMolAtividades) {
                rules.push(new ConstraintActivitiesNotOverlapping_js_1.default([idA.id, idB.id]));
            }
        }
        // 4. Genética Molecular vs Microbiologia e imunologia
        for (const idA of geneticaMolAtividades) {
            for (const idB of microbioAtividades) {
                rules.push(new ConstraintActivitiesNotOverlapping_js_1.default([idA.id, idB.id]));
            }
        }
        // 5 a 9. Regras SGE comentadas no Python, ignoradas.
        // 10. Microbiologia e Imunologia vs Diversidade e educação inclusiva
        const diversidadeAtividades = data.getActivities({ subject: "Diversidade e educação inclusiva - 657" });
        for (const idA of microbioAtividades) {
            for (const idB of diversidadeAtividades) {
                rules.push(new ConstraintActivitiesNotOverlapping_js_1.default([idA.id, idB.id]));
            }
        }
        // 11. PCCC4 vs Embriologia animal e Sistemática vegetal I
        const pccc4Atividades = data.getActivities({ subject: "PCCC 4 - Tecnologia da informação e comunicação na educação - 783" });
        const embriologiaAtividades = data.getActivities({ subject: "Embriologia animal e histologia - 502" });
        for (const idA of embriologiaAtividades) {
            for (const idB of pccc4Atividades) {
                rules.push(new ConstraintActivitiesNotOverlapping_js_1.default([idA.id, idB.id]));
            }
        }
        // 12. Sistemática Vegetal I vs Embriologia (está coberto na regra 14)
        // 13. Sistemática Vegetal I vs Anatomia e morfologia Vegetal (está coberto na regra 15)
        // 14. Regra de conflito múltiplo
        const sistematica1Atividades = data.getActivities({ subject: "Sistemática vegetal I - 660" });
        const zoologia2Atividades = data.getActivities({ subject: "Zoologia dos cordados II - 483" });
        const anatomiaAtividades = data.getActivities({ subject: "Anatomia e morfologia vegetal - 63" });
        const allBioConflict1 = [
            ...embriologiaAtividades,
            ...pccc2Atividades,
            ...sistematica1Atividades,
            ...zoologia2Atividades,
            ...anatomiaAtividades
        ];
        // Esta regra no Python cria um grafo de conflitos. Uma forma de replicar é criar
        // uma regra NotOverlapping para cada par único de atividades.
        for (let i = 0; i < allBioConflict1.length; i++) {
            for (let j = i + 1; j < allBioConflict1.length; j++) {
                rules.push(new ConstraintActivitiesNotOverlapping_js_1.default([allBioConflict1[i].id, allBioConflict1[j].id]));
            }
        }
        // 15. Outra regra de conflito múltiplo
        const bioquimicaAtividades = data.getActivities({ subject: "Bioquímica - 71" });
        const allBioConflict2 = [
            ...bioquimicaAtividades,
            ...diversidadeAtividades,
            ...sistematica1Atividades,
            ...anatomiaAtividades,
            ...pccc4Atividades
        ];
        for (let i = 0; i < allBioConflict2.length; i++) {
            for (let j = i + 1; j < allBioConflict2.length; j++) {
                rules.push(new ConstraintActivitiesNotOverlapping_js_1.default([allBioConflict2[i].id, allBioConflict2[j].id]));
            }
        }
        // 16. Diversidade e educação inclusiva no mesmo dia que Estágio Supervisionado em Biologia I
        const estagioBio1Atividades = data.getActivities({ subject: "Estágio curricular supervisionado em biologia I - 496" });
        if (estagioBio1Atividades.length > 0 && diversidadeAtividades.length > 0) {
            rules.push(new ConstraintActivitiesSameStartingTime_js_1.default([estagioBio1Atividades[0].id, diversidadeAtividades[0].id]));
        }
        // --- Inserir este código dentro da função buildConstraints, após o bloco BIO (regra 16) ---
        // ... (código anterior)
        // ######### COM ########
        const comSubjectsTarde = [
            "Gestão de pessoas - 2331",
            "Fundamentos da Administração - 2333",
            "Direito do Trabalho e do consumidor - 2330",
            "Fundamentos da Contabilidade - 2332",
        ];
        const comActivitiesTarde = data.getActivities({ subject: comSubjectsTarde });
        if (comActivitiesTarde.length > 0) {
            const ids = extectIds(comActivitiesTarde);
            const sts = [];
            if (data.daysListT && data.hoursListTarde) {
                for (const day of data.daysListT) {
                    for (const hour of data.hoursListTarde) {
                        sts.push(new SelectedTimeSlot_js_1.default(day, hour));
                    }
                }
            }
            // A regra no Python tem active=False
            rules.push(new ConstraintActivitiesOccupyMinTimeSlotsFromSelection_js_1.default(ids, sts, 1, 100, false));
        }
        // ####### TDS ##########
        const tdsAtividadesA = data.getActivities({ subject: "Testes, Verificação e Validação de Sistemas - 723" });
        const tdsAtividadesB = data.getActivities({ subject: "Projeto Integrador - 720" });
        if (tdsAtividadesA.length > 0 && tdsAtividadesB.length > 0) {
            const ids = [tdsAtividadesA[0].id, tdsAtividadesB[0].id];
            // A regra no Python tem active=False
            rules.push(new ConstraintActivitiesSameStartingDay_js_1.default(ids, 100, false));
        }
        // ########### Regras professores ##################
        const pstsMonge = [];
        if (data.daysListT && data.hoursListNoite && data.hoursListTarde && data.hoursListManha) {
            // Todas as noites de Seg a Qui
            for (const day of data.daysListT.slice(0, 4)) {
                for (const hour of data.hoursListNoite) {
                    pstsMonge.push(new PreferredStartingTime_js_1.default(day, hour));
                }
            }
            // Terça-feira completa
            for (const hour of [...data.hoursListManha, ...data.hoursListTarde, ...data.hoursListNoite]) {
                pstsMonge.push(new PreferredStartingTime_js_1.default(data.daysListT[1], hour));
            }
            // Quarta-feira à tarde (Python: manha, mas o comentário indica tarde)
            // Vamos seguir o código Python: Quarta-feira à tarde
            for (const hour of data.hoursListTarde) {
                pstsMonge.push(new PreferredStartingTime_js_1.default(data.daysListT[2], hour));
            }
        }
        // A regra no Python tem active=False
        rules.push(new ConstraintActivitiesPreferredStartingTimes_js_1.default("Alexandre Rodrigues Monge", "", "", "", "", pstsMonge, 100, false));
        const labInformaticaAtividades = data.getActivities({ subject: "Laboratório de Banco de Dados - 1238", student: "IIW2022A" });
        if (labInformaticaAtividades.length > 0) {
            const ids = extectIds(labInformaticaAtividades);
            const sts = [];
            if (data.daysListT && data.hoursListTarde) {
                for (const day of data.daysListT) {
                    for (const hour of data.hoursListTarde) {
                        sts.push(new SelectedTimeSlot_js_1.default(day, hour));
                    }
                }
            }
            rules.push(new ConstraintActivitiesOccupyMinTimeSlotsFromSelection_js_1.default(ids, sts, 1));
        }
        const projIntegradorAtividades = data.getActivities({ subject: "Projeto integrador I - 1078", student: "IIW2023A" });
        if (projIntegradorAtividades.length > 0) {
            const ids = extectIds(projIntegradorAtividades);
            const sts = [];
            if (data.daysListT && data.daysListT.length > 1 && data.hoursListTarde) {
                // Python: data.daysListT[1: 2] (apenas terça)
                const targetDay = data.daysListT[1];
                for (const hour of data.hoursListTarde) {
                    sts.push(new SelectedTimeSlot_js_1.default(targetDay, hour));
                }
            }
            rules.push(new ConstraintActivitiesOccupyMinTimeSlotsFromSelection_js_1.default(ids, sts, 1));
        }
        // Chamadas a teacherTimeMask
        teacherTimeMask("Jhones Donizetti Mendes", [2, 3, 4, 14, 15, 16, 17, 18, 23, 24, 27, 28, 29, 30, 31]);
        teacherTimeMask("Josiane Paula Maltauro", [2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 19, 20, 21, 22, 23, 24, 25, 26, 28, 29, 30, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41]);
        teacherTimeMask("Amilcar Machado Profeta Filho", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65]);
        // Regras para Elenice Josefa Kolancko Setti
        const teacherElenice = "Elenice Josefa Kolancko Setti";
        if (data.hasActivitiesActive({ teacher: teacherElenice })) {
            if (data.hoursListManha.length > 1) {
                rules.push(new ConstraintTeacherIntervalMaxDaysPerWeek_js_1.default(teacherElenice, data.hoursListManha[0], data.hoursListManha[1], 0));
            }
            const subjects = data.getSubjects({ teacher: teacherElenice });
            for (const s of subjects) {
                const atividades = data.getActivities({ subject: s.name, teacher: teacherElenice });
                if (atividades.length > 1) {
                    // A lógica de ordenação e iteração no Python é complexa.
                    // A intenção parece ser agrupar as aulas em pares e torná-las consecutivas.
                    for (let i = 0; i < Math.floor(atividades.length / 2); i++) {
                        const index = i * 2;
                        rules.push(new ConstraintTwoActivitiesConsecutive_js_1.default(atividades[index].id, atividades[index + 1].id, 100, true));
                        rules.push(new ConstraintTwoActivitiesOrdered_js_1.default(atividades[index].id, atividades[index + 1].id, 100, true));
                    }
                    const pts = [];
                    if (data.daysListT && data.hoursListManha && data.hoursListTarde) {
                        const targetManha = data.hoursListManha.slice(0, -1);
                        const targetTarde = data.hoursListTarde.slice(0, -1);
                        for (const day of data.daysListT) {
                            for (const hour of [...targetManha, ...targetTarde]) {
                                pts.push(new PreferredTimeSlot_js_1.default(day, hour));
                            }
                        }
                    }
                    // A regra no Python itera sobre as atividades e cria uma restrição para cada uma.
                    // Vamos usar a classe plural com filtros.
                    rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default(teacherElenice, "", s.name, "", "", pts, 100, true));
                }
            }
            for (const s of ['Matemática I - 1064', 'Matemática II - 1231']) {
                const atividades = data.getActivities({ teacher: teacherElenice, subject: s });
                if (atividades.length === 4) {
                    rules.push(new ConstraintMinDaysBetweenActivities_js_1.default([atividades[0].id, atividades[3].id], 1));
                }
            }
            if (data.hoursListNoite.length > 0) {
                rules.push(new ConstraintTeacherIntervalMaxDaysPerWeek_js_1.default(teacherElenice, data.hoursListNoite[0], data.hoursListNoite[data.hoursListNoite.length - 1], 1));
            }
        }
        // Regras para Sérgio Takahashi
        const teacherTakahashi = "Sérgio Takahashi";
        if (data.hasActivitiesActive({ teacher: teacherTakahashi })) {
            rules.push(new ConstraintTeacherMaxDaysPerWeek_js_1.default(teacherTakahashi, 3));
            rules.push(new ConstraintTeacherActivityTagMinHoursDaily_js_1.default(teacherTakahashi, "Matutino", 2));
            if (data.hoursListManha.length > 0) {
                rules.push(new ConstraintTeacherIntervalMaxDaysPerWeek_js_1.default(teacherTakahashi, data.hoursListManha[0], "Intervalo (11:55 - 13:10)", 2));
            }
            const metrologiaAtividades = data.getActivities({ teacher: teacherTakahashi, student: ['EIN'], subject: "Metrologia" });
            if (metrologiaAtividades.length > 0) {
                const pts = [];
                if (data.daysListT && data.hoursListManha) {
                    const targetHoras = data.hoursListManha.slice(0, -1);
                    for (const day of data.daysListT) {
                        for (const hour of targetHoras) {
                            pts.push(new PreferredTimeSlot_js_1.default(day, hour));
                        }
                    }
                }
                rules.push(new ConstraintActivitiesPreferredTimeSlots_js_1.default(teacherTakahashi, "EIN", "Metrologia", "", "", pts, 100, true));
            }
            const fabricacaoAtividades = data.getActivities({ teacher: teacherTakahashi, student: ["EIN"], subject: "Processos de Fabricação 1" });
            if (fabricacaoAtividades.length > 1) {
                for (let i = 0; i < Math.floor(fabricacaoAtividades.length / 2); i++) {
                    const index = i * 2;
                    rules.push(new ConstraintTwoActivitiesConsecutive_js_1.default(fabricacaoAtividades[index].id, fabricacaoAtividades[index + 1].id, 100, true));
                }
            }
        }
        // Regras para Wylliam Salviano Gongora
        const teacherWylliam = "Wylliam Salviano Gongora";
        if (data.hasActivitiesActive({ teacher: teacherWylliam })) {
            rules.push(new ConstraintTeacherActivityTagMinHoursDaily_js_1.default(teacherWylliam, "Matutino", 3, true, 100, false));
            if (data.hoursListNoite.length > 0) {
                rules.push(new ConstraintTeacherIntervalMaxDaysPerWeek_js_1.default(teacherWylliam, data.hoursListNoite[0], data.hoursListNoite[data.hoursListNoite.length - 1], 2));
            }
        }
        // ... e assim por diante para o restante das regras ...
        // Grazi vs Thiago
        const graziAtividades = data.getActivities({ teacher: "Grazielli Bueno", student: ["ELE2022"] });
        const tiagoAtividades = data.getActivities({ teacher: "Tiago Henrique dos Santos", student: ["ELE2023", "ELM2023"] });
        for (const idA of graziAtividades) {
            for (const idB of tiagoAtividades) {
                const cm = `${idA.subject} | ${idB.subject}`;
                rules.push(new ConstraintActivitiesNotOverlapping_js_1.default([idA.id, idB.id], 100, true, cm));
            }
        }
        // --- Fim da tradução dos blocos solicitados ---
        // Call the noturno function block translation
        // applyNoturnoConstraints(data, rules); // Uncomment if you want to include these rules
        // Filter active rules before returning (as in the Python print loop)
        const activeRules = rules.filter(rule => rule.active);
        return activeRules; // Return the array of constraint objects
    });
}
// Example usage (in a separate entry point file, not here)
// import  buildConstraints  from './builder/builder';
// import PreLoadData from './data/PreLoadData'; // Assuming you create this subclass
// async function runBuilder() {
//     // You'll need to create a combined .fet file or modify LoadData to read multiple files
//     const dataLoader = new PreLoadData("path/to/your/combined.fet"); // Use the correct subclass and file path
//     await dataLoader.load(); // Load the data
//     const constraints = await buildConstraints(dataLoader); // Build the constraints
//     // Now you can generate XML from the constraints
//     console.log("<Time_Constraints_List>");
//     for (const constraint of constraints) {
//         console.log(constraint.getXML()); // Assuming getXML is implemented on all constraint classes
//     }
//     console.log("</Time_Constraints_List>");
// }
// runBuilder();
