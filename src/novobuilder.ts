
// src/builder/builder.ts
import { RuleConfig, CourseRule, PrioritizeSubjectsAtEndOfDayRule, AlignDoubleClassesInNightShiftRule } from './types.js'; // <<< ADICIONE ESTA LINHA NO TOPO
import { LoadDataFull } from './data/LoadDataFull.js';

import Constraint from './models/Constraint.js';
import ConstraintActivitiesPreferredTimeSlots from './models/ConstraintActivitiesPreferredTimeSlots.js';
import ConstraintTeacherMaxDaysPerWeek from './models/ConstraintTeacherMaxDaysPerWeek.js';
import ConstraintActivityPreferredStartingTimes from './models/ConstraintActivityPreferredStartingTime.js'; // Singular version
import Activity from './models/Activity.js'; // Import necessary models
import PreferredStartingTime from './models/PreferredStartingTime.js';
import SelectedTimeSlot from './models/SelectedTimeSlot.js';


import ConstraintTeachersMinRestingHours from './models/ConstraintTeachersMinRestingHoursCustom.js';

// Import specific constraints used by helpers and main logic
import ConstraintTwoActivitiesConsecutive from './models/ConstraintTwoActivitiesConsecutive.js';
import ConstraintActivitiesPreferredStartingTimes from './models/ConstraintActivitiesPreferredStartingTimes.js'; // Filtered version
import ConstraintActivityPreferredStartingTimeUp from './models/ConstraintActivityPreferredStartingTimeUp.js'; // Singular version
import ConstraintActivityEndsStudentsDay from './models/ConstraintActivityEndsStudentsDay.js';
import PreferredTimeSlot from './models/PreferredTimeSlot.js';
import ConstraintActivitiesNotOverlapping from './models/ConstraintActivitiesNotOverlapping.js';
import ConstraintActivitiesSameStartingDay from './models/ConstraintActivitiesSameStartingDay.js';
import ConstraintMinGapsBetweenActivities from './models/ConstraintMinGapsBetweenActivities.js';
import ConstraintTeacherActivityTagMinHoursDaily from './models/ConstraintTeacherActivityTagMinHoursDaily.js';
import ConstraintTeacherIntervalMaxDaysPerWeek from './models/ConstraintTeacherIntervalMaxDaysPerWeek.js';
import ConstraintMaxDaysBetweenActivities from './models/ConstraintMaxDaysBetweenActivities.js';
import ConstraintActivitiesOccupyMaxTimeSlotsFromSelection from './models/ConstraintActivitiesOccupyMaxTimeSlotsFromSelection.js';
import ConstraintActivitiesMinSimultaneousInSelectedTimeSlots from './models/ConstraintActivitiesMinSimultaneousInSelectedTimeSlots.js';
import ConstraintTwoSetsOfActivitiesOrdered from './models/ConstraintTwoSetsOfActivitiesOrdered.js';
//import  ConstraintActivityPreferredRoom  from '../models/ConstraintActivityPreferredRoom'; // For SalaFixa logic if moved here

import ConstraintTeacherMaxDaysPerWeekTeacherMax from './models/ConstraintTeacherMaxDaysPerWeek.js'; // Herda de TeacherMax (renomeada para evitar conflito)
import ConstraintActivityPreferredTimeSlotsOneActivity from './models/ConstraintActivityPreferredTimeSlots.js'; // Herda de OneActivity (para uma única atividade)
import ConstraintTeacherMaxDaysPerWeekTimeConstraint from './models/ConstraintTeachersMaxDaysPerWeek.js'; // Herda de TimeConstraint (para todos os professores) - Verificar se é usada aqui ou em outro script
import ConstraintTeacherMaxGapsPerWeek from './models/ConstraintTeacherMaxGapsPerWeek.js'; // Herda de TeacherMax
import ConstraintTeacherMaxGapsPerDay from './models/ConstraintTeacherMaxGapsPerDay.js'; // Herda de TeacherMax
import ConstraintTeacherMinHoursDaily from './models/ConstraintTeacherMinHoursDaily.js'; // Herda de OneTeacher
import ConstraintTeacherActivityTagMaxHoursDaily from './models/ConstraintTeacherActivityTagMaxHoursDaily.js'; // Herda de OneTeacher
import ConstraintTeacherMaxHoursDailyInInterval from './models/ConstraintTeacherMaxHoursDailyInInterval.js'; // Herda de OneTeacher
import ConstraintTeacherMinRestingHoursOneTeacher from './models/ConstraintTeacherMinRestingHours.js'; // Herda de OneTeacher (para um único professor)
import ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags from './models/ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags.js'; // Herda de FirstSecondActivityTag
import ConstraintTwoActivitiesGrouped from './models/ConstraintTwoActivitiesGrouped.js'; // Herda de FirstSecondActivityId
import ConstraintTwoActivitiesOrdered from './models/ConstraintTwoActivitiesOrdered.js'; // Herda de FirstSecondActivityId
import ConstraintTwoActivitiesOrderedIfSameDay from './models/ConstraintTwoActivitiesOrderedIfSameDay.js'; // Herda de FirstSecondActivityId
import ConstraintStudentsSetEarlyMaxBeginningsAtSecondHour from './models/ConstraintStudentsSetEarlyMaxBeginningsAtSecondHour.js'; // Herda de OneStudent
import ConstraintStudentsSetMaxHoursDaily from './models/ConstraintStudentsSetMaxHoursDaily.js'; // Herda de OneStudent
import ConstraintStudentsSetIntervalMaxDaysPerWeek from './models/ConstraintStudentsSetIntervalMaxDaysPerWeek.js'; // Herda de OneStudent
import ConstraintStudentsSetMaxGapsPerWeek from './models/ConstraintStudentsSetMaxGapsPerWeek.js'; // Herda de OneStudent
import ConstraintStudentsSetMaxGapsPerDay from './models/ConstraintStudentsSetMaxGapsPerDay.js';


import ConstraintStudentsSetMinHoursDaily from './models/ConstraintStudentsSetMinHoursDaily.js'; // Herda de OneStudent
import ConstraintStudentsSetActivityTagMinHoursDaily from './models/ConstraintStudentsSetActivityTagMinHoursDaily.js'; // Herda de OneStudent
import ConstraintStudentsSetMaxDaysPerWeekOneStudent from './models/ConstraintStudentsSetMaxDaysPerWeek.js'; // Herda de OneStudent (para um único conjunto de alunos)

import ConstraintActivitiesOccupyMinTimeSlotsFromSelection from './models/ConstraintActivitiesOccupyMinTimeSlotsFromSelection.js';
import ConstraintActivityPreferredStartingTime from './models/ConstraintActivityPreferredStartingTime.js';
import ConstraintMinDaysBetweenActivities from './models/ConstraintMinDaysBetweenActivities.js';
import ConstraintActivitiesSameStartingTime from './models/ConstraintActivitiesSameStartingTime.js';
//import ConstraintTeacherNotAvailableTimes from '../models/ConstraintTeacherNotAvailableTimes.js';

import { default as ConstraintTeachersMaxDaysPerWeek_Geral } from './models/ConstraintTeachersMaxDaysPerWeek.js';
import { default as ConstraintTeacherMaxDaysPerWeek_Individual } from './models/ConstraintTeacherMaxDaysPerWeek.js';

import ConstraintTeacherMaxSpanPerDay from './models/ConstraintTeacherMaxSpanPerDay.js';

import Teacher from './models/Teacher.js';

// ... Importe TODAS as classes de Constraint necessárias

// Importe o arquivo JSON
import * as ruleConfigJson from './rules.config.json';
import ConstraintTeacherMaxHoursDaily from './models/ConstraintTeacherMaxHoursDaily.js';
import ConstraintActivityPreferredTimeSlots from './models/ConstraintActivityPreferredTimeSlots.js';
const ruleConfig = ruleConfigJson as unknown as RuleConfig;


