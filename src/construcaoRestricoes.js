// src/construcaoRestricoes.ts

import { buildConstraintsFromConfig } from './novobuilder.js';
import { LoadData } from './data/LoadData.js';
import fs from 'fs'; // Importa o módulo File System
import { validateAndSanitizeFetXml } from './utils/xmlValidator.js'; // <-- NOVO IMPORT

function removeIntervalFromRoomNotAvailableTimes(xmlContent) {
    console.log("Pré-processamento: Removendo intervalo das restrições <ConstraintRoomNotAvailableTimes>...");

    // Regex para encontrar TODOS os blocos de ConstraintRoomNotAvailableTimes
    const constraintBlockRegex = /<ConstraintRoomNotAvailableTimes>[\s\S]*?<\/ConstraintRoomNotAvailableTimes>/g;
    const allConstraintBlocks = xmlContent.match(constraintBlockRegex);

    if (!allConstraintBlocks) {
        console.log("   -> Nenhum bloco <ConstraintRoomNotAvailableTimes> encontrado.");
        return xmlContent;
    }

    let cleanedXml = xmlContent;
    let blocksModified = 0;

    for (const originalBlock of allConstraintBlocks) {
        // Regex para encontrar cada <Not_Available_Time> individualmente
        const slotRegex = /<Not_Available_Time>[\s\S]*?<\/Not_Available_Time>/g;
        const allSlots = originalBlock.match(slotRegex) || [];

        // Filtra para manter apenas os que NÃO são o intervalo noturno
        const filteredSlots = allSlots.filter(slotTag => !slotTag.includes('Intervalo (20:40 - 21:00)'));

        if (allSlots.length === filteredSlots.length) {
            continue; // Pula para o próximo bloco se nada mudou
        }

        blocksModified++;

        // Atualiza a contagem
        const newCount = filteredSlots.length;
        const numberRegex = /<Number_of_Not_Available_Times>(\d+)<\/Number_of_Not_Available_Times>/;
        let newBlock = originalBlock.replace(numberRegex, `<Number_of_Not_Available_Times>${newCount}</Number_of_Not_Available_Times>`);

        // Remove todos os slots antigos e reconstrói com os filtrados
        newBlock = newBlock.replace(slotRegex, '');
        const insertionPointRegex = /(<Number_of_Not_Available_Times>\d+<\/Number_of_Not_Available_Times>)/;
        const finalBlock = newBlock.replace(insertionPointRegex, `$1\n${filteredSlots.join('\n')}`);

        // Substitui o bloco específico no XML geral
        cleanedXml = cleanedXml.replace(originalBlock, finalBlock);
    }

    if (blocksModified > 0) {
        console.log(`   -> ${blocksModified} blocos de restrição de sala indisponível foram limpos.`);
    } else {
        console.log("   -> Nenhum intervalo (20:40 - 21:00) encontrado em nenhuma restrição de sala indisponível.");
    }

    return cleanedXml;
}


/**
 * Remove os blocos de intervalo do XML e atualiza a contagem de horas.
 * @param xmlContent O conteúdo do arquivo .fet como string.
 * @returns O conteúdo do arquivo .fet modificado.
 */
