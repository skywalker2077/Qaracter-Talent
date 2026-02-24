import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Linkedin, Loader2, CheckCircle2, Info, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { API_BASE_URL, getAuthHeaders } from '@/lib/supabase';

interface LinkedInImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (data: {
    firstName?: string;
    lastName?: string;
    linkedInUrl?: string;
    summary?: string;
    experience?: string;
    email?: string;
    phone?: string;
    currentRole?: string;
    currentCompany?: string;
  }) => void;
}

export function LinkedInImportModal({ open, onClose, onImport }: LinkedInImportModalProps) {
  const [linkedInUrl, setLinkedInUrl] = useState('');
  const [extractedName, setExtractedName] = useState({ firstName: '', lastName: '' });
  const [summary, setSummary] = useState('');
  const [experience, setExperience] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAutoScraping, setIsAutoScraping] = useState(false);
  const [scrapingMethod, setScrapingMethod] = useState<'automated' | 'manual' | null>(null);

  // 🤖 TENTAR SCRAPING AUTOMÁTICO
  const attemptAutomatedScraping = async (url: string) => {
    console.log('[LINKEDIN-IMPORT] 🔍 Extracting data from URL:', url);
    
    setIsAutoScraping(true);
    
    try {
      const headers = await getAuthHeaders();
      
      const response = await fetch(`${API_BASE_URL}/scrape-linkedin`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ linkedInUrl: url }),
      });
      
      const data = await response.json();
      
      console.log('[LINKEDIN-IMPORT] 📦 Response:', data);
      
      if (data.success && data.extractedData) {
        // Preencher campos automaticamente
        if (data.extractedData.firstName) {
          setExtractedName({
            firstName: data.extractedData.firstName,
            lastName: data.extractedData.lastName || ''
          });
        }
        
        if (data.extractedData.summary) {
          setSummary(data.extractedData.summary);
        }
        
        if (data.extractedData.experience) {
          setExperience(data.extractedData.experience);
        }
        
        // Modo manual sempre (Edge Functions não suportam scraping real)
        setScrapingMethod('manual');
      } else {
        setScrapingMethod('manual');
      }
      
    } catch (error: any) {
      console.error('[LINKEDIN-IMPORT] ❌ Error:', error);
      setScrapingMethod('manual');
    } finally {
      setIsAutoScraping(false);
    }
  };

  // Handler quando URL do LinkedIn muda
  const handleUrlChange = (url: string) => {
    setLinkedInUrl(url);
    
    if (url.includes('linkedin.com/in/')) {
      // Extrair nome localmente primeiro (rápido)
      const extractNameFromUrl = (urlStr: string) => {
        try {
          const urlMatch = urlStr.match(/linkedin\.com\/in\/([^\/\?]+)/i);
          if (urlMatch && urlMatch[1]) {
            let slug = urlMatch[1];
            slug = slug.replace(/-[0-9a-z]+$/i, '');
            let nameFromUrl = slug.replace(/-/g, ' ');
            nameFromUrl = nameFromUrl.split(' ')
              .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
              .join(' ');
            
            const nameParts = nameFromUrl.split(/\s+/);
            if (nameParts.length >= 2) {
              return {
                firstName: nameParts[0],
                lastName: nameParts.slice(1).join(' ')
              };
            } else if (nameParts.length === 1) {
              return {
                firstName: nameParts[0],
                lastName: ''
              };
            }
          }
          return { firstName: '', lastName: '' };
        } catch (error) {
          return { firstName: '', lastName: '' };
        }
      };
      
      const name = extractNameFromUrl(url);
      setExtractedName(name);
      
      if (name.firstName) {
        toast.success('Nome extraído da URL!', {
          description: `${name.firstName} ${name.lastName}`.trim()
        });
      }
      
      // 🤖 Tentar scraping automático
      attemptAutomatedScraping(url);
    } else {
      setExtractedName({ firstName: '', lastName: '' });
    }
  };

  // Processar e importar dados
  const handleImportData = () => {
    if (!linkedInUrl && !summary && !experience) {
      toast.error('Preencha pelo menos um campo para importar');
      return;
    }

    setIsProcessing(true);

    // Simular processamento com parsing inteligente
    setTimeout(() => {
      const importData: any = {};

      // Nome extraído da URL
      if (extractedName.firstName) {
        importData.firstName = extractedName.firstName;
      }
      if (extractedName.lastName) {
        importData.lastName = extractedName.lastName;
      }

      // URL do LinkedIn
      if (linkedInUrl) {
        importData.linkedInUrl = linkedInUrl;
      }

      // 📧 EXTRAÇÃO INTELIGENTE: Email
      const allText = `${summary} ${experience}`;
      const emailMatch = allText.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
      if (emailMatch) {
        importData.email = emailMatch[0];
        console.log('📧 Email extraído automaticamente:', emailMatch[0]);
      }

      // 📱 EXTRAÇÃO INTELIGENTE: Telefone
      const phonePatterns = [
        /\(\d{2}\)\s*\d{4,5}-?\d{4}/g, // (11) 99999-9999 ou (11) 9999-9999
        /\+55\s*\d{2}\s*\d{4,5}-?\d{4}/g, // +55 11 99999-9999
        /\d{2}\s*\d{4,5}-?\d{4}/g, // 11 99999-9999
      ];
      
      for (const pattern of phonePatterns) {
        const phoneMatch = allText.match(pattern);
        if (phoneMatch) {
          importData.phone = phoneMatch[0].replace(/\s+/g, ' ').trim();
          console.log('📱 Telefone extraído automaticamente:', importData.phone);
          break;
        }
      }

      // Resumo/Sobre
      if (summary.trim()) {
        importData.summary = summary.trim();
      }

      // Experiências - Parsing Inteligente
      if (experience.trim()) {
        importData.experience = experience.trim();
        
        // Tentar extrair cargo e empresa atual (primeira experiência listada)
        const expLines = experience.split('\n').filter(l => l.trim());
        
        if (expLines.length >= 2) {
          const possibleRole = expLines[0].trim();
          const possibleCompany = expLines[1].split('•')[0].trim();
          
          const isValidRole = possibleRole.length > 3 && possibleRole.length < 100 && 
                             !possibleRole.match(/^\d/) &&
                             !possibleRole.toLowerCase().includes('experiência');
          
          const isValidCompany = possibleCompany.length > 2 && possibleCompany.length < 100 &&
                                !possibleCompany.match(/^\d/);
          
          if (isValidRole) {
            importData.currentRole = possibleRole;
            console.log('💼 Cargo atual extraído:', possibleRole);
          }
          
          if (isValidCompany) {
            importData.currentCompany = possibleCompany;
            console.log('🏢 Empresa atual extraída:', possibleCompany);
          }
        }
      }

      onImport(importData);
      
      // Toast personalizado com o que foi extraído
      const extractedItems = [];
      if (importData.firstName) extractedItems.push('Nome');
      if (importData.email) extractedItems.push('Email');
      if (importData.phone) extractedItems.push('Telefone');
      if (importData.currentRole) extractedItems.push('Cargo');
      if (importData.currentCompany) extractedItems.push('Empresa');
      if (importData.summary) extractedItems.push('Resumo');
      if (importData.experience) extractedItems.push('Experiências');
      
      toast.success('🎉 Dados importados com sucesso!', {
        description: `Extraído automaticamente: ${extractedItems.join(', ')}`
      });

      // Limpar e fechar
      setLinkedInUrl('');
      setExtractedName({ firstName: '', lastName: '' });
      setSummary('');
      setExperience('');
      setIsProcessing(false);
      setScrapingMethod(null);
      onClose();
    }, 800);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-full bg-blue-100 flex items-center justify-center">
              <Linkedin className="size-5 text-blue-600" />
            </div>
            <div>
              <DialogTitle className="text-xl">Importação Assistida do LinkedIn</DialogTitle>
              <DialogDescription>
                Cole as informações do seu perfil do LinkedIn para preencher automaticamente o formulário
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* URL do LinkedIn */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="linkedin-url" className="text-sm font-semibold">
                URL do LinkedIn
              </Label>
              {isAutoScraping && (
                <div className="flex items-center gap-2 text-xs text-blue-600 animate-pulse">
                  <Sparkles className="size-3 animate-spin" />
                  Extraindo dados automaticamente...
                </div>
              )}
              {!isAutoScraping && scrapingMethod === 'automated' && (
                <div className="flex items-center gap-1 text-xs text-green-600">
                  <CheckCircle2 className="size-3" />
                  ✨ Scraping automático bem-sucedido!
                </div>
              )}
              {!isAutoScraping && scrapingMethod === 'manual' && (
                <div className="flex items-center gap-1 text-xs text-amber-600">
                  <Info className="size-3" />
                  Complete os campos manualmente
                </div>
              )}
              {!isAutoScraping && !scrapingMethod && extractedName.firstName && (
                <div className="flex items-center gap-1 text-xs text-green-600">
                  <CheckCircle2 className="size-3" />
                  Nome extraído: {extractedName.firstName} {extractedName.lastName}
                </div>
              )}
            </div>
            <Input
              id="linkedin-url"
              placeholder="https://linkedin.com/in/seu-nome"
              value={linkedInUrl}
              onChange={(e) => handleUrlChange(e.target.value)}
              className="font-mono text-sm"
              disabled={isAutoScraping}
            />
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <Info className="size-3" />
              Cole a URL do LinkedIn (o sistema extrai automaticamente o nome da URL)
            </p>
          </div>

          {/* Resumo/Sobre */}
          <div className="space-y-2">
            <Label htmlFor="summary" className="text-sm font-semibold">
              Sobre / Resumo Profissional
            </Label>
            <p className="text-xs text-gray-600 mb-2">
              📋 Abra seu perfil no LinkedIn → Role até "Sobre" → Copie todo o texto → Cole abaixo
            </p>
            <Textarea
              id="summary"
              placeholder="Cole aqui a seção 'Sobre' do seu perfil do LinkedIn..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={6}
              className="resize-none font-sans text-sm"
            />
            <p className="text-xs text-gray-500">
              {summary.length} caracteres
            </p>
          </div>

          {/* Experiência Profissional */}
          <div className="space-y-2">
            <Label htmlFor="experience" className="text-sm font-semibold">
              Experiência Profissional
            </Label>
            <p className="text-xs text-gray-600 mb-2">
              📋 Abra seu perfil → Role até "Experiência" → Copie empresa, cargo, período e descrição → Cole abaixo
            </p>
            <Textarea
              id="experience"
              placeholder="Cole aqui suas experiências do LinkedIn (empresa, cargo, período, descrição)..."
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              rows={8}
              className="resize-none font-sans text-sm"
            />
            <p className="text-xs text-gray-500">
              {experience.length} caracteres • Cole as informações de cada cargo separadamente
            </p>
          </div>

          {/* Dica */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex gap-3">
              <Info className="size-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-blue-900">
                  💡 Dica para importação rápida
                </p>
                <ul className="text-xs text-blue-800 space-y-1">
                  <li>• Abra seu perfil do LinkedIn em outra aba</li>
                  <li>• Copie e cole diretamente as seções relevantes</li>
                  <li>• Não se preocupe com formatação - o sistema ajusta automaticamente</li>
                  <li>• Você pode editar os dados após a importação</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isProcessing}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleImportData}
            disabled={isProcessing || (!linkedInUrl && !summary && !experience)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isProcessing ? (
              <>
                <Loader2 className="size-4 mr-2 animate-spin" />
                Importando...
              </>
            ) : (
              <>
                <Linkedin className="size-4 mr-2" />
                Importar Dados
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}