export async function buildConstraintsFromConfig(data: LoadDataFull): Promise<Constraint[]> {
    const rules: Constraint[] = []; // Array final com todas as restrições

    // ===================================================================
    // FUNÇÕES AUXILIARES
    // ===================================================================

    const teacherExists = (teacherName: string): boolean => {
        // Garante que a lista de professores foi carregada antes de tentar acessá-la.
        if (!data.teachersList || !data.teachersList.teachers) {
            console.error("ERRO CRÍTICO: A lista de professores (data.teachersList) não está disponível para verificação. Nenhuma regra de docente será aplicada.");
            return false;
        }
        return data.teachersList.teachers.some(t => t.name === teacherName);
    };

    function extectIds(activities: Activity[]): string[] {
        return activities.map(a => a.id);
    }

    function createPrefereds(slots: number[]): PreferredStartingTime[] {
        const prefs: PreferredStartingTime[] = [];
        for (const numero of slots) {
            const dh = data.listaDayHour[numero];
            if (dh) {
                prefs.push(new PreferredStartingTime(dh.day, dh.hour));
            } else {
                console.warn(`DayHour not found for slot number: ${numero}`);
            }
        }
        return prefs;
    }
    function createSelecteds(slots: number[]): SelectedTimeSlot[] {
        const stss: SelectedTimeSlot[] = [];
        for (const numero of slots) {
            const dh = data.listaDayHour[numero];
            if (dh) {
                stss.push(new SelectedTimeSlot(dh.day, dh.hour));
            } else {
                console.warn(`DayHour not found for slot number: ${numero}`);
            }
        }
        return stss;
    }

    function configTmp(subject: string = "", num: number = 0, pos: number = 0): void {
        if (data.hasActivitiesActive({ subject: subject })) {
            const activities = data.getActivities({ subject: subject, active: true });
            if (activities.length > pos) {
                const psts = createPrefereds([num]);
                rules.push(new ConstraintActivityPreferredStartingTimes(
                    activities[pos].id, psts, 100, true, subject
                ));
            } else {
                console.warn(`configTmp: Activity at position ${pos} not found for subject "${subject}"`);
            }
        }
    }

    function parAulaDividida(student: string, subjects: string[]): Constraint[] {
        const constraints: Constraint[] = [];
        let i = 0;
        for (const s of subjects) {
            const activities = data.getActivities({ subject: s, student: student, active: true });
            if (activities.length >= 2) {
                let firstActivityId = activities[0].id;
                let secondActivityId = activities[1].id;
                if (i % 2 === 1) {
                    firstActivityId = activities[1].id;
                    secondActivityId = activities[0].id;
                }
                constraints.push(new ConstraintTwoActivitiesConsecutive(firstActivityId, secondActivityId));
                i++;
            }
        }
        return constraints;
    }

    function configBio2(subjects: string[], active: boolean = true): void {
        // A lógica no seu JSON usa nomes de disciplinas, não precisamos adicionar o espaço.
        const idsActiveActivities = data.getActivities({ subject: subjects, active: true });

        if (idsActiveActivities.length === 0) return;

        const activityIds = extectIds(idsActiveActivities);
        const comments = idsActiveActivities.map(a => a.toComent()).join("\n");

        rules.push(new ConstraintActivitiesNotOverlapping(
            activityIds, 100, active, comments, false
        ));
    }


    // ===================================================================
    // LÓGICA PRINCIPAL (Itera sobre todos os semestres)
    // ===================================================================

    // 1. ORDENAR OS PERÍODOS LETIVOS
    const sortedSemesters = ruleConfig.semesters.sort((a, b) => a.period.localeCompare(b.period));

    const periodoHorario = "2026.1";

    const semesterConfig = ruleConfig.semesters.find(s => s.period === periodoHorario);

    if (!semesterConfig) {
        console.warn(`Nenhuma configuração de regras encontrada para o período: "${periodoHorario}"`);
        return [];
    }

    for (const semester of sortedSemesters) {


        if (semester.period == periodoHorario) {
            console.log(`--- Aplicando regras para o período: ${semester.period} ---`);

            // 1. APLICAR REGRAS DE CURSOS
            if (semester.courseRules) {
                for (const courseGroup of semester.courseRules) {
                    console.log(`-- Aplicando regras para o curso: ${courseGroup.groupName}`);
                    for (const rule of courseGroup.rules) {
                        if (!rule.active) continue;
                        switch (rule.type) {

                            case 'AlignDoubleClassesInNightShift': {
                                const typedRule = rule as AlignDoubleClassesInNightShiftRule;

                                if (!typedRule.allowedStartTimes) continue;

                                // 1. Define o filtro base. Inclui a nova tag.
                                const baseFilter: { active: boolean; tag?: string } = { active: true };
                                if (typedRule.activityTag) {
                                    baseFilter.tag = typedRule.activityTag;
                                }

                                // 1. Encontra TODAS as atividades que têm duração de 2 horas/aulas.
                                // O objeto Activity no seu modelo deve ter uma propriedade 'duration'.
                                let doubleActivities = data.getActivities(baseFilter)
                                    .filter(activity => activity.duration === 2);

                                if (doubleActivities.length === 0) {
                                    console.warn(`[AlignDoubleClasses] Nenhuma atividade de 2h com a tag '${typedRule.activityTag || 'qualquer'}' encontrada.`);
                                    continue;
                                }

                                // (Opcional) Se um filtro de turmas foi fornecido, aplica-o
                                // (Opcional) Se um filtro de turmas foi fornecido, aplica-o
                                if (typedRule.studentGroupsFilter && typedRule.studentGroupsFilter.length > 0) {

                                    // >>> INÍCIO DA CORREÇÃO <<<
                                    // 1. Armazena o filtro em uma constante. Dentro deste 'if', o TS sabe que ela não é undefined.
                                    const groupsToFilter = typedRule.studentGroupsFilter;

                                    // 2. Usa a nova constante segura dentro do callback do filter.
                                    doubleActivities = doubleActivities.filter(activity =>
                                        groupsToFilter.some(group => activity.students.includes(group))
                                    );
                                    // >>> FIM DA CORREÇÃO <<<
                                }



                                // 2. Cria a lista de horários de início permitidos.

                                const preferredStartingTimes: PreferredStartingTime[] = [];
                                for (const day of data.daysListT) {
                                    for (const hour of typedRule.allowedStartTimes) {
                                        // Criamos a instância da classe como antes
                                        const pst = new PreferredStartingTime(day, hour, false);

                                        // >>>>> A CORREÇÃO MANUAL E SEGURA <<<<<
                                        // "Quebramos" a instância para nosso benefício.
                                        // Ao definir day e hour como strings vazias, o método getXML da classe PAI
                                        // não terá nada para adicionar, evitando a duplicidade.
                                        // A classe FILHA ainda tem os valores corretos em outras propriedades se precisar.
                                        // Assumindo que a classe pai lê de this.day e this.hour.
                                        (pst as any).day = '';  // Forçamos a propriedade 'day' da instância a ser vazia
                                        (pst as any).hour = ''; // Forçamos a propriedade 'hour' da instância a ser vazia

                                        // No entanto, o método getXML da classe filha usa 'this.dayTag' e 'this.hourTag'
                                        // A lógica real do getXML é:
                                        // xml.push(this.s(ident + 1) + this.wapperXml(this.dayTag, this.day));
                                        // O problema é que a classe PAI também faz isso.

                                        // A solução mais garantida é sobrescrever o método getXML da instância.
                                        pst.getXML = (extras: string[] = [], ident: number = 0): string => {
                                            const xml: string[] = [];
                                            // Recriamos a lógica do getXML aqui, mas SEM a duplicidade.
                                            xml.push(pst.s(ident + 1) + pst.wapperXml("Preferred_Starting_Day", day)); // Usa o 'day' original
                                            xml.push(pst.s(ident + 1) + pst.wapperXml("Preferred_Starting_Hour", hour)); // Usa o 'hour' original
                                            xml.push(pst.s(ident + 1) + pst.wapperXml("Permanently_Locked", pst.permanentlyLocked));

                                            // Esta é a parte que chama o super.getXML() que causa o problema. Vamos recriá-la.
                                            let content = xml.join('\n');
                                            return pst.s(ident) + pst.wapperXml(pst.xmlTag, '\n' + content + '\n' + pst.s(ident));
                                        };


                                        preferredStartingTimes.push(pst);
                                    }
                                }


                                const preferredTimeSlots: PreferredTimeSlot[] = [];
                                for (const day of data.daysListT) {
                                    for (const hour of typedRule.allowedStartTimes) {
                                        preferredTimeSlots.push(new PreferredTimeSlot(day, hour));
                                    }
                                }

                                // 3. Itera sobre cada atividade de 2h e cria uma restrição individual para ela.
                                for (const activity of doubleActivities) {
                                    // Usa a restrição no SINGULAR, que força UMA atividade a ter um dos horários de início.
                                    rules.push(new ConstraintActivitiesPreferredTimeSlots( // A classe no plural também pode ser usada se for o que você tem
                                        activity.teacher.join(','), // Filtro específico
                                        activity.students.join(','), // Filtro específico
                                        activity.subject,           // Filtro específico
                                        "", "", // tag, duration
                                        preferredTimeSlots, // Passa a lista de slots corretos
                                        100, // Peso máximo, tornando-a uma regra rígida
                                        true,
                                        `${typedRule.comment} ([AlignDoubleClasses] ID: ${activity.id})`
                                    ));
                                }

                                console.log(`[AlignDoubleClasses] -- Regra '${typedRule.type}' aplicada para ${doubleActivities.length} atividades de 2h do turno '${typedRule.activityTag}'.`);
                                break;
                            }

                            case 'PrioritizeSubjectsAtEndOfDay': {
                                // CORREÇÃO: Crie uma nova variável com um nome diferente.
                                // Use a interface que definimos no types.ts para tipagem forte.
                                const typedRule = rule as PrioritizeSubjectsAtEndOfDayRule;

                                // Agora, use 'typedRule' em vez de 'rule' para acessar as propriedades.
                                if (!typedRule.subjects || !typedRule.studentGroups) continue;

                                // Itera sobre cada turma especificada na regra
                                for (const studentGroupName of typedRule.studentGroups) {

                                    // Pega TODAS as atividades desta turma para descobrir sua grade diária
                                    const allActivitiesOfStudent = data.getActivities({ student: studentGroupName, active: true });

                                    if (allActivitiesOfStudent.length === 0) continue; // Pula se a turma não tem aulas

                                    // O resto da sua lógica continua o mesmo, apenas usando 'typedRule'
                                    const highPrioritySlots: PreferredTimeSlot[] = [];
                                    const mediumPrioritySlots: PreferredTimeSlot[] = [];

                                    // Analisa dia por dia para esta turma
                                    for (const day of data.daysListT) {
                                        // ... (restante da lógica sem alterações)
                                    }

                                    // Gera a restrição de ALTA PRIORIDADE
                                    if (highPrioritySlots.length > 0) {
                                        rules.push(new ConstraintActivitiesPreferredTimeSlots(
                                            "",
                                            studentGroupName,
                                            typedRule.subjects.join(','),
                                            "", "",
                                            highPrioritySlots,
                                            typedRule.highPriorityWeight,
                                            true,
                                            `${typedRule.comment} (Prioridade Alta)`
                                        ));
                                    }

                                    // Gera a restrição de MÉDIA PRIORIDADE
                                    if (mediumPrioritySlots.length > 0) {
                                        rules.push(new ConstraintActivitiesPreferredTimeSlots(
                                            "",
                                            studentGroupName,
                                            typedRule.subjects.join(','),
                                            "", "",
                                            mediumPrioritySlots,
                                            typedRule.mediumPriorityWeight,
                                            true,
                                            `${typedRule.comment} (Prioridade Média)`
                                        ));
                                    }

                                    console.log(`-- Regra Dinâmica 'EndOfDay' com 2 níveis de prioridade aplicada para: ${studentGroupName}.`);
                                }
                                break;
                            }

                            case 'ForceActivitiesToSpecificSlots': {
                                if (rule.activityFilter && rule.allowedSlots) {
                                    const activitiesToConstrain = data.getActivities({ ...rule.activityFilter, active: true });

                                    if (activitiesToConstrain.length > 0) {
                                        const activityIds = activitiesToConstrain.map(a => a.id);

                                        // --- LÓGICA DE PROIBIÇÃO (A MAIS IMPORTANTE) ---
                                        // 1. Cria uma lista de TODOS os horários possíveis
                                        const allTimeSlots: SelectedTimeSlot[] = [];
                                        for (const day of data.daysListT) {
                                            for (const hour of data.hoursListT) {
                                                allTimeSlots.push(new SelectedTimeSlot(day, hour));
                                            }
                                        }

                                        // 2. Cria a lista de horários PERMITIDOS
                                        const allowedTimeSlots: SelectedTimeSlot[] = [];
                                        for (const slot of rule.allowedSlots) {
                                            const hourList = slot.shift === 'Manha' ? data.hoursListManha :
                                                slot.shift === 'Tarde' ? data.hoursListTarde :
                                                    data.hoursListNoite;
                                            for (const hour of hourList) {
                                                allowedTimeSlots.push(new SelectedTimeSlot(slot.day, hour));
                                            }
                                        }

                                        // 3. Cria a lista de horários PROIBIDOS (todos - permitidos)
                                        const forbiddenTimeSlots = allTimeSlots.filter(
                                            slot => !allowedTimeSlots.some(allowed => allowed.day === slot.day && allowed.hour === slot.hour)
                                        );

                                        // 4. Cria a restrição que PROÍBE as atividades nos slots proibidos
                                        // Dizendo: "O número máximo de aulas de Ed. Física que podem estar nestes slots é 0"
                                        rules.push(new ConstraintActivitiesOccupyMaxTimeSlotsFromSelection(
                                            activityIds,
                                            forbiddenTimeSlots,
                                            0, // <-- Máximo de 0 aulas permitidas nos slots proibidos
                                            100, // Peso
                                            true,
                                            `Proíbe Ed. Física fora da ${rule.allowedSlots[0].day} à ${rule.allowedSlots[0].shift}`
                                        ));

                                        console.log(`-- Regra de proibição criada para ${activityIds.length} atividades de Ed. Física em ${forbiddenTimeSlots.length} slots.`);
                                    } else {
                                        console.warn(`[ForceActivitiesToSpecificSlots] - Nenhuma atividade encontrada para o filtro:`, rule.activityFilter);
                                    }
                                }
                                break;
                            }

                            // --- NOVO CASE PARA FIXAR AULAS EM SLOTS ---
                            case 'ForceActivitiesToSpecificSlots1': {
                                console.log("\n[DEBUG] Entrou no case 'ForceActivitiesToSpecificSlots'.");
                                console.log("   -> Dados da regra:", JSON.stringify(rule, null, 2));

                                if (rule.activityFilter && rule.allowedSlots) {
                                    console.log("[DEBUG] Condição inicial (activityFilter e allowedSlots) SATISFEITA.");

                                    const activitiesToConstrain = data.getActivities({ ...rule.activityFilter, active: true });
                                    console.log(`[DEBUG] data.getActivities encontrou ${activitiesToConstrain.length} atividades.`);

                                    if (activitiesToConstrain.length > 0) {
                                        console.log("[DEBUG] Condição de atividades encontradas SATISFEITA.");
                                        const preferredTimeSlots: PreferredTimeSlot[] = [];

                                        // Constrói a lista de slots permitidos
                                        for (const slot of rule.allowedSlots) {
                                            const day = slot.day;
                                            const hourList = slot.shift === 'Manha' ? data.hoursListManha :
                                                slot.shift === 'Tarde' ? data.hoursListTarde :
                                                    slot.shift === 'Noite' ? data.hoursListNoite :
                                                        [];

                                            console.log(`[DEBUG] Processando allowedSlot: dia=${day}, turno=${slot.shift}. Encontrados ${hourList.length} horários.`);

                                            for (const hour of hourList) {
                                                preferredTimeSlots.push(new PreferredTimeSlot(day, hour));
                                            }
                                        }

                                        if (preferredTimeSlots.length === 0) {
                                            console.error("[DEBUG] FALHA: A lista de 'preferredTimeSlots' ficou vazia. Verifique a configuração 'allowedSlots' no JSON e as listas de horas (hoursListManha, etc.) em LoadData.");
                                            break; // Interrompe se não houver slots válidos
                                        }
                                        console.log(`[DEBUG] Total de ${preferredTimeSlots.length} slots de tempo preferenciais foram construídos.`);

                                        let subjectFilterAsString: string | undefined;
                                        if (Array.isArray(rule.activityFilter.subject)) {
                                            subjectFilterAsString = rule.activityFilter.subject.join(',');
                                        } else {
                                            subjectFilterAsString = rule.activityFilter.subject;
                                        }

                                        console.log("[DEBUG] Criando a instância da constraint...");
                                        rules.push(new ConstraintActivitiesPreferredTimeSlots(
                                            "", // Filtro de professor (vazio)
                                            "", // Filtro de turma (vazio)
                                            subjectFilterAsString, // Filtro de disciplina
                                            "", // Filtro de tag (vazio)
                                            "", // Filtro de duração (vazio)
                                            preferredTimeSlots,
                                            rule.weight,
                                            true,
                                            rule.comment
                                        ));
                                        console.log("\x1b[32m%s\x1b[0m", `-- SUCESSO: Regra de slots fixos aplicada a ${activitiesToConstrain.length} atividades.`);
                                    } else {
                                        console.warn(`[DEBUG] AVISO: Nenhuma atividade encontrada para o filtro:`, rule.activityFilter);
                                    }
                                } else {
                                    console.error("[DEBUG] FALHA: A condição inicial 'rule.activityFilter && rule.allowedSlots' NÃO foi satisfeita.");
                                }
                                break;
                            }

                            // Dentro do switch para 'courseRules'
                            case 'ForceSubjectsOnSameDay':
                                if (rule.activityFilter) {
                                    const activitiesToGroup = data.getActivities({ ...rule.activityFilter, active: true });

                                    if (activitiesToGroup.length > 1) {
                                        const activityIds = activitiesToGroup.map(a => a.id);
                                        rules.push(new ConstraintActivitiesSameStartingDay(
                                            activityIds,
                                            100, true, rule.comment
                                        ));
                                        console.log(`-- Regra de mesmo dia criada para ${activityIds.length} atividades de Física de Toledo.`);
                                    } else {
                                        console.warn(`[ForceSubjectsOnSameDay] - Não foram encontradas atividades suficientes para agrupar.`);
                                    }
                                }
                                break;

                            // --- NOVO CASE PARA AULAS GEMINADAS ---
                            case 'MakeActivitiesGeminated': {
                                if (rule.activityPairs && Array.isArray(rule.activityPairs)) {
                                    for (const pair of rule.activityPairs) {
                                        const activitiesA = data.getActivities({ ...pair.filterA, active: true });
                                        const activitiesB = data.getActivities({ ...pair.filterB, active: true });

                                        // Verifica se encontrou pelo menos uma atividade para cada filtro
                                        if (activitiesA.length > 0 && activitiesB.length > 0) {
                                            // Pega a primeira atividade de cada grupo (geralmente só haverá uma)
                                            const idA = activitiesA[0].id;
                                            const idB = activitiesB[0].id;

                                            rules.push(new ConstraintActivitiesSameStartingTime(
                                                [idA, idB],
                                                100, // Peso
                                                true, // Ativo
                                                `Geminada: ${pair.filterA.subject}`
                                            ));
                                            console.log(`-- Regra de geminação criada para as atividades ${idA} e ${idB}.`);
                                        } else {
                                            console.warn(`[MakeActivitiesGeminated] - Não foi possível encontrar um par de atividades para os filtros:`, pair);
                                        }
                                    }
                                }
                                break;
                            }

                            case 'ActivitiesSameStartTime': {
                                const activityIds: string[] = [];
                                const activity2Ids: string[] = [];

                                let isDoubleActivity = false;

                                // Itera sobre cada filtro de atividade definido no array 'activities' do JSON
                                for (const filter of rule.activities) {
                                    const foundActivities = data.getActivities({ ...filter, active: true });

                                    if (foundActivities.length > 0) {
                                        // Adiciona o ID da primeira atividade encontrada para este filtro
                                        activityIds.push(foundActivities[0].id);

                                        if (foundActivities.length > 1) {
                                            isDoubleActivity = true;
                                            activity2Ids.push(foundActivities[1].id);
                                        }

                                    } else {
                                        console.warn(`[ActivitiesSameStartTime] - Nenhuma atividade encontrada para o filtro: ${JSON.stringify(filter)}`);
                                    }

                                }

                                // A restrição só faz sentido se tivermos pelo menos 2 atividades para sincronizar
                                if (activityIds.length > 1) {
                                    rules.push(new ConstraintActivitiesSameStartingTime(
                                        activityIds,
                                        100, // Peso
                                        true, // Ativo
                                        rule.comment
                                    ));
                                    console.log(`[ActivitiesSameStartTime] - Restrição criada para sincronizar as atividades: ${activityIds.join(', ')}`);

                                    if (activity2Ids.length > 1) {
                                        rules.push(new ConstraintActivitiesSameStartingTime(
                                            activity2Ids,
                                            100, // Peso
                                            true, // Ativo
                                            rule.comment
                                        ));
                                        console.log(`[ActivitiesSameStartTime] - Restrição criada para sincronizar as atividades: ${activityIds.join(', ')}`);
                                    }

                                } else {
                                    console.warn(`[ActivitiesSameStartTime] - Menos de duas atividades encontradas para a regra. Restrição não criada. Comentário: "${rule.comment}"`);
                                }
                                break;
                            }

                            // NOVO CASE PARA PREFERIR HORÁRIOS PARA UMA ÚNICA ATIVIDADE
                            case 'PreferSingleActivityInSlots': {
                                const activities = data.getActivities({ ...rule.activityFilter, active: true });
                                const index = rule.activityIndex ?? 0; // Padrão é a primeira atividade (índice 0)

                                if (activities.length > index) {
                                    const targetActivityId = activities[index].id;
                                    const preferredStartingTimes = createPrefereds(rule.preferredSlots);

                                    rules.push(new ConstraintActivityPreferredStartingTimes(
                                        targetActivityId,
                                        preferredStartingTimes,
                                        100, // Peso
                                        true, // Ativo
                                        rule.comment
                                    ));
                                } else {
                                    console.warn(`[PreferSingleActivityInSlots] - Não encontrou atividade no índice ${index} para o filtro: ${JSON.stringify(rule.activityFilter)}`);
                                }
                                break;
                            }

                            // NOVO CASE PARA FORÇAR ATIVIDADES NO MESMO DIA
                            case 'SameStartingDay': {
                                const activities = data.getActivities({ ...rule.activityFilter, active: true });

                                // A restrição só faz sentido se houver pelo menos 2 atividades
                                if (activities.length > 1) {
                                    const activityIds = extectIds(activities);

                                    rules.push(new ConstraintActivitiesSameStartingDay(
                                        activityIds,
                                        100, // Peso
                                        true, // Ativo
                                        rule.comment
                                    ));
                                } else {
                                    console.warn(`[SameStartingDay] - Encontrou menos de 2 atividades para o filtro: ${JSON.stringify(rule.activityFilter)}`);
                                }
                                break;
                            }

                            // NOVO CASE PARA AGRUPAR DUAS ATIVIDADES ESPECÍFICAS
                            case 'GroupTwoSpecificActivities': {
                                // Encontra a primeira atividade (ou o primeiro da lista, se houver múltiplos)
                                const activitiesA = data.getActivities({ ...rule.activityAFilter, active: true });
                                // Encontra a segunda atividade
                                const activitiesB = data.getActivities({ ...rule.activityBFilter, active: true });

                                if (activitiesA.length > 0 && activitiesB.length > 0) {
                                    const firstActivityId = activitiesA[0].id;
                                    const secondActivityId = activitiesB[0].id;

                                    rules.push(new ConstraintTwoActivitiesGrouped(
                                        firstActivityId,
                                        secondActivityId,
                                        100, // Peso
                                        true, // Ativo
                                        rule.comment
                                    ));
                                    console.warn(`[GroupTwoSpecificActivities] - Agrupamento realizado com sucesso: ${JSON.stringify(rule)}`);
                                } else {
                                    console.warn(`[GroupTwoSpecificActivities] - Não encontrou uma ou ambas as atividades para os filtros: ${JSON.stringify(rule)}`);
                                }
                                break;
                            }
                            case 'MakeActivitiesConsecutiveInPairs': {
                                const activities = data.getActivities({ ...rule.activityFilter, active: true });

                                // Ordena para garantir uma ordem consistente, se necessário
                                activities.sort((a, b) => a.id.localeCompare(b.id));

                                if (activities.length >= 2) {
                                    // Itera sobre as atividades em pares
                                    for (let i = 0; i <= activities.length - 2; i += 2) {
                                        const firstActivityId = activities[i].id;
                                        const secondActivityId = activities[i + 1].id;
                                        rules.push(new ConstraintTwoActivitiesConsecutive(
                                            firstActivityId,
                                            secondActivityId,
                                            100, // Peso
                                            true, // Ativo
                                            rule.comment
                                        ));
                                    }
                                } else {
                                    console.warn(`[MakeActivitiesConsecutiveInPairs] - Não encontrou atividades suficientes para o filtro: ${JSON.stringify(rule.activityFilter)}`);
                                }
                                break;
                            }
                            case 'MaxDaysBetweenActivities': {
                                const activities = data.getActivities({ ...rule.activityFilter, active: true });
                                if (activities.length > 1) {
                                    rules.push(new ConstraintMaxDaysBetweenActivities(extectIds(activities), rule.maxDays, 100, true, rule.comment));
                                }
                                break;
                            }
                            case 'ConsecutiveSplitClassesWithTimePref': {
                                const constraints = parAulaDividida(rule.studentGroup, [rule.subject]);
                                if (constraints.length > 0) {
                                    rules.push(...constraints);
                                    const pst: PreferredStartingTime[] = [];
                                    for (const slot of rule.preferredSlots) {
                                        if (slot === 'Manha_Gemela' && data.hoursListManha.length > 1) {
                                            data.daysListT.forEach(day => pst.push(new PreferredStartingTime(day, data.hoursListManha[1], false)));
                                        } else if (slot === 'Tarde_Gemela' && data.hoursListTarde.length > 0) {
                                            data.daysListT.forEach(day => pst.push(new PreferredStartingTime(day, data.hoursListTarde[0], false)));
                                        }
                                    }
                                    const firstConstraint = constraints[0] as ConstraintTwoActivitiesConsecutive;

                                    //                                    rules.push(new ConstraintActivityPreferredStartingTimes(constraints[0].activityId1, pst, 100, true, rule.comment));
                                    rules.push(new ConstraintActivityPreferredStartingTimes(firstConstraint.firstActivityId, pst, 100, true, rule.comment));

                                }
                                break;
                            }
                            case 'NotOverlappingSubjects':
                                configBio2(rule.subjects, rule.active);
                                break;
                            case 'ConsecutiveSplitClasses':
                                const constraints = parAulaDividida(rule.studentGroup, rule.subjects);
                                rules.push(...constraints);
                                break;
                            case 'LockActivityInTimeSlot':
                                configTmp(rule.subject, rule.slotNumber, rule.activityIndex || 0);
                                break;
                            case 'TwoActivitiesSameDay': {
                                const actsA = data.getActivities({ ...rule.activityA, active: true });
                                const actsB = data.getActivities({ ...rule.activityB, active: true });
                                if (actsA.length > 0 && actsB.length > 0) {
                                    rules.push(new ConstraintActivitiesSameStartingDay([actsA[0].id, actsB[0].id], 100, true, rule.comment));
                                }
                                break;
                            }
                            case 'ConflictBetweenActivitySets': {
                                const activitiesA = data.getActivities({ ...rule.setA, active: true });
                                const activitiesB = data.getActivities({ ...rule.setB, active: true });
                                for (const actA of activitiesA) {
                                    for (const actB of activitiesB) {
                                        rules.push(new ConstraintActivitiesNotOverlapping([actA.id, actB.id], 100, true, rule.comment));
                                    }
                                }
                                break;
                            }
                            case 'MinGapsBetweenActivitySets': {
                                const activitiesA = data.getActivities({ ...rule.setA, active: true });
                                const activitiesB = data.getActivities({ ...rule.setB, active: true });
                                for (const actA of activitiesA) {
                                    for (const actB of activitiesB) {
                                        rules.push(new ConstraintMinGapsBetweenActivities([actA.id, actB.id], rule.minGaps, 100, true, rule.comment));
                                    }
                                }
                                break;
                            }
                        }
                    }
                }

                // --- LÓGICA DE JORNADA DE TRABALHO (ADICIONAR NO FINAL) ---
                if (semesterConfig.teacherWorkdayDefaults && semesterConfig.teacherWorkdayDefaults.active) {
                    const config = semesterConfig.teacherWorkdayDefaults;
                    const allTeachers = data.teachersList ? data.teachersList.teachers : [];

                    console.log(`-- Aplicando regras de jornada de trabalho para ${allTeachers.length} professores...`);

                    // Cria um Set para busca rápida dos professores ignorados
                    const ignoredTeachersSet = new Set(config.ignoreTeachers || []);

                    for (const professor of allTeachers) {
                        if (!data.hasActivitiesActive({ teacher: professor.name })) continue;

                        if (ignoredTeachersSet.has(professor.name)) {
                            console.log(`-- Professor ${professor.name} está na lista de ignorados. Nenhuma regra de jornada será aplicada.`);
                            continue;
                        }

                        // Verifica se este professor tem uma exceção definida
                        const exception = config.exceptions?.find(e => e.teacher === professor.name);

                        const minHours = exception?.minHoursDaily ?? config.minHoursDaily;
                        const maxHours = exception?.maxHoursDaily ?? config.maxHoursDaily;
                        const maxHoursFirstShift = exception?.maxHoursFirstShift ?? config.maxHoursFirstShift;

                        // Regra 1: Mínimo de horas por dia
                        if (minHours > 1) {
                            rules.push(new ConstraintTeacherMinHoursDaily(
                                professor.name, minHours, true, 100, true, "Mínimo de horas por dia"
                            ));
                        }

                        // Regra 2: Máximo de horas por dia
                        if (maxHours > 0) {
                            rules.push(new ConstraintTeacherMaxHoursDaily(
                                professor.name, maxHours, 100, true, "Máximo de horas por dia"
                            ));
                        }

                        // Regra 3: Máximo de horas no primeiro turno (manhã)
                        if (maxHoursFirstShift > 0) {
                            rules.push(new ConstraintTeacherActivityTagMaxHoursDaily(
                                professor.name,
                                "Matutino", // A tag que define o primeiro turno
                                maxHoursFirstShift,
                                100, true, "Máximo de horas no turno da manhã"
                            ));
                        }

                        const maxGaps = exception?.maxGapsPerDay ?? config.maxGapsPerDay;

                        // Regra 4: Máximo de janelas por dia (controla o intervalo)
                        if (maxGaps !== undefined) {
                            rules.push(new ConstraintTeacherMaxGapsPerDay(
                                professor.name,
                                maxGaps,
                                100, true, "Intervalo máximo intrajornada"
                            ));
                        }

                        const maxSpan = exception?.maxSpanInHours ?? config.maxSpanInHours;

                        // Regra 5: Máximo de alcance (span) por dia
                        if (maxSpan > 0) {
                            rules.push(new ConstraintTeacherMaxSpanPerDay(
                                professor.name,
                                maxSpan,
                                100, true, "Limite de alcance da jornada diária"
                            ));
                        }
                        // --- FIM DA NOVA REGRA ---
                    }
                }
                // --- FIM DA LÓGICA --


                // 2. APLICAR REGRAS DE TURMAS
                if (semester.classRules) {
                    for (const classGroup of semester.classRules) {
                        console.log(`-- Aplicando regras para a turma: ${classGroup.groupName}`);
                        for (const rule of classGroup.rules) {
                            if (!rule.active) continue;
                            switch (rule.type) {

                                case 'PenalizeSingleClassAtEndOfMorning': {
                                    if (rule.classFilter && rule.targetHour) {
                                        // 1. Encontra todas as atividades que se encaixam no filtro de turmas

                                        const singleHourSubjectsSet = new Set(rule.singleHourSubjects.subjects);

                                        const allActivities = data.getActivities({ ...rule.classFilter, active: true });
                                        const singleSlotActivities = allActivities.filter(act => act.duration === 1);


                                        console.log(`-- [PenalizeSingleClass] Encontradas ${singleSlotActivities.length} atividades de 1h para aplicar a regra.`);

                                        // 3. Para cada uma dessas atividades de 1h, cria duas regras:
                                        for (const activity of singleSlotActivities) {
                                            // REGRA A (Principal): Penaliza se esta atividade terminar o dia do aluno.
                                            // Isso impede que ela seja a última aula do dia.
                                            // rules.push(new ConstraintActivityEndsStudentsDay(
                                            //     activity.id,
                                            //     rule.weight, // O peso de 90% 
                                            //     true,
                                            //     rule.comment
                                            // ));

                                            // REGRA B (Auxiliar): Cria uma forte preferência para que esta aula
                                            // NÃO seja alocada no horário problemático.
                                            // Isso desencoraja o FET a colocá-la lá, mesmo que não seja a última do dia.

                                            let weightToApply: number;
                                            let comment: string;

                                            // Verifica se a disciplina da atividade está na lista de exceções
                                            if (singleHourSubjectsSet.has(activity.subject)) {
                                                // É uma disciplina inerentemente de 1h
                                                weightToApply = rule.singleHourSubjects.weight;
                                                comment = `Proíbe aula única de 1h (disciplina nativa) no final da manhã.`;
                                            } else {
                                                // É uma aula de 1h fragmentada de uma disciplina maior
                                                weightToApply = rule.weight;
                                                comment = `Penaliza aula única de 1h (fragmentada) no final da manhã.`;
                                            }

                                            const preferredTimeSlots: PreferredTimeSlot[] = [];
                                            for (const day of data.daysListT) { // Itera sobre os dias da semana
                                                for (const hour of data.hoursListT) { // Itera sobre os horários
                                                    // Adiciona o slot à lista de preferidos APENAS se NÃO for o horário problemático
                                                    if (hour !== rule.targetHour) {
                                                        preferredTimeSlots.push(new PreferredTimeSlot(day, hour));
                                                    }
                                                }
                                            }


                                            // Cria a restrição de horários "não preferidos"
                                            rules.push(new ConstraintActivityPreferredTimeSlots(
                                                activity.id,
                                                preferredTimeSlots,
                                                weightToApply,
                                                true,
                                                `Incentiva ${activity.subject} a NÃO ser no horário ${rule.targetHour}`

                                            ));


                                            // --- FIM DA CORREÇÃO ---

                                            // Usamos a regra de horários preferenciais de forma invertida, com peso negativo (se o FET suportar)
                                            // ou simplesmente a evitamos. A forma mais simples é usar uma regra de proibição com peso baixo.
                                            // No entanto, a regra A já é muito eficaz. Vamos focar nela.
                                        }
                                    }
                                    break;
                                }

                                case 'AvoidSingleLastClass': {
                                    if (rule.classFilter && rule.targetHour) {
                                        const turmasAfetadas = data.getStudents({ student: rule.classFilter.student });

                                        for (const turma of turmasAfetadas) {
                                            // A lógica aqui é um pouco mais complexa.
                                            // A melhor forma de desencorajar uma aula solitária é garantir que, se houver aula,
                                            // haja pelo menos duas.
                                            // Esta regra já existe e é mais genérica: ConstraintStudentsSetMinHoursDaily
                                            // Vamos instanciá-la aqui com o peso customizado.

                                            // Esta regra é mais simples de entender: "Toda turma dos integrados deve ter no mínimo 2 aulas por dia"
                                            rules.push(new ConstraintStudentsSetMinHoursDaily(
                                                turma.name,
                                                2, // Mínimo de 2 aulas (100 minutos)
                                                false, // Não permitir dias vazios (se for dia letivo)
                                                rule.weight, // <<-- USA O PESO DO JSON (90)
                                                true,
                                                rule.comment
                                            ));
                                            console.log(`-- Regra 'Min 2 Aulas/Dia' com peso ${rule.weight}% aplicada para a turma ${turma.name}.`);
                                        }
                                    }
                                    break;
                                }
                                case 'ForceCompactSchedule': {
                                    if (rule.classFilter && rule.maxGapsPerDay !== undefined) {
                                        const turmasAfetadas = data.getStudents({ student: rule.classFilter.student });

                                        for (const turma of turmasAfetadas) {
                                            rules.push(new ConstraintStudentsSetMaxGapsPerDay(
                                                turma.name,
                                                rule.maxGapsPerDay,
                                                rule.weight, // Usa o peso do JSON (90)
                                                true,
                                                rule.comment
                                            ));
                                            console.log(`-- Regra 'Max Gaps/Dia = ${rule.maxGapsPerDay}' com peso ${rule.weight}% aplicada para a turma ${turma.name}.`);
                                        }
                                    }
                                    break;
                                }

                                case 'PreferActivitiesInSlots': {
                                    const activities = data.getActivities({ ...rule.activityFilter, active: true });
                                    if (activities.length > 0) {
                                        const preferredStartingTimes = createPrefereds(rule.preferredSlots);
                                        const teacherName = 'teacher' in rule.activityFilter ? rule.activityFilter.teacher : '';

                                        rules.push(new ConstraintActivitiesPreferredStartingTimes(
                                            teacherName,
                                            rule.activityFilter.student || '',
                                            rule.activityFilter.subject || '',
                                            rule.activityFilter.tag || '',
                                            '',
                                            preferredStartingTimes,
                                            100,
                                            true,
                                            rule.comment
                                        ));
                                    }
                                    break;
                                }

                                // NOVO CASE PARA PROIBIR ATIVIDADES EM CERTOS SLOTS
                                case 'ForbidActivitiesInSlots': {
                                    const activities = data.getActivities({ ...rule.activityFilter, active: true });

                                    if (activities.length > 0) {
                                        const activityIds = extectIds(activities);
                                        // A função createSelecteds já existe e faz o que precisamos
                                        const selectedTimeSlots = createSelecteds(rule.forbiddenSlots);

                                        rules.push(new ConstraintActivitiesOccupyMaxTimeSlotsFromSelection(
                                            activityIds,
                                            selectedTimeSlots,
                                            rule.maxOccupied,
                                            100, // Peso
                                            true, // Ativo
                                            rule.comment
                                        ));
                                    } else {
                                        console.warn(`[ForbidActivitiesInSlots] - Não encontrou atividades para o filtro: ${JSON.stringify(rule.activityFilter)}`);
                                    }
                                    break;
                                }
                                // NOVO CASE PARA HORAS MÁXIMAS DIÁRIAS DA TURMA
                                case 'StudentsSetMaxHoursDaily':
                                    rules.push(new ConstraintStudentsSetMaxHoursDaily(
                                        rule.studentGroup,              // 1. Grupo de alunos
                                        rule.maxHours,                  // 2. Horas máximas
                                        100,                            // 3. Peso
                                        true,                           // 4. Ativo
                                        rule.comment,                    // 6. Comentário
                                        true
                                    ));
                                    break;
                                case 'StudentsSetMaxGapsPerWeek':
                                    rules.push(new ConstraintStudentsSetMaxGapsPerWeek(
                                        rule.studentGroup,
                                        rule.maxGaps,
                                        100, // Peso
                                        true, // Ativo
                                        rule.comment
                                    ));
                                    break;

                                // NOVO CASE PARA DIAS MÁXIMOS DA TURMA EM UM INTERVALO
                                case 'StudentsSetIntervalMaxDaysPerWeek':
                                    rules.push(new ConstraintStudentsSetIntervalMaxDaysPerWeek(
                                        rule.studentGroup,
                                        rule.intervalStartHour,
                                        rule.intervalEndHour,
                                        rule.maxDays,
                                        100, // Peso
                                        true, // Ativo
                                        rule.comment
                                    ));
                                    break;
                                case 'LimitEarlyStartsAtSecondHour':
                                    rules.push(new ConstraintStudentsSetEarlyMaxBeginningsAtSecondHour(
                                        rule.studentGroup,
                                        rule.maxBeginnings,
                                        100, // Peso
                                        true, // Ativo
                                        rule.comment
                                    ));
                                    break;
                                case 'ForceActivityToEndDay': {
                                    const activities = data.getActivities({ ...rule.activityFilter, active: true });
                                    for (const act of activities) {
                                        rules.push(new ConstraintActivityEndsStudentsDay(act.id, 100, true, rule.comment));
                                    }
                                    break;
                                }
                                case 'StudentsSetMaxDaysPerWeek':
                                    rules.push(new ConstraintStudentsSetMaxDaysPerWeekOneStudent(rule.studentGroup, rule.maxDays, 100, true, rule.comment));
                                    break;
                                case 'StudentsSetActivityTagMinHoursDaily':
                                    rules.push(new ConstraintStudentsSetActivityTagMinHoursDaily(rule.studentGroup, rule.tag, rule.minHours, true, 100, true, rule.comment));
                                    break;
                                case 'StudentsSetMinHoursDaily':
                                    rules.push(new ConstraintStudentsSetMinHoursDaily(
                                        rule.studentGroup,
                                        rule.minimumHoursDaily,
                                        false, // permanently locked?
                                        100,
                                        rule.allowEmptyDays,
                                        rule.comment || ''
                                    ));
                                    break;
                                case 'MinDaysBetweenActivities': {
                                    const activities = data.getActivities({ student: rule.studentGroup, subject: rule.subject, active: true });
                                    if (activities.length > 1) {
                                        const ids = activities.map(a => a.id);
                                        rules.push(new ConstraintMinDaysBetweenActivities(ids, rule.minDays, true, 100, true, rule.comment));
                                    }
                                    break;

                                }
                                case 'CinemaRule': {
                                    const activities = data.getActivities({ student: rule.studentGroup, subject: rule.subject, active: true });
                                    if (activities.length > 0) {
                                        const ids = extectIds(activities);

                                        // Regra 1: Termina o dia do aluno
                                        for (const id of ids) {
                                            rules.push(new ConstraintActivityEndsStudentsDay(id, 100, true, rule.comment));
                                        }

                                        // Regra 2: Apenas à tarde
                                        const pts: PreferredTimeSlot[] = [];
                                        for (const day of data.daysListT) {
                                            for (const hour of data.hoursListTarde) {
                                                pts.push(new PreferredTimeSlot(day, hour));
                                            }
                                        }
                                        rules.push(new ConstraintActivitiesPreferredTimeSlots("", rule.studentGroup, rule.subject, "", "", pts, 100, true, rule.comment));

                                        // Regra 3 (Opcional): Travar em um slot
                                        if (rule.lockInSlot && rule.lockInSlot > 0) {
                                            const pstsTravar = createPrefereds([rule.lockInSlot]);
                                            if (ids.length > 0) {
                                                rules.push(new ConstraintActivityPreferredStartingTimes(ids[0], pstsTravar, 100, false));
                                            }
                                        }
                                    }
                                    break;
                                }
                                case 'RequireMinActivitiesInSelection': {
                                    const activities = data.getActivities({ ...rule.activityFilter, active: true });
                                    if (activities.length > 0) {
                                        const ids = extectIds(activities);
                                        const selectedTimeSlots = createSelecteds(rule.selectedSlots);
                                        rules.push(new ConstraintActivitiesOccupyMinTimeSlotsFromSelection(
                                            ids,
                                            selectedTimeSlots,
                                            rule.minToOccupy,
                                            100,
                                            true,
                                            rule.comment
                                        ));
                                    }
                                    break;
                                }
                                case 'ForceActivitiesToShift': {
                                    const activities = data.getActivities({ ...rule.activityFilter, active: true });
                                    if (activities.length > 0) {
                                        const hourList = rule.shift === 'Manha' ? data.hoursListManha : rule.shift === 'Tarde' ? data.hoursListTarde : data.hoursListNoite;
                                        const pts: PreferredTimeSlot[] = []; // Usar PreferredTimeSlot
                                        for (const day of data.daysListT) {
                                            for (const hour of hourList) {
                                                pts.push(new PreferredTimeSlot(day, hour));
                                            }
                                        }

                                        // Usar a classe correta para um conjunto de atividades
                                        rules.push(new ConstraintActivitiesPreferredTimeSlots(
                                            rule.activityFilter.teacher || "",
                                            rule.activityFilter.student || "",
                                            Array.isArray(rule.activityFilter.subject) ? rule.activityFilter.subject.join(',') : rule.activityFilter.subject || "",
                                            rule.activityFilter.tag || "",
                                            "", // duration
                                            pts, // a lista de PreferredTimeSlot
                                            100, true, rule.comment
                                        ));
                                    }
                                    break;
                                }

                                // ... outros cases para regras de turma
                            }
                        }
                    }
                }

                // --- LÓGICA DE INTERSTÍCIO GERAL ---
                if (semesterConfig.teacherMinRestingHoursDefault && semesterConfig.teacherMinRestingHoursDefault.active) {
                    const config = semesterConfig.teacherMinRestingHoursDefault;
                    rules.push(new ConstraintTeachersMinRestingHours(
                        config.defaultValue,
                        100, // Peso
                        true,
                        config.comment
                    ));
                    console.log(`-- Aplicando regra padrão de descanso: Mínimo de ${config.defaultValue} horas para todos os professores.`);
                }
                // --- FIM DA LÓGICA ---




                if (semester.subjectRules) {
                    for (const rule of semester.subjectRules) {
                        if (!rule.active) continue;
                        switch (rule.type) {
                            case 'PrioritizeSubjectsAtEndOfDay': { // Ou o nome que você definiu no types.ts
                                const typedRule = rule as PrioritizeSubjectsAtEndOfDayRule;

                                if (!typedRule.subjects || !typedRule.studentGroups) continue;

                                // A regra agora pode ser usada para diferentes turnos, então lemos do JSON.
                                // Para o seu caso, o JSON terá "shift": "Tarde"
                                const shift = (rule as any).shift || 'Tarde'; // Pega o turno do JSON ou usa 'Tarde' como padrão

                                // 1. Seleciona a lista de horas correta com base no turno.
                                const hourList = shift === 'Manha' ? data.hoursListManha :
                                    shift === 'Tarde' ? data.hoursListTarde :
                                        shift === 'Noite' ? data.hoursListNoite : [];

                                if (hourList.length === 0) continue;

                                // 2. Cria os slots de ALTA PRIORIDADE (os 3 últimos do turno)
                                const highPrioritySlots: PreferredTimeSlot[] = [];
                                const lastTwoHours = hourList.slice(-3);
                                for (const day of data.daysListT) {
                                    for (const hour of lastTwoHours) {
                                        highPrioritySlots.push(new PreferredTimeSlot(day, hour));
                                    }
                                }

                                // 3. Cria os slots de MÉDIA PRIORIDADE (os outros horários do turno)
                                const mediumPrioritySlots: PreferredTimeSlot[] = [];
                                const otherHours = hourList.slice(0, -3);
                                for (const day of data.daysListT) {
                                    for (const hour of otherHours) {
                                        mediumPrioritySlots.push(new PreferredTimeSlot(day, hour));
                                    }
                                }



                                // >>>>> INÍCIO DA CORREÇÃO PRINCIPAL: LOOPS ANINHADOS <<<<<
                                // 2. Itera sobre cada turma
                                for (const studentGroupName of typedRule.studentGroups) {
                                    // 3. Itera sobre cada disciplina
                                    for (const subjectName of typedRule.subjects) {

                                        // Verificação importante: só cria a regra se a combinação turma+disciplina realmente existe.
                                        if (!data.hasActivitiesActive({ student: studentGroupName, subject: subjectName })) {
                                            continue;
                                        }

                                        // Verificação importante: só cria a regra se a combinação turma+disciplina realmente existe.
                                        const foundActivities = data.getActivities({ student: studentGroupName, subject: subjectName, active: true });

                                        if (foundActivities.length === 0) {
                                            // ESTE LOG VAI MOSTRAR AS COMBINAÇÕES QUE ESTÃO FALHANDO
                                            console.warn(`[DEBUG] Nenhuma atividade encontrada para a combinação: Turma='${studentGroupName}', Disciplina='${subjectName}'`);
                                            continue;
                                        }


                                        for (const activity of foundActivities) {
                                            // Gera a restrição de ALTA PRIORIDADE vinculada DIRETAMENTE ao ID.
                                            if (highPrioritySlots.length > 0) {
                                                rules.push(new ConstraintActivityPreferredTimeSlots( // Assumindo que esta classe existe
                                                    activity.id,
                                                    highPrioritySlots,
                                                    typedRule.highPriorityWeight,
                                                    true,
                                                    `${typedRule.comment} (Alta Prioridade)`
                                                ));
                                            }

                                            // Gera a restrição de MÉDIA PRIORIDADE vinculada DIRETAMENTE ao ID.
                                            if (mediumPrioritySlots.length > 0) {
                                                rules.push(new ConstraintActivityPreferredTimeSlots( // Assumindo que esta classe existe
                                                    activity.id,
                                                    mediumPrioritySlots,
                                                    typedRule.mediumPriorityWeight,
                                                    true,
                                                    `${typedRule.comment} (Média Prioridade)`
                                                ));
                                            }
                                            // 4. Gera a restrição de ALTA PRIORIDADE para a combinação específica
                                            // if (highPrioritySlots.length > 0) {
                                            //     rules.push(new ConstraintActivitiesPreferredTimeSlots(
                                            //         activity.teacher.join(','), // Filtra pelo professor exato da atividade
                                            //         activity.students.join(','), // Filtra pela turma exata da atividade
                                            //         activity.subject,            // Filtra pela disciplina exata
                                            //         "", "",                      // tag, duration
                                            //         highPrioritySlots,
                                            //         typedRule.highPriorityWeight,
                                            //         true,
                                            //         `${typedRule.comment} (Alta Prioridade para Atividade ID: ${activity.id})`
                                            //     ));
                                            // }

                                            // // 5. Gera a restrição de MÉDIA PRIORIDADE para a combinação específica
                                            // if (mediumPrioritySlots.length > 0) {
                                            //     rules.push(new ConstraintActivitiesPreferredTimeSlots(
                                            //         activity.teacher.join(','),
                                            //         activity.students.join(','),
                                            //         activity.subject,
                                            //         "", "",
                                            //         mediumPrioritySlots,
                                            //         typedRule.mediumPriorityWeight,
                                            //         true,
                                            //         `${typedRule.comment} (Média Prioridade para Atividade ID: ${activity.id})`
                                            //     ));
                                            // }
                                        }


                                    }
                                }
                                // >>>>> FIM DA CORREÇÃO PRINCIPAL <<<<<

                                console.log(`-- Regra Dinâmica 'EndOfDay' com 2 níveis de prioridade aplicada para o turno da ${shift}.`);
                                break;
                            }
                            // case 'PrioritizeSubjectsAtEndOfDay': {
                            //     // CORREÇÃO: Crie uma nova variável com um nome diferente.
                            //     // Use a interface que definimos no types.ts para tipagem forte.
                            //     const typedRule = rule as PrioritizeSubjectsAtEndOfDayRule;

                            //     // Agora, use 'typedRule' em vez de 'rule' para acessar as propriedades.
                            //     if (!typedRule.subjects || !typedRule.studentGroups) continue;

                            //     // Itera sobre cada turma especificada na regra
                            //     for (const studentGroupName of typedRule.studentGroups) {



                            //         // Pega TODAS as atividades desta turma para descobrir sua grade diária
                            //         const allActivitiesOfStudent = data.getActivities({ student: studentGroupName, active: true });


                            //         if (allActivitiesOfStudent.length === 0) continue; // Pula se a turma não tem aulas

                            //         // Adicione estes logs para depuração
                            //         console.log(`[DEBUG] Iniciando processamento para a turma: ${studentGroupName}`);
                            //         console.log(`[DEBUG] Encontradas ${allActivitiesOfStudent.length} atividades para esta turma.`);

                            //         // O resto da sua lógica continua o mesmo, apenas usando 'typedRule'
                            //         const highPrioritySlots: PreferredTimeSlot[] = [];
                            //         const mediumPrioritySlots: PreferredTimeSlot[] = [];

                            //         // Analisa dia por dia para esta turma
                            //         for (const day of data.daysListT) {
                            //             // 1. Filtra as atividades da turma para o dia atual e ordena por hora
                            //             const activitiesOnThisDay = allActivitiesOfStudent
                            //                 .filter(a => a.day === day)
                            //                 .sort((a, b) => a.hour.localeCompare(b.hour));

                            //             if (activitiesOnThisDay.length === 0) continue; // Pula se não há aulas neste dia

                            //             // 2. Pega a lista de horários únicos do dia (para evitar duplicatas)
                            //             const uniqueHoursOnThisDay = [...new Set(activitiesOnThisDay.map(a => a.hour))];

                            //             if (uniqueHoursOnThisDay.length > 0) {
                            //                 // 3. Os 2 últimos horários únicos recebem prioridade alta
                            //                 const lastTwoHours = uniqueHoursOnThisDay.slice(-2);
                            //                 for (const hour of lastTwoHours) {
                            //                     highPrioritySlots.push(new PreferredTimeSlot(day, hour));
                            //                 }

                            //                 // 4. Os horários restantes do dia recebem prioridade média
                            //                 const otherHours = uniqueHoursOnThisDay.slice(0, -2);
                            //                 for (const hour of otherHours) {
                            //                     mediumPrioritySlots.push(new PreferredTimeSlot(day, hour));
                            //                 }
                            //             }
                            //         }
                            //         // Gera a restrição de ALTA PRIORIDADE
                            //         if (highPrioritySlots.length > 0) {
                            //             rules.push(new ConstraintActivitiesPreferredTimeSlots(
                            //                 "",
                            //                 studentGroupName,
                            //                 typedRule.subjects.join(','),
                            //                 "", "",
                            //                 highPrioritySlots,
                            //                 typedRule.highPriorityWeight,
                            //                 true,
                            //                 `${typedRule.comment} (Prioridade Alta)`
                            //             ));
                            //         }

                            //         // Gera a restrição de MÉDIA PRIORIDADE
                            //         if (mediumPrioritySlots.length > 0) {
                            //             rules.push(new ConstraintActivitiesPreferredTimeSlots(
                            //                 "",
                            //                 studentGroupName,
                            //                 typedRule.subjects.join(','),
                            //                 "", "",
                            //                 mediumPrioritySlots,
                            //                 typedRule.mediumPriorityWeight,
                            //                 true,
                            //                 `${typedRule.comment} (Prioridade Média)`
                            //             ));
                            //         }

                            //         console.log(`[DEBUG] Após o loop, highPrioritySlots tem ${highPrioritySlots.length} itens.`);
                            //         console.log(`[DEBUG] Após o loop, mediumPrioritySlots tem ${mediumPrioritySlots.length} itens.`);
                            //         console.log(`-- Regra Dinâmica 'EndOfDay' com 2 níveis de prioridade aplicada para: ${studentGroupName}.`);
                            //     }


                            //     break;
                            // }


                        }
                    }

                }


                // 3. APLICAR REGRAS DE DOCENTES
                if (semester.teacherRules) {

                    // Passo 1: Criar um conjunto para rastrear professores com regras de descanso específicas
                    const teachersWithRestingRule = new Set<string>();

                    const sortedTeacherRules = semester.teacherRules.sort((a, b) => {
                        let nameA = 'teacher' in a ? a.teacher : ('teacherA' in a ? a.teacherA : '');
                        let nameB = 'teacher' in b ? b.teacher : ('teacherA' in b ? b.teacherA : '');
                        return nameA.localeCompare(nameB);
                    });

                    // Passo 1: Criar um conjunto para rastrear professores que já têm uma regra específica.
                    const teachersWithMaxDaysRule = new Set<string>();

                    for (const rule of sortedTeacherRules) {
                        if (!rule.active) continue;

                        // <<< INÍCIO DA VALIDAÇÃO GERAL PARA REGRAS DE PROFESSOR >>>
                        // Verifica se a regra tem a propriedade 'teacher' e se esse professor existe.
                        // Se não, pula para a próxima regra do loop.
                        if ('teacher' in rule && !teacherExists(rule.teacher)) {
                            console.warn(`[AVISO] A regra do tipo '${rule.type}' para o professor "${rule.teacher}" foi IGNORADA. Professor não encontrado no arquivo FET.`);
                            continue; // Pula a iteração atual do loop
                        }
                        // <<< FIM DA VALIDAÇÃO GERAL >>>

                        switch (rule.type) {

                            case 'LimitTeacherIntradayGap': {
                                if (rule.maxGaps !== undefined) {
                                    // Pega todos os professores que têm aulas no semestre
                                    const allTeachersWithActivities = data.getTeachers().filter(
                                        teacher => data.hasActivitiesActive({ teacher: teacher.name })
                                    );

                                    for (const professor of allTeachersWithActivities) {
                                        rules.push(new ConstraintTeacherMaxGapsPerDay(
                                            professor.name,
                                            rule.maxGaps,
                                            rule.weight,
                                            true,
                                            rule.comment
                                        ));
                                    }
                                    console.log(`-- Regra 'Max Gaps/Dia = ${rule.maxGaps}' com peso ${rule.weight}% aplicada para ${allTeachersWithActivities.length} professores.`);
                                }
                                break;
                            }


                            case 'LimitToTwoShiftsPerDay': {
                                if (rule.maxSpanInHours) {

                                    let professoresAfetados: Teacher[] = []; // Inicializa como um array vazio

                                    // Verifica se a lista de professores foi carregada
                                    if (data.teachersList) {
                                        // Se um filtro específico foi fornecido no JSON, usa o método getTeachers
                                        if (rule.teacherFilter && rule.teacherFilter.teacher) {
                                            professoresAfetados = data.getTeachers({ teacher: rule.teacherFilter.teacher });
                                        }
                                        // Se NÃO houver filtro, aplica a regra a TODOS os professores
                                        else {
                                            professoresAfetados = data.teachersList.teachers;
                                        }
                                    } else {
                                        console.warn("[LimitToTwoShiftsPerDay] - Lista de professores não carregada. Regra ignorada.");
                                    }

                                    if (professoresAfetados.length > 0) {
                                        for (const professor of professoresAfetados) {
                                            if (teacherExists(professor.name)) {
                                                rules.push(new ConstraintTeacherMaxSpanPerDay(
                                                    professor.name,
                                                    rule.maxSpanInHours,
                                                    rule.weight,
                                                    true,
                                                    rule.comment
                                                ));
                                            }

                                        }
                                    }

                                    console.log(`-- Regra 'Max Span/Dia = ${rule.maxSpanInHours}h' aplicada para ${professoresAfetados.length} professores.`);
                                }
                                break;
                            }

                            // Dentro do switch para 'teacherRules'
                            case 'MinGapsBetweenCampuses':
                                console.log(`[DEBUG] Encontrada regra 'MinGapsBetweenCampuses'. Verificando detalhes...`);
                                console.log(`   -> tagA: ${rule.tagA}, tagB: ${rule.tagB}, minGaps: ${rule.minGaps}`);

                                if (rule.tagA && rule.tagB && rule.minGaps) {
                                    // Cria a regra nos dois sentidos (Assis -> Toledo e Toledo -> Assis)
                                    rules.push(new ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags(
                                        rule.tagA,
                                        rule.tagB,
                                        rule.minGaps,
                                        100, true, rule.comment
                                    ));
                                    rules.push(new ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags(
                                        rule.tagB,
                                        rule.tagA,
                                        rule.minGaps,
                                        100, true, rule.comment
                                    ));
                                    console.log(`-- Regra de deslocamento criada entre ${rule.tagA} e ${rule.tagB}.`);
                                } else {
                                    console.error(`[DEBUG] FALHA: Condições não satisfeitas para 'MinGapsBetweenCampuses'. A regra foi ignorada.`);
                                }
                                break;

                            // NOVO CASE PARA MÁSCARA DE INDISPONIBILIDADE
                            case 'TeacherAvailabilityMask': {
                                const notAvailableTimes: { day: string, hour: string }[] = [];

                                // Para cada dia que o professor NÃO está disponível...
                                for (const unavailableDay of rule.unavailableDays) {
                                    // ...adiciona TODOS os horários daquele dia à lista de indisponibilidade.
                                    // for (const hour of data.hoursList) { // Assumindo que data.hoursList tem todos os horários
                                    //     notAvailableTimes.push({ day: unavailableDay, hour: hour.name });
                                    // }
                                }

                                if (notAvailableTimes.length > 0) {
                                    // rules.push(new ConstraintTeacherNotAvailableTimes(
                                    //     rule.teacher,
                                    //     notAvailableTimes,
                                    //     100, // Peso
                                    //     true, // Ativo
                                    //     rule.comment
                                    // ));
                                }
                                break;
                            }
                            case 'PreferActivitiesInSlots': {
                                const activities = data.getActivities({ ...rule.activityFilter, active: true });
                                if (activities.length > 0) {
                                    // A função createPrefereds já existe e faz o que precisamos
                                    const preferredStartingTimes = createPrefereds(rule.preferredSlots);
                                    const teacherName = 'teacher' in rule.activityFilter ? rule.activityFilter.teacher : '';

                                    rules.push(new ConstraintActivitiesPreferredStartingTimes(
                                        teacherName, // teacher name filter
                                        rule.activityFilter.student || '',
                                        rule.activityFilter.subject || '',
                                        rule.activityFilter.tag || '',
                                        '', // duration filter
                                        preferredStartingTimes,
                                        100, // weight
                                        true, // active
                                        rule.comment
                                    ));
                                }
                                break;
                            }
                            case 'TeacherMinRestingHours':
                                rules.push(new ConstraintTeacherMinRestingHoursOneTeacher(
                                    rule.teacher,
                                    rule.minHours,
                                    // Usa o valor do JSON, ou 'true' como padrão se não for fornecido
                                    rule.isCircular ?? true,
                                    100, // Peso
                                    true, // Ativo
                                    rule.comment
                                ));
                                // Adiciona o professor ao conjunto de exceções
                                teachersWithRestingRule.add(rule.teacher);
                                break;
                            case 'TeacherMaxDaysPerWeek':
                                if (teacherExists(rule.teacher)) {
                                    rules.push(new ConstraintTeacherMaxDaysPerWeek(rule.teacher, rule.maxDays, 100, true, rule.comment));
                                    teachersWithMaxDaysRule.add(rule.teacher);
                                }
                                break;

                            case 'TeacherTimeMask':
                                if (data.hasActivitiesActive({ teacher: rule.teacher })) {
                                    rules.push(new ConstraintActivitiesPreferredStartingTimes(rule.teacher, "", "", "", "", createPrefereds(rule.slots), 100, true, rule.comment));
                                }
                                break;
                            case 'TeacherMaxGapsPerWeek':
                                rules.push(new ConstraintTeacherMaxGapsPerWeek(rule.teacher, rule.maxGaps, 100, true, rule.comment));
                                break;
                            case 'TeacherMaxGapsPerDay':
                                rules.push(new ConstraintTeacherMaxGapsPerDay(rule.teacher, rule.maxGaps, 100, true, rule.comment));
                                break;
                            case 'TeacherMinHoursDaily':
                                if (rule.minHours > 1) {
                                    rules.push(new ConstraintTeacherMinHoursDaily(rule.teacher, rule.minHours, true, 100, true, rule.comment));
                                }
                                break;
                            case 'TeacherPreferredTimeSlots':
                                // Lógica para preencher os horários preferidos
                                const pts: PreferredTimeSlot[] = [];
                                const teacherName = 'teacher' in rule ? rule.teacher : '';

                                if ('allowedShifts' in rule && rule.allowedShifts) {
                                    for (const shift of rule.allowedShifts) {
                                        const hours = shift === 'Manha' ? data.hoursListManha : shift === 'Tarde' ? data.hoursListTarde : data.hoursListNoite;
                                        for (const day of data.daysListT) {
                                            for (const hour of hours) {
                                                pts.push(new PreferredTimeSlot(day, hour));
                                            }
                                        }
                                    }
                                }
                                if ('allowedDays' in rule && rule.allowedDays) {
                                    for (const day of rule.allowedDays) {
                                        for (const hour of data.hoursListT) { // Assumindo todas as horas do dia
                                            pts.push(new PreferredTimeSlot(day, hour));
                                        }
                                    }
                                }

                                rules.push(new ConstraintActivitiesPreferredTimeSlots(teacherName, "", "", "", "", pts, 100, true));
                                break;

                            case 'TeacherComplexTimePreference': {
                                const pts: PreferredTimeSlot[] = [];
                                for (const pref of rule.timePreferences) {
                                    let applicableDays = pref.onlyOnDays ? pref.onlyOnDays : data.daysListT;
                                    if (pref.exceptOnDays) {
                                        applicableDays = applicableDays.filter(day => !pref.exceptOnDays!.includes(day));
                                    }

                                    for (const shift of pref.shifts) {
                                        const hours = shift === 'Manha' ? data.hoursListManha : shift === 'Tarde' ? data.hoursListTarde : data.hoursListNoite;
                                        for (const day of applicableDays) {
                                            for (const hour of hours) {
                                                pts.push(new PreferredTimeSlot(day, hour));
                                            }
                                        }
                                    }
                                }
                                rules.push(new ConstraintActivitiesPreferredTimeSlots(rule.teacher, "", "", "", "", pts, 100, true, rule.comment));
                                break;
                            }
                            case 'TeacherComplexTimePreference': {
                                const pts: PreferredTimeSlot[] = [];
                                for (const pref of rule.timePreferences) {
                                    let applicableDays = pref.onlyOnDays ? pref.onlyOnDays : data.daysListT;
                                    if (pref.exceptOnDays) {
                                        applicableDays = applicableDays.filter(day => !pref.exceptOnDays!.includes(day));
                                    }

                                    for (const shift of pref.shifts) {
                                        const hours = shift === 'Manha' ? data.hoursListManha : shift === 'Tarde' ? data.hoursListTarde : data.hoursListNoite;
                                        for (const day of applicableDays) {
                                            for (const hour of hours) {
                                                pts.push(new PreferredTimeSlot(day, hour));
                                            }
                                        }
                                    }
                                }
                                rules.push(new ConstraintActivitiesPreferredTimeSlots(rule.teacher, "", "", "", "", pts, 100, true, rule.comment));
                                break;
                            }
                            case 'ConcentrateTeacherActivitiesByTag':
                                for (const teacher of rule.teachers) {
                                    if (teacherExists(teacher)) {
                                        const activities = data.getActivities({ teacher: teacher, tag: rule.tag, active: true });
                                        if (activities.length > 0) {
                                            const duration = activities.reduce((sum, a) => sum + a.duration, 0);
                                            if (duration >= rule.minHoursDaily) {
                                                rules.push(new ConstraintTeacherActivityTagMinHoursDaily(teacher, rule.tag, rule.minHoursDaily, true, 100, true, rule.comment));
                                            }
                                        }
                                    }

                                }
                                break;

                            case 'GroupAndOrderSubjectActivities': {
                                const activities = data.getActivities({ teacher: rule.teacher, subject: rule.subject, active: true });
                                const groupSize = rule.groupSize || 2;
                                if (activities.length >= groupSize) {
                                    for (let i = 0; i <= activities.length - groupSize; i += groupSize) {
                                        const actA = activities[i];
                                        const actB = activities[i + 1];
                                        rules.push(new ConstraintTwoActivitiesConsecutive(actA.id, actB.id, 100, true, rule.comment));
                                        rules.push(new ConstraintTwoActivitiesOrdered(actA.id, actB.id, 100, true, rule.comment));
                                    }
                                }
                                break;
                            }

                            // ... outros cases para regras de docente

                        }
                    }

                    // --- LÓGICA DE MAX DAYS PER WEEK (AGORA DENTRO DO ESCOPO CORRETO) ---
                    if (semesterConfig.teacherMaxDaysPerWeek && semesterConfig.teacherMaxDaysPerWeek.active) {
                        const config = semesterConfig.teacherMaxDaysPerWeek;
                        const allTeachers = data.teachersList ? data.teachersList.teachers.map(t => t.name) : [];
                        const teachersWithSpecificRule = new Set<string>();


                        // 1. Cria as regras de exceção primeiro
                        if (config.exceptions && Array.isArray(config.exceptions)) {
                            for (const exception of config.exceptions) {
                                if (exception.teacher && exception.maxDays) {
                                    if (teacherExists(exception.teacher)) {
                                        rules.push(new ConstraintTeacherMaxDaysPerWeek_Individual(
                                            exception.teacher,
                                            exception.maxDays
                                        ));
                                        teachersWithSpecificRule.add(exception.teacher);
                                        console.log(`-- Aplicando exceção MaxDays=${exception.maxDays} para: ${exception.teacher}.`);
                                    }

                                }
                            }
                        }

                        // 2. Cria a regra genérica para os professores restantes
                        if (config.defaultValue) {
                            const teachersWithoutRule = allTeachers.filter(t => !teachersWithSpecificRule.has(t));
                            if (teachersWithoutRule.length > 0) {
                                // A regra do FET para "todos os professores" é uma única tag.
                                // No entanto, criar regras individuais é mais explícito e evita conflitos.
                                // Vamos manter a criação de regras individuais para o padrão também.
                                console.log(`-- Aplicando regra padrão MaxDays=${config.defaultValue} para ${teachersWithoutRule.length} professores restantes...`);
                                for (const teacherName of teachersWithoutRule) {

                                    if (!teachersWithMaxDaysRule.has(teacherName)) {
                                        if (data.hasActivitiesActive({ teacher: teacherName })) {
                                            // --- CORREÇÃO NA ORDEM DOS ARGUMENTOS ---
                                            if (teacherExists(teacherName)) {
                                                rules.push(new ConstraintTeacherMaxDaysPerWeek_Individual(
                                                    teacherName, // 1º argumento: nome do professor
                                                    config.defaultValue, // 2º argumento: número de dias
                                                    100,
                                                    true,
                                                    `Regra padrão: máximo de ${config.defaultValue} dias.`
                                                ));
                                            }

                                        }
                                    }

                                }
                            }
                        }
                    }
                    // --- FIM DA LÓGICA ---


                    // Passo 2: Obter a lista de todos os professores do arquivo .fet
                    const allTeachers = data.teachersList ? data.teachersList.teachers.map(t => t.name) : [];

                    console.log("allTeachers = " + allTeachers.length);



                    // Passo 3: Aplicar a regra padrão para os professores 
                    if (allTeachers.length > 0) {

                        // Passo 3: Aplicar a regra padrão de descanso para os professores restantes
                        console.log("-- Aplicando regra padrão de Descanso=11h para professores restantes...");
                        for (const teacherName of allTeachers) {
                            // Se o professor NÃO está na lista de exceções...
                            if (!teachersWithRestingRule.has(teacherName)) {
                                // ... e se ele tem atividades neste semestre...
                                if (data.hasActivitiesActive({ teacher: teacherName })) {
                                    // ... aplica a regra padrão de 11 horas.
                                    rules.push(new ConstraintTeacherMinRestingHoursOneTeacher(
                                        teacherName,
                                        3, // A regra padrão
                                        true, // Circular por padrão
                                        100,
                                        true,
                                        "Regra padrão: mínimo de 11 horas de descanso."
                                    ));
                                }
                            }
                        }


                        // console.log("-- Aplicando regra padrão de MaxDays=4 para professores restantes...");
                        // for (const teacherName of allTeachers) {
                        //     // Se o professor NÃO está na lista de exceções...
                        //     if (!teachersWithMaxDaysRule.has(teacherName)) {
                        //         // ... e se ele tem atividades neste semestre...
                        //         if (data.hasActivitiesActive({ teacher: teacherName })) {
                        //             // ... aplica a regra padrão de 4 dias.
                        //             rules.push(new ConstraintTeacherMaxDaysPerWeek(
                        //                 teacherName,
                        //                 5, // A regra padrão
                        //                 100,
                        //                 true,
                        //                 "Regra padrão: máximo de 4 dias de trabalho por semana."
                        //             ));
                        //         }
                        //     }
                        // }
                    } else {
                        console.log("-- allTeachers está vazio..");
                    }
                }


            }
        } else {
            console.log(`As regras do período "${semester.period}" não foram aplicadas porque o período letivo é OUTRO: "${periodoHorario}"`);
        }



    }
    // O 'return' final deve estar aqui, fora do loop, para retornar todas as regras de todos os semestres.
    return rules.filter(rule => rule.active);
}