function removeIntervalFromHoursList(xmlContent) {
    console.log("Pré-processamento 1/2: Removendo intervalo da <Hours_List>...");

    // Regex para encontrar o bloco INTEIRO de Hours_List
    const listBlockRegex = /<Hours_List>[\s\S]*?<\/Hours_List>/;
    const blockMatch = xmlContent.match(listBlockRegex);

    if (!blockMatch) {
        console.log("   -> Bloco <Hours_List> não encontrado. Nenhuma alteração feita.");
        return xmlContent;
    }

    const originalBlock = blockMatch[0];

    // Regex para encontrar CADA <Hour> individualmente dentro do bloco
    const hourRegex = /<Hour>[\s\S]*?<\/Hour>/g;
    const allHours = originalBlock.match(hourRegex) || [];

    // Filtra para manter apenas os que NÃO são o intervalo noturno
    const filteredHours = allHours.filter(hourTag => !hourTag.includes('Intervalo (20:40 - 21:00)'));

    if (allHours.length === filteredHours.length) {
        console.log("   -> Nenhum intervalo (20:40 - 21:00) encontrado na <Hours_List>.");
        return xmlContent;
    }

    // Atualiza a contagem
    const newCount = filteredHours.length;
    const numberRegex = /<Number_of_Hours>(\d+)<\/Number_of_Hours>/;
    let newBlock = originalBlock.replace(numberRegex, `<Number_of_Hours>${newCount}</Number_of_Hours>`);

    // Remove TODOS os <Hour> antigos do bloco para depois reinserir os filtrados
    newBlock = newBlock.replace(hourRegex, '');

    // Encontra o ponto de inserção (logo após a tag de contagem)
    const insertionPointRegex = /(<Number_of_Hours>\d+<\/Number_of_Hours>)/;

    // Reconstrói o bloco com as horas filtradas
    const finalBlock = newBlock.replace(insertionPointRegex, `$1\n${filteredHours.join('\n')}`);

    console.log(`   -> Contagem de horas atualizada para ${newCount}.`);

    // Substitui o bloco inteiro no XML original pelo bloco final reconstruído
    return xmlContent.replace(originalBlock, finalBlock);
}


/**
 * Remove o bloco de intervalo da restrição de pausas e atualiza a contagem.
 * @param xmlContent O conteúdo do arquivo .fet como string.
 * @returns O conteúdo do arquivo .fet modificado.
 */
function removeIntervalFromBreakTimes(xmlContent) {
    console.log("Pré-processamento 2/2: Removendo intervalo da <ConstraintBreakTimes>...");

    // Regex para encontrar o bloco INTEIRO de ConstraintBreakTimes
    const constraintBlockRegex = /<ConstraintBreakTimes>[\s\S]*?<\/ConstraintBreakTimes>/;
    const blockMatch = xmlContent.match(constraintBlockRegex);

    if (!blockMatch) {
        console.log("   -> Bloco <ConstraintBreakTimes> não encontrado. Nenhuma alteração feita.");
        return xmlContent;
    }

    const originalBlock = blockMatch[0];
    let contentInsideBlock = originalBlock;

    // Regex para encontrar CADA <Break_Time> individualmente
    const breakTimeRegex = /<Break_Time>[\s\S]*?<\/Break_Time>/g;
    const allBreaks = originalBlock.match(breakTimeRegex) || [];

    // Filtra para manter apenas os que NÃO são o intervalo noturno
    const filteredBreaks = allBreaks.filter(breakTag => !breakTag.includes('Intervalo (20:40 - 21:00)'));

    if (allBreaks.length === filteredBreaks.length) {
        console.log("   -> Nenhum intervalo (20:40 - 21:00) encontrado na <ConstraintBreakTimes>.");
        return xmlContent;
    }

    // Atualiza a contagem
    const newCount = filteredBreaks.length;
    const numberRegex = /<Number_of_Break_Times>(\d+)<\/Number_of_Break_Times>/;
    let newBlock = originalBlock.replace(numberRegex, `<Number_of_Break_Times>${newCount}</Number_of_Break_Times>`);

    // Remove TODOS os break times do bloco antigo para depois reinserir os filtrados
    newBlock = newBlock.replace(breakTimeRegex, '');

    // Encontra o ponto de inserção (logo após a tag de contagem)
    const insertionPointRegex = /(<Number_of_Break_Times>\d+<\/Number_of_Break_Times>)/;

    // Reconstrói o bloco com os intervalos filtrados
    const finalBlock = newBlock.replace(insertionPointRegex, `$1\n${filteredBreaks.join('\n')}`);

    console.log(`   -> Contagem de pausas atualizada para ${newCount}.`);

    // Substitui o bloco inteiro no XML original pelo bloco final reconstruído
    return xmlContent.replace(originalBlock, finalBlock);
}

