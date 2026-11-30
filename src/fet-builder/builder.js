// src/builder/builder.ts
//import { RuleConfig } from '../types.js'; 
//import { LoadData } from '../data/LoadData.js';

import Constraint from '../models/Constraint.js';
import ConstraintActivitiesPreferredTimeSlots from '../models/ConstraintActivitiesPreferredTimeSlots.js';
import ConstraintTeacherMaxDaysPerWeek from '../models/ConstraintTeacherMaxDaysPerWeek.js';
import ConstraintActivityPreferredStartingTimes from '../models/ConstraintActivityPreferredStartingTime.js'; // Singular version
import Activity from '../models/Activity.js'; // Import necessary models
import PreferredStartingTime from '../models/PreferredStartingTime.js';
import SelectedTimeSlot from '../models/SelectedTimeSlot.js';

// Import specific constraints used by helpers and main logic
import ConstraintTwoActivitiesConsecutive from '../models/ConstraintTwoActivitiesConsecutive.js';
import ConstraintActivitiesPreferredStartingTimes from '../models/ConstraintActivitiesPreferredStartingTimes.js'; // Filtered version
import ConstraintActivityPreferredStartingTimeUp from '../models/ConstraintActivityPreferredStartingTimeUp.js'; // Singular version
import ConstraintActivityEndsStudentsDay from '../models/ConstraintActivityEndsStudentsDay.js';
import PreferredTimeSlot from '../models/PreferredTimeSlot.js';
import ConstraintActivitiesNotOverlapping from '../models/ConstraintActivitiesNotOverlapping.js';
import ConstraintActivitiesSameStartingDay from '../models/ConstraintActivitiesSameStartingDay.js';
import ConstraintMinGapsBetweenActivities from '../models/ConstraintMinGapsBetweenActivities.js';
import ConstraintTeacherActivityTagMinHoursDaily from '../models/ConstraintTeacherActivityTagMinHoursDaily.js';
import ConstraintTeacherIntervalMaxDaysPerWeek from '../models/ConstraintTeacherIntervalMaxDaysPerWeek.js';
import ConstraintMaxDaysBetweenActivities from '../models/ConstraintMaxDaysBetweenActivities.js';
import ConstraintActivitiesOccupyMaxTimeSlotsFromSelection from '../models/ConstraintActivitiesOccupyMaxTimeSlotsFromSelection.js';
import ConstraintActivitiesMinSimultaneousInSelectedTimeSlots from '../models/ConstraintActivitiesMinSimultaneousInSelectedTimeSlots.js';
import ConstraintTwoSetsOfActivitiesOrdered from '../models/ConstraintTwoSetsOfActivitiesOrdered.js';
//import  ConstraintActivityPreferredRoom  from '../models/ConstraintActivityPreferredRoom'; // For SalaFixa logic if moved here

import ConstraintTeacherMaxDaysPerWeekTeacherMax from '../models/ConstraintTeacherMaxDaysPerWeek.js'; // Herda de TeacherMax (renomeada para evitar conflito)
import ConstraintActivityPreferredTimeSlotsOneActivity from '../models/ConstraintActivityPreferredTimeSlots.js'; // Herda de OneActivity (para uma única atividade)
import ConstraintTeacherMaxDaysPerWeekTimeConstraint from '../models/ConstraintTeachersMaxDaysPerWeek.js'; // Herda de TimeConstraint (para todos os professores) - Verificar se é usada aqui ou em outro script
import ConstraintTeacherMaxGapsPerWeek from '../models/ConstraintTeacherMaxGapsPerWeek.js'; // Herda de TeacherMax
import ConstraintTeacherMaxGapsPerDay from '../models/ConstraintTeacherMaxGapsPerDay.js'; // Herda de TeacherMax
import ConstraintTeacherMinHoursDaily from '../models/ConstraintTeacherMinHoursDaily.js'; // Herda de OneTeacher
import ConstraintTeacherActivityTagMaxHoursDaily from '../models/ConstraintTeacherActivityTagMaxHoursDaily.js'; // Herda de OneTeacher
import ConstraintTeacherMaxHoursDailyInInterval from '../models/ConstraintTeacherMaxHoursDailyInInterval.js'; // Herda de OneTeacher
import ConstraintTeacherMinRestingHoursOneTeacher from '../models/ConstraintTeacherMinRestingHours.js'; // Herda de OneTeacher (para um único professor)
import ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags from '../models/ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags.js'; // Herda de FirstSecondActivityTag
import ConstraintTwoActivitiesGrouped from '../models/ConstraintTwoActivitiesGrouped.js'; // Herda de FirstSecondActivityId
import ConstraintTwoActivitiesOrdered from '../models/ConstraintTwoActivitiesOrdered.js'; // Herda de FirstSecondActivityId
import ConstraintTwoActivitiesOrderedIfSameDay from '../models/ConstraintTwoActivitiesOrderedIfSameDay.js'; // Herda de FirstSecondActivityId
import ConstraintStudentsSetEarlyMaxBeginningsAtSecondHour from '../models/ConstraintStudentsSetEarlyMaxBeginningsAtSecondHour.js'; // Herda de OneStudent
import ConstraintStudentsSetMaxHoursDaily from '../models/ConstraintStudentsSetMaxHoursDaily.js'; // Herda de OneStudent
import ConstraintStudentsSetIntervalMaxDaysPerWeek from '../models/ConstraintStudentsSetIntervalMaxDaysPerWeek.js'; // Herda de OneStudent
import ConstraintStudentsSetMaxGapsPerWeek from '../models/ConstraintStudentsSetMaxGapsPerWeek.js'; // Herda de OneStudent
import ConstraintStudentsSetMinHoursDaily from '../models/ConstraintStudentsSetMinHoursDaily.js'; // Herda de OneStudent
import ConstraintStudentsSetActivityTagMinHoursDaily from '../models/ConstraintStudentsSetActivityTagMinHoursDaily.js'; // Herda de OneStudent
import ConstraintStudentsSetMaxDaysPerWeekOneStudent from '../models/ConstraintStudentsSetMaxDaysPerWeek.js'; // Herda de OneStudent (para um único conjunto de alunos)

