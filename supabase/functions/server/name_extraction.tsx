// Função auxiliar para extrair nome do conteúdo do PDF
// Updated: 2026-02-04 19:10 - Fixed CV keywords
export function extractNameFromText(extractedText: string, nameFromFile: string, isGenericName: boolean): string | null {
  console.log('[NAME-EXTRACTION] 🔵 ========== EXTRACTING NAME FROM CONTENT ==========');
  console.log('[NAME-EXTRACTION] 🔵 Text length:', extractedText.length);
  
  // 🔥 EXPANDED LIST - Keywords from CV sections, job titles, and certifications
  const cvTitleWords = [
    // Spanish/Portuguese section titles
    'aptitudes', 'aptidões', 'habilidades', 'competencias', 'competências', 'skills',
    'experiencia', 'experiência', 'experience', 'educacion', 'educação', 'education',
    'formacion', 'formação', 'formation', 'objetivo', 'objective', 'resumo', 'summary',
    'perfil', 'profile', 'principales', 'main', 'core', 'professional', 'profissional',
    'técnicas', 'tecnicas', 'technical', 'idiomas', 'languages', 'certificados', 'certificates',
    'contacto', 'contact', 'informacion', 'information', 'personal', 'dados',
    // 🔥 Job titles & certifications (NEW!)
    'analyst', 'associate', 'certified', 'specialist', 'developer', 'engineer',
    'manager', 'coordinator', 'director', 'senior', 'junior', 'lead', 'head', 
    'chief', 'officer', 'consultant', 'architect', 'administrator',
    // 🔥 Common certification words
    'microsoft', 'excel', 'word', 'powerpoint', 'office', 'data', 'power',
    'google', 'amazon', 'aws', 'azure', 'oracle', 'salesforce', 'sap'
  ];
  
  const lines = extractedText.split(/[\r\n]+/).filter(l => l.trim().length > 2);
  
  if (lines.length === 0) {
    console.log('[NAME-EXTRACTION] 🔴 No lines found in document');
    return null;
  }
  
  console.log('[NAME-EXTRACTION] 🔵 Found', lines.length, 'lines in document');
  
  // Procurar nas primeiras 15 linhas
  for (let i = 0; i < Math.min(lines.length, 15); i++) {
    const cleanLine = lines[i].trim();
    const words = cleanLine.split(/\s+/);
    
    console.log(`[NAME-EXTRACTION] 🔵 Line ${i + 1}: "${cleanLine.substring(0, 50)}"`);
    
    // Validações rigorosas para identificar um nome de pessoa
    const hasValidWordCount = words.length >= 2 && words.length <= 5;
    const hasValidLength = cleanLine.length >= 5 && cleanLine.length < 60;
    const hasNoNumbers = !/\d/.test(cleanLine);
    const hasNoSpecialChars = !/[@#$%^&*()_+=\[\]{};'":| .<>?\/\\]/.test(cleanLine);
    
    // CRÍTICO: TODAS as palavras devem começar com MAIÚSCULA (nomes próprios)
    const allWordsCapitalized = words.every(word => 
      word.length > 0 && /^[A-ZÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞ]/.test(word[0])
    );
    
    // 🔥 CRITICAL: Must not contain ANY CV keyword
    const hasNoTitleWords = !words.some(word => 
      cvTitleWords.includes(word.toLowerCase())
    );
    
    // Verificar se não é tudo maiúsculo (títulos geralmente são assim)
    const isNotAllCaps = cleanLine !== cleanLine.toUpperCase();
    
    const looksLikeName = hasValidWordCount && hasValidLength && hasNoNumbers && 
                          hasNoSpecialChars && allWordsCapitalized && hasNoTitleWords && 
                          isNotAllCaps;
    
    console.log(`[NAME-EXTRACTION]    Validations: count=${hasValidWordCount}, length=${hasValidLength}, noNum=${hasNoNumbers}`);
    console.log(`[NAME-EXTRACTION]    capitals=${allWordsCapitalized}, noTitles=${hasNoTitleWords}, notAllCaps=${isNotAllCaps}`);
    console.log(`[NAME-EXTRACTION]    => Looks like name: ${looksLikeName}`);
    
    if (looksLikeName) {
      console.log('[NAME-EXTRACTION] 🟢 ✅ NAME FOUND IN DOCUMENT:', cleanLine);
      return cleanLine;
    }
  }
  
  // Fallback: usar nome do arquivo SE não for genérico
  if (!isGenericName) {
    const words = nameFromFile.split(/\s+/);
    if (words.length >= 2 && words.length <= 5 && nameFromFile.length < 60) {
      console.log('[NAME-EXTRACTION] 🟡 Using filename as fallback:', nameFromFile);
      return nameFromFile;
    } else {
      console.log('[NAME-EXTRACTION] 🔴 Filename does not look like a valid name');
    }
  } else {
    console.log('[NAME-EXTRACTION] 🔴 Filename is generic:', nameFromFile);
  }
  
  console.log('[NAME-EXTRACTION] 🔴 No name found');
  return null;
}