function removeIntervalFromPreferredSlots(xmlContent) {
    console.log("Pré-processamento 3/3: Removendo intervalo das restrições <ConstraintActivitiesPreferredTimeSlots>...");

    // Regex para encontrar TODOS os blocos de ConstraintActivitiesPreferredTimeSlots
    const constraintBlockRegex = /<ConstraintActivitiesPreferredTimeSlots>[\s\S]*?<\/ConstraintActivitiesPreferredTimeSlots>/g;
    const allConstraintBlocks = xmlContent.match(constraintBlockRegex);

    if (!allConstraintBlocks) {
        console.log("   -> Nenhum bloco <ConstraintActivitiesPreferredTimeSlots> encontrado.");
        return xmlContent;
    }

    let cleanedXml = xmlContent;
    let blocksModified = 0;

    // Itera sobre cada bloco de restrição encontrado
    for (const originalBlock of allConstraintBlocks) {
        // Regex para encontrar cada <Preferred_Time_Slot> individualmente
        const slotRegex = /<Preferred_Time_Slot>[\s\S]*?<\/Preferred_Time_Slot>/g;
        const allSlots = originalBlock.match(slotRegex) || [];

        // Filtra para manter apenas os que NÃO são o intervalo noturno
        const filteredSlots = allSlots.filter(slotTag => !slotTag.includes('Intervalo (20:40 - 21:00)'));

        // Se nada mudou neste bloco, pula para o próximo
        if (allSlots.length === filteredSlots.length) {
            continue;
        }

        blocksModified++;

        // Atualiza a contagem
        const newCount = filteredSlots.length;
        const numberRegex = /<Number_of_Preferred_Time_Slots>(\d+)<\/Number_of_Preferred_Time_Slots>/;
        let newBlock = originalBlock.replace(numberRegex, `<Number_of_Preferred_Time_Slots>${newCount}</Number_of_Preferred_Time_Slots>`);

        // Remove todos os slots antigos e reconstrói com os filtrados
        newBlock = newBlock.replace(slotRegex, '');
        const insertionPointRegex = /(<Number_of_Preferred_Time_Slots>\d+<\/Number_of_Preferred_Time_Slots>)/;
        const finalBlock = newBlock.replace(insertionPointRegex, `$1\n${filteredSlots.join('\n')}`);

        // Substitui o bloco específico no XML geral
        cleanedXml = cleanedXml.replace(originalBlock, finalBlock);
    }

    if (blocksModified > 0) {
        console.log(`   -> ${blocksModified} blocos de restrição de horários preferidos foram limpos.`);
    } else {
        console.log("   -> Nenhum intervalo (20:40 - 21:00) encontrado em nenhuma restrição de horários preferidos.");
    }

    return cleanedXml;
}

function removeIntervalFromNotAvailableTimes(xmlContent) {
    console.log("Pré-processamento 4/4: Removendo intervalo das restrições <ConstraintStudentsSetNotAvailableTimes>...");

    // Regex para encontrar TODOS os blocos de ConstraintStudentsSetNotAvailableTimes
    const constraintBlockRegex = /<ConstraintStudentsSetNotAvailableTimes>[\s\S]*?<\/ConstraintStudentsSetNotAvailableTimes>/g;
    const allConstraintBlocks = xmlContent.match(constraintBlockRegex);

    if (!allConstraintBlocks) {
        console.log("   -> Nenhum bloco <ConstraintStudentsSetNotAvailableTimes> encontrado.");
        return xmlContent;
    }

    let cleanedXml = xmlContent;
    let blocksModified = 0;

    // Itera sobre cada bloco de restrição encontrado
    for (const originalBlock of allConstraintBlocks) {
        // Regex para encontrar cada <Not_Available_Time> individualmente
        const slotRegex = /<Not_Available_Time>[\s\S]*?<\/Not_Available_Time>/g;
        const allSlots = originalBlock.match(slotRegex) || [];

        // Filtra para manter apenas os que NÃO são o intervalo noturno
        const filteredSlots = allSlots.filter(slotTag => !slotTag.includes('Intervalo (20:40 - 21:00)'));

        // Se nada mudou neste bloco, pula para o próximo
        if (allSlots.length === filteredSlots.length) {
            continue;
        }

        blocksModified++;

        // Atualiza a contagem
        const newCount = filteredSlots.length;
        const numberRegex = /<Number_of_Not_Available_Times>(\d+)<\/Number_of_Not_Available_Times>/;
        let newBlock = originalBlock.replace(numberRegex, `<Number_of_Not_Available_Times>${newCount}</Number_of_Not_Available_Times>`);

        // Remove todos os slots antigos e reconstrói com os filtrados
        newBlock = newBlock.replace(slotRegex, '');
        const insertionPointRegex = /(<Number_of_Not_Available_Times>\d+<\/Number_of_Not_Available_Times>)/;
        const finalBlock = newBlock.replace(insertionPointRegex, `$1\n${filteredSlots.join('\n')}`);

        // Substitui o bloco específico no XML geral
        cleanedXml = cleanedXml.replace(originalBlock, finalBlock);
    }

    if (blocksModified > 0) {
        console.log(`   -> ${blocksModified} blocos de restrição de horários indisponíveis foram limpos.`);
    } else {
        console.log("   -> Nenhum intervalo (20:40 - 21:00) encontrado em nenhuma restrição de horários indisponíveis.");
    }

    return cleanedXml;
}

