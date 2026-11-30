"use strict";
// src/utils/xmlValidator.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateAndSanitizeFetXml = validateAndSanitizeFetXml;
const fs_1 = __importDefault(require("fs"));
// --- CONFIGURAÇÃO DAS REGRAS ---
// Lista de todas as regras de validação que precisamos aplicar.
// Para adicionar suporte a uma nova restrição, basta adicionar uma entrada aqui.
const listValidationRules = [
    {
        constraintTag: 'ConstraintTeacherNotAvailableTimes',
        itemTag: 'Not_Available_Time',
        counterTag: 'Number_of_Not_Available_Times',
        dayTag: 'Day',
        hourTag: 'Hour'
    },
    {
        constraintTag: 'ConstraintStudentsSetNotAvailableTimes',
        itemTag: 'Not_Available_Time',
        counterTag: 'Number_of_Not_Available_Times',
        dayTag: 'Day',
        hourTag: 'Hour'
    },
    {
        constraintTag: 'ConstraintBreakTimes',
        itemTag: 'Break_Time',
        counterTag: 'Number_of_Break_Times',
        dayTag: 'Day',
        hourTag: 'Hour'
    },
    {
        constraintTag: 'ConstraintActivitiesPreferredTimeSlots',
        itemTag: 'Preferred_Time_Slot',
        counterTag: 'Number_of_Preferred_Time_Slots',
        dayTag: 'Preferred_Day',
        hourTag: 'Preferred_Hour'
    },
    {
        constraintTag: 'ConstraintActivitiesPreferredStartingTimes',
        itemTag: 'Preferred_Starting_Time',
        counterTag: 'Number_of_Preferred_Starting_Times',
        dayTag: 'Preferred_Starting_Day',
        hourTag: 'Preferred_Starting_Hour'
    }
];
/**
 * Valida, remove itens com dias/horas inválidos e corrige as contagens no XML do FET.
 * @param xmlContent O conteúdo completo do arquivo XML.
 * @param validDays Uma lista de nomes de dias válidos.
 * @param validHours Uma lista de nomes de horas válidos.
 * @returns O conteúdo XML com as correções aplicadas.
 */