import ConstraintActivitiesOccupyMinTimeSlotsFromSelection from '../models/ConstraintActivitiesOccupyMinTimeSlotsFromSelection.js';
import ConstraintActivityPreferredStartingTime from '../models/ConstraintActivityPreferredStartingTime.js';
import ConstraintMinDaysBetweenActivities from '../models/ConstraintMinDaysBetweenActivities.js';
import ConstraintActivitiesSameStartingTime from '../models/ConstraintActivitiesSameStartingTime.js';
//import ConstraintTeacherNotAvailableTimes from '../models/ConstraintTeacherNotAvailableTimes.js';
//import { ConstraintTeacherMinRestingHours } from '../constraints/ConstraintTeacherMinRestingHours.js';
//import { ConstraintStudentsSetNotAvailableTimes } from '../constraints/ConstraintStudentsSetNotAvailableTimes.js';
//import { ConstraintSubjectPreferredRooms } from '../constraints/ConstraintSubjectPreferredRooms.js';

// Esta função agora recebe os dados do MongoDB
export async function buildConstraintsFromDb(db, semestre) {
    console.log(`[Builder] Iniciando construção de restrições para o semestre ${semestre}`);
    const newConstraints = [];

    // 1. Busca todos os dados necessários do banco de uma só vez (eficiência)
    console.log('[Builder] Buscando dados de staging e regras de produção...');
    const [
        regrasAtivas,
        professores,
        turmas,
        disciplinas
        // Adicione outras coleções de staging aqui se forem necessárias para alguma regra
    ] = await Promise.all([
        db.collection('staging_regras').find({ semestre, active: true }).toArray(),
        db.collection('staging_professores').find({ semestre }).toArray(),
        db.collection('staging_turmas').find({ semestre }).toArray(),
        db.collection('staging_disciplinas').find({ semestre }).toArray()
    ]);

    console.log(`[Builder] Encontradas ${regrasAtivas.length} regras ativas para processar.`);


    // Para cada regra ativa, instancia a classe correspondente
    for (const regra of regrasAtivas) {
        try {
            switch (regra.type) {
                // --- REGRAS DE DOCENTE ---
                case 'ConstraintTeacherMinRestingHours':
                    // Exemplo: Esta regra pode precisar do NOME do professor
                    newConstraints.push(new ConstraintTeacherMinRestingHours(
                        regra.details.Minimum_Resting_Hours,
                        regra.details.Teacher // Passa o nome do professor específico da regra
                    ));
                    break;

                case 'ConstraintTeacherNotAvailableTimes':
                    // Exemplo: Precisa do nome do professor e da lista de horários
                    newConstraints.push(new ConstraintTeacherNotAvailableTimes(
                        regra.details.Teacher,
                        regra.details.Not_Available_Time // Array de { Day, Hour }
                    ));
                    break;

                // --- REGRAS DE TURMA ---
                case 'ConstraintStudentsSetNotAvailableTimes':
                    newConstraints.push(new ConstraintStudentsSetNotAvailableTimes(
                        regra.details.Students,
                        regra.details.Not_Available_Time
                    ));
                    break;

                case 'ConstraintStudentsSetHomeRooms':
                    newConstraints.push(new ConstraintStudentsSetHomeRooms(
                        regra.details.Students,
                        regra.details.Preferred_Room // Pode ser um array ou string
                    ));
                    break;

                // --- REGRAS DE DISCIPLINA ---
                case 'ConstraintSubjectPreferredRooms':
                    newConstraints.push(new ConstraintSubjectPreferredRooms(
                        regra.details.Subject,
                        regra.details.Preferred_Room
                    ));
                    break;

                // --- REGRAS GERAIS (ATIVIDADES) ---
                case 'ConstraintMinDaysBetweenActivities':
                    // Exemplo: Pode precisar dos detalhes das atividades para funcionar
                    newConstraints.push(new ConstraintMinDaysBetweenActivities(
                        regra.details.MinDays,
                        regra.details.Activity_Id // Array de IDs
                    ));
                    break;

                case 'ConstraintActivityPreferredRoom':
                    newConstraints.push(new ConstraintActivityPreferredRoom(
                        regra.details.Activity_Id,
                        regra.details.Room
                    ));
                    break;

                default:
                    // Log para regras que ainda não foram mapeadas
                    console.warn(`[Builder] AVISO: O tipo de regra "${regra.type}" não possui uma classe de construção mapeada e será ignorado.`);
                    break;
            }
        } catch (error) {
            console.error(`[Builder] ERRO ao construir a regra do tipo "${regra.type}" (ID: ${regra._id}):`, error);
        }
    }

    console.log(`[Builder] Construção finalizada. ${newConstraints.length} objetos de restrição foram criados.`);
    return newConstraints;
}