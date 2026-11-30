import fs from 'fs';
import { xml2js } from 'xml-js'; 

// Mapeia os tipos de restrição para as chaves do nosso novo JSON
const ruleCategoryMap: { [key: string]: 'teacherRules' | 'courseRules' | 'classRules' | 'genericRules' } = {
    ConstraintTeacherNotAvailableTimes: 'teacherRules',
    ConstraintActivitiesPreferredTimeSlots: 'teacherRules',
    ConstraintTeachersMaxDaysPerWeek: 'teacherRules',
    // ... adicione outras regras de professor aqui
    
    ConstraintStudentsSetNotAvailableTimes: 'classRules',
    ConstraintTwoActivitiesConsecutive: 'classRules',
    // ... adicione outras regras de turma aqui

    ConstraintTwoActivitiesGrouped: 'courseRules',
    ConstraintTwoActivitiesOrderedIfSameDay: 'courseRules',
    ConstraintMinDaysBetweenActivities: 'courseRules',
    // ... adicione outras regras de curso aqui

    ConstraintBasicCompulsoryTime: 'genericRules',
    ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags: 'genericRules',
    // ... adicione outras regras genéricas aqui
};

// Mapeia os tipos de restrição para traduções legíveis
const translationMap: { [key: string]: string } = {
    ConstraintTeacherNotAvailableTimes: "Define horários indisponíveis para um docente.",
    ConstraintActivitiesPreferredTimeSlots: "Define horários preferenciais para as atividades de um docente.",
    ConstraintStudentsSetNotAvailableTimes: "Define horários em que uma turma está indisponível.",
    ConstraintTwoActivitiesConsecutive: "Força duas aulas a serem em horários consecutivos (aulas geminadas).",
    ConstraintTwoActivitiesGrouped: "Agrupa duas aulas para que ocorram simultaneamente para turmas diferentes.",
    // ... adicione traduções para todos os outros tipos de regras
};

export function generateDisableRuleConfig(inputFilePath: string, outputFilePath: string): void {
    console.log(`Lendo o arquivo de entrada: ${inputFilePath}`);
    const xmlFile = fs.readFileSync(inputFilePath, 'utf8');
    
    const result = xml2js(xmlFile, { compact: true, alwaysArray: true }) as any;

    const timeConstraintsList = result.fet[0].Time_Constraints_List[0];
    
    const ruleConfig = {
        teacherRules: [],
        courseRules: [],
        classRules: [],
        genericRules: []
    } as any;

    for (const constraintType in timeConstraintsList) {
        if (!Object.prototype.hasOwnProperty.call(timeConstraintsList, constraintType)) continue;

        const category = ruleCategoryMap[constraintType] || 'genericRules'; // Categoria padrão é 'generic'

        for (const constraint of timeConstraintsList[constraintType]) {
            let explanation = '';
            if (constraint.Teacher?._text) explanation += `Docente: ${constraint.Teacher._text}. `;
            if (constraint.Students?._text) explanation += `Turma: ${constraint.Students._text}. `;
            if (constraint.Subject?._text) explanation += `Disciplina: ${constraint.Subject._text}. `;
            if (constraint.Comments?._text) explanation += `Comentário: ${constraint.Comments._text}`;
            
            const ruleEntry: any = {
                type: constraintType,
                active: true,
                details: {
                    translation: translationMap[constraintType] || `Regra do tipo ${constraintType}.`,
                    explanation: explanation.trim()
                }
            };
            
            // Adiciona a chave extra para regras de docente
            if (category === 'teacherRules' && constraint.Teacher?._text) {
                ruleEntry.teacher = constraint.Teacher._text;
            }

            ruleConfig[category].push(ruleEntry);
        }
    }
    
    // Ordena as regras de docente por nome
    ruleConfig.teacherRules.sort((a: any, b: any) => (a.teacher || '').localeCompare(b.teacher || ''));

    fs.writeFileSync(outputFilePath, JSON.stringify(ruleConfig, null, 2));
    console.log(`Arquivo de configuração "${outputFilePath}" gerado com sucesso!`);
}