function validateAndSanitizeFetXml(xmlContent, validDays, validHours, disableConfigPath) {
    console.log("\nIniciando validação e saneamento do XML gerado...");
    let sanitizedContent = xmlContent;
    let config;
    let totalCorrectionsMadeRestriction = 0;
    // --- ETAPA 1: REMOVER REGRAS DESATIVADAS PELO JSON DE CONFIGURAÇÃO ---
    try {
        const configFile = fs_1.default.readFileSync(disableConfigPath, 'utf8');
        config = JSON.parse(configFile);
    }
    catch (error) {
        console.warn(`AVISO: Não foi possível ler ou processar o arquivo de configuração "${disableConfigPath}". Todas as regras do XML serão mantidas. Erro:`, error);
        config = { teacherRules: [], courseRules: [], classRules: [], genericRules: [] }; // Configuração vazia para não quebrar
    }
    // --- ETAPA 2: Remover regras desativadas no arquivo de configuração ---
    // Junta todas as regras de todas as categorias em um único array
    const allRules = [
        ...(config.teacherRules || []),
        ...(config.courseRules || []),
        ...(config.classRules || []),
        ...(config.genericRules || [])
    ];
    const allRulesFromConfig = [
        ...(config.teacherRules || []),
        ...(config.courseRules || []),
        ...(config.classRules || []),
        ...(config.genericRules || [])
    ];
    const rulesToDisable = allRules.filter(rule => !rule.active);
    if (rulesToDisable.length > 0) {
        console.log(`  [INFO] Encontradas ${rulesToDisable.length} chaves de regras para desativar.`);
        for (const ruleToDisable of rulesToDisable) {
            const ruleBlockRegex = new RegExp(`<${ruleToDisable.type}>[\\s\\S]*?<\\/${ruleToDisable.type}>`, 'g');
            if (sanitizedContent.match(ruleBlockRegex)) {
                console.log(`    [DESATIVAÇÃO] Removendo todas as restrições do tipo: <${ruleToDisable.type}>`);
                sanitizedContent = sanitizedContent.replace(ruleBlockRegex, '');
                totalCorrectionsMadeRestriction++;
            }
        }
    }
    // --- ETAPA 2: VALIDAR E CORRIGIR DIAS, HORAS E CONTADORES ---
    // A lógica de validação de contadores e horários inválidos continua a mesma de antes,
    // operando no 'sanitizedContent' que já teve as regras desativadas removidas.
    let totalCorrectionsMade = 0;
    for (const rule of listValidationRules) {
        // Regex para encontrar todos os blocos da restrição específica.
        const constraintBlockRegex = new RegExp(`<${rule.constraintTag}>[\\s\\S]*?<\\/${rule.constraintTag}>`, 'g');
        sanitizedContent = sanitizedContent.replace(constraintBlockRegex, (constraintBlock) => {
            let sanitizedBlock = constraintBlock;
            let wasModified = false;
            // --- LÓGICA 1: REMOVER ITENS COM DIAS/HORAS INVÁLIDOS ---
            const itemRegex = new RegExp(`<${rule.itemTag}>[\\s\\S]*?<\\/${rule.itemTag}>`, 'g');
            const items = constraintBlock.match(itemRegex) || [];
            for (const itemXml of items) {
                const dayMatch = itemXml.match(new RegExp(`<${rule.dayTag}>(.*?)<\\/${rule.dayTag}>`));
                const hourMatch = itemXml.match(new RegExp(`<${rule.hourTag}>(.*?)<\\/${rule.hourTag}>`));
                const day = dayMatch ? dayMatch[1] : null;
                const hour = hourMatch ? hourMatch[1] : null;
                const isDayValid = day ? validDays.includes(day) : false;
                const isHourValid = hour ? validHours.includes(hour) : false;
                if (!isDayValid || !isHourValid) {
                    console.log(`  [SANEAMENTO] Em <${rule.constraintTag}>: Item com dia "${day}" e/ou hora "${hour}" é inválido. Removendo...`);
                    sanitizedBlock = sanitizedBlock.replace(itemXml, '');
                    wasModified = true;
                }
            }
            // --- LÓGICA 2: CORRIGIR O CONTADOR ---
            const counterRegex = new RegExp(`<${rule.counterTag}>(\\d+)<\\/${rule.counterTag}>`);
            const counterMatch = sanitizedBlock.match(counterRegex);
            if (counterMatch) {
                const declaredCount = parseInt(counterMatch[1], 10);
                const actualItemCount = (sanitizedBlock.match(itemRegex) || []).length;
                if (declaredCount !== actualItemCount) {
                    console.log(`  [CORREÇÃO] Em <${rule.constraintTag}>: contador declarava ${declaredCount}, mas o valor real de itens válidos é ${actualItemCount}. Corrigindo...`);
                    const correctedCounterTag = `<${rule.counterTag}>${actualItemCount}</${rule.counterTag}>`;
                    sanitizedBlock = sanitizedBlock.replace(counterRegex, correctedCounterTag);
                    wasModified = true;
                }
            }
            if (wasModified) {
                totalCorrectionsMade++;
            }
            return sanitizedBlock;
        });
    }
    // --- ETAPA 4: Verificar se as regras ATIVAS no config existem no XML final ---
    const rulesToEnable = allRulesFromConfig.filter(rule => rule.active);
    for (const rule of rulesToEnable) {
        if (!sanitizedContent.includes(`<${rule.type}>`)) {
            console.warn(`  [ALERTA DE CONFIGURAÇÃO] A regra do tipo "${rule.type}" está marcada como 'active: true' no JSON de Configuração/Validação, mas não foi encontrada ou foi completamente removida do XML final.`);
        }
    }
    if (totalCorrectionsMade > 0) {
        console.log(`Saneamento concluído. ${totalCorrectionsMade} bloco(s) de restrição foram corrigidos.`);
    }
    else {
        console.log("Saneamento concluído. Nenhuma inconsistência encontrada.");
    }
    return sanitizedContent;
}