function removeIntervalFromTeacherNotAvailableTimes(xmlContent) {
    console.log("Pré-processamento 5/5: Removendo intervalo das restrições <ConstraintTeacherNotAvailableTimes>...");

    // Regex para encontrar TODOS os blocos de ConstraintTeacherNotAvailableTimes
    const constraintBlockRegex = /<ConstraintTeacherNotAvailableTimes>[\s\S]*?<\/ConstraintTeacherNotAvailableTimes>/g;
    const allConstraintBlocks = xmlContent.match(constraintBlockRegex);

    if (!allConstraintBlocks) {
        console.log("   -> Nenhum bloco <ConstraintTeacherNotAvailableTimes> encontrado.");
        return xmlContent;
    }

    let cleanedXml = xmlContent;
    let blocksModified = 0;

    // Itera sobre cada bloco de restrição encontrado
    for (const originalBlock of allConstraintBlocks) {
        // Regex para encontrar cada <Not_Available_Time> individualmente
        const slotRegex = /<Not_Available_Time>[\s\S]*?<\/Not_Available_Time>/g;
        const allSlots = originalBlock.match(slotRegex) || [];

        // Filtra para manter apenas os que NÃO são o intervalo noturno
        const filteredSlots = allSlots.filter(slotTag => !slotTag.includes('Intervalo (20:40 - 21:00)'));

        // Se nada mudou neste bloco, pula para o próximo
        if (allSlots.length === filteredSlots.length) {
            continue;
        }

        blocksModified++;

        // Atualiza a contagem
        const newCount = filteredSlots.length;
        const numberRegex = /<Number_of_Not_Available_Times>(\d+)<\/Number_of_Not_Available_Times>/;
        let newBlock = originalBlock.replace(numberRegex, `<Number_of_Not_Available_Times>${newCount}</Number_of_Not_Available_Times>`);

        // Remove todos os slots antigos e reconstrói com os filtrados
        newBlock = newBlock.replace(slotRegex, '');
        const insertionPointRegex = /(<Number_of_Not_Available_Times>\d+<\/Number_of_Not_Available_Times>)/;
        const finalBlock = newBlock.replace(insertionPointRegex, `$1\n${filteredSlots.join('\n')}`);

        // Substitui o bloco específico no XML geral
        cleanedXml = cleanedXml.replace(originalBlock, finalBlock);
    }

    if (blocksModified > 0) {
        console.log(`   -> ${blocksModified} blocos de restrição de horários indisponíveis de professores foram limpos.`);
    } else {
        console.log("   -> Nenhum intervalo (20:40 - 21:00) encontrado em nenhuma restrição de horários indisponíveis de professores.");
    }

    return cleanedXml;
}



async function main() {
    console.log("Iniciando o processo de construção de restrições...");

    // 1. Defina os caminhos dos arquivos
    const inputFilePath = '../files/exportacao.fet'; // Arquivo original
    const outputFilePath = '../files/exportacao_com_novas_regras.fet'; // Novo arquivo a ser gerado
    const disableRulesConfigPath = './disable-rules.config.json'; // Novo arquivo de restriction

    try {
        // Carrega os dados para o builder usar (ele precisa saber sobre alunos, professores, etc.)
        const dataLoader = new LoadData(inputFilePath);
        await dataLoader.load();

        // Gera a lista de novos objetos de restrição
        const newConstraints = await buildConstraintsFromConfig(dataLoader);

        console.log("\n========================================");
        console.log(`PROCESSO FINALIZADO: ${newConstraints.length} restrições ativas foram geradas.`);
        console.log("========================================");

        // --- NOVO BLOCO DE LÓGICA PARA INJETAR AS RESTRIÇÕES ---

        // A. Lê o conteúdo completo do arquivo .fet original
        const originalFileContent = fs.readFileSync(inputFilePath, 'utf-8');
        const contentWithoutHour = removeIntervalFromHoursList(originalFileContent);
        const contentWithoutBreak = removeIntervalFromBreakTimes(contentWithoutHour);
        const contentWithoutPreferred = removeIntervalFromPreferredSlots(contentWithoutBreak); // <-- NOVA ETAPA
        const contentWithoutStudentNA = removeIntervalFromNotAvailableTimes(contentWithoutPreferred); // <-- NOVA ETAPA
        const contentWithoutTeacherNA  = removeIntervalFromTeacherNotAvailableTimes(contentWithoutStudentNA); // <-- NOVA ETAPA FINAL

        const cleanedFileContent = removeIntervalFromRoomNotAvailableTimes(contentWithoutTeacherNA);


        //const cleanedFileContent = (originalFileContent);

        //const disableRulesConfigPath = fs.readFileSync(disableRulesConfigPath, 'utf-8');

        // B. Converte os novos objetos de restrição em uma única string XML
        const newConstraintsXml = newConstraints
            .map(constraint => constraint.getXML())
            .join('\n');

        // C. Define o ponto de inserção: a tag de fechamento do bloco de restrições de tempo.
        const insertionPoint = '</Time_Constraints_List>';

        // D. Verifica se o ponto de inserção (a tag de fechamento) existe no arquivo.
        if (!cleanedFileContent.includes(insertionPoint)) {
            console.error("ERRO: O bloco de fechamento </Time_Constraints_List> não foi encontrado no arquivo original. Não é possível adicionar as novas regras.");
            return; // Interrompe a execução se não encontrar o bloco
        }

        // E. Cria o conteúdo que será injetado.
        // Adicionamos uma quebra de linha antes das novas restrições para manter o XML legível.
        const contentToInject = `\n${newConstraintsXml}\n`;

        // F. Injeta o novo conteúdo ANTES do ponto de inserção (da tag de fechamento)
        // Basicamente, substituímos a tag de fechamento por (NOVAS REGRAS + A PRÓPRIA TAG DE FECHAMENTO)
        const updatedFileContent = cleanedFileContent.replace(
            insertionPoint,
            contentToInject + insertionPoint
        );


        // E. CHAMA A NOVA FUNÇÃO DE VALIDAÇÃO E CORREÇÃO
        const sanitizedFileContent = validateAndSanitizeFetXml(
            updatedFileContent,
            dataLoader.daysListT,      // Passa a lista de nomes de dias
            dataLoader.hoursListFull,   // Passa a lista COMPLETA de nomes de horas
            disableRulesConfigPath
        );

        // G. Escreve o conteúdo final e atualizado no novo arquivo
        fs.writeFileSync(outputFilePath, sanitizedFileContent);

        console.log(`\nArquivo "${outputFilePath}" gerado com sucesso!`);
        console.log("Ele contém a estrutura original do seu arquivo .fet com o bloco de restrições atualizado.");

        // --- FIM DO NOVO BLOCO ---

    } catch (error) {
        console.error("Ocorreu um erro durante a execução:", error);
    }
}

// Executa a função principal
main();