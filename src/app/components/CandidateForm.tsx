import { Upload, FileText, Loader2, X, Briefcase, User, Trash2, Linkedin } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Candidate, CandidateStage, Job } from '@/app/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Textarea } from '@/app/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/app/components/ui/alert-dialog';
import { toast } from 'sonner';
import { API_BASE_URL, getAuthHeaders } from '@/lib/supabase';
import { LinkedInImportModal } from './LinkedInImportModal';

interface CandidateFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (candidate: Partial<Candidate>) => Promise<void>;
  onDelete?: (candidateId: string) => Promise<void>;
  candidate?: Candidate;
  jobs?: Job[]; // Lista de vagas disponíveis
  selectedJobId?: string; // Vaga pré-selecionada (quando criar candidato de dentro de uma vaga)
}

export function CandidateForm({ open, onClose, onSubmit, onDelete, candidate, jobs = [], selectedJobId }: CandidateFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(''); // Mensagem de erro para exibir no modal
  const [clientName, setClientName] = useState(''); // Cliente selecionado
  const [jobId, setJobId] = useState(selectedJobId || candidate?.jobId || '');
  const [firstName, setFirstName] = useState(candidate?.firstName || '');
  const [lastName, setLastName] = useState(candidate?.lastName || '');
  const [email, setEmail] = useState(candidate?.email || '');
  const [phone, setPhone] = useState(candidate?.phone || '');
  const [linkedIn, setLinkedIn] = useState(candidate?.linkedIn || '');
  const [expectedSalary, setExpectedSalary] = useState(candidate?.expectedSalary || 0);
  const [agreedSalary, setAgreedSalary] = useState(candidate?.agreedSalary || 0);
  const [expectedSalaryDisplay, setExpectedSalaryDisplay] = useState(formatCurrency(candidate?.expectedSalary || 0));
  const [agreedSalaryDisplay, setAgreedSalaryDisplay] = useState(formatCurrency(candidate?.agreedSalary || 0));
  const [stage, setStage] = useState<CandidateStage>(candidate?.stage || 'screening');
  const [notes, setNotes] = useState(candidate?.notes || '');
  const [resume, setResume] = useState<File | null>(null);
  const [resumeUrl, setResumeUrl] = useState(candidate?.resumeUrl || '');
  const [resumeName, setResumeName] = useState(candidate?.resumeName || '');
  const [isExtractingData, setIsExtractingData] = useState(false);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarUrl, setAvatarUrl] = useState(candidate?.avatarUrl || '');
  const [avatarPreview, setAvatarPreview] = useState(candidate?.avatarUrl || '');
  const [missingRequiredFields, setMissingRequiredFields] = useState<string[]>([]); // 🚨 Campos faltantes
  const [source, setSource] = useState<'hunting' | 'linkedin' | 'indicacao'>(candidate?.source || 'hunting'); // 🎯 Fonte do candidato
  const [showLinkedInImport, setShowLinkedInImport] = useState(false); // 📱 Mostrar modal de importação do LinkedIn
  const [summary, setSummary] = useState(candidate?.summary || ''); // 📝 Resumo profissional
  const [experience, setExperience] = useState(candidate?.experience || ''); // 💼 Experiências profissionais

  // Extrair lista única de clientes
  const uniqueClients = Array.from(new Set(jobs.map(job => job.client))).filter(client => client && client.trim()).sort();
  
  // Filtrar vagas baseado no cliente selecionado
  const filteredJobs = clientName 
    ? jobs.filter(job => job.client === clientName)
    : jobs;

  // Resetar todos os campos quando o modal abrir/fechar ou quando o candidate mudar
  useEffect(() => {
    if (open) {
      console.log('🔵 [CANDIDATE-FORM] Modal opened, resetting form...');
      console.log('🔵 [CANDIDATE-FORM] candidate prop:', candidate);
      console.log('🔵 [CANDIDATE-FORM] selectedJobId prop:', selectedJobId);
      
      // Limpar mensagem de erro ao abrir modal
      setErrorMessage('');
      
      // Se tiver candidato (modo edição), preencher com os dados
      if (candidate) {
        const jobData = jobs.find(j => j.id === candidate.jobId);
        setClientName(jobData?.client || '');
        setJobId(candidate.jobId || selectedJobId || '');
        setFirstName(candidate.firstName || '');
        setLastName(candidate.lastName || '');
        setEmail(candidate.email || '');
        setPhone(candidate.phone || '');
        setLinkedIn(candidate.linkedIn || '');
        setExpectedSalary(candidate.expectedSalary || 0);
        setAgreedSalary(candidate.agreedSalary || 0);
        setExpectedSalaryDisplay(formatCurrency(candidate.expectedSalary || 0));
        setAgreedSalaryDisplay(formatCurrency(candidate.agreedSalary || 0));
        setStage(candidate.stage || 'screening');
        setNotes(candidate.notes || '');
        setResumeUrl(candidate.resumeUrl || '');
        setResumeName(candidate.resumeName || '');
        setAvatarUrl(candidate.avatarUrl || '');
        setAvatarPreview(candidate.avatarUrl || '');
        setSource(candidate.source || 'hunting');
        setSummary(candidate.summary || '');
        setExperience(candidate.experience || '');
        console.log('🟢 [CANDIDATE-FORM] Form filled with candidate data (edit mode)');
      } else {
        // Modo novo candidato - limpar tudo
        const jobData = jobs.find(j => j.id === selectedJobId);
        setClientName(jobData?.client || '');
        setJobId(selectedJobId || '');
        setFirstName('');
        setLastName('');
        setEmail('');
        setPhone('');
        setLinkedIn('');
        setExpectedSalary(0);
        setAgreedSalary(0);
        setExpectedSalaryDisplay('');
        setAgreedSalaryDisplay('');
        setStage('screening');
        setNotes('');
        setResume(null);
        setResumeUrl('');
        setResumeName('');
        setIsExtractingData(false);
        setAvatar(null);
        setAvatarUrl('');
        setAvatarPreview('');
        setSource('hunting');
        setSummary('');
        setExperience('');
        console.log('🟢 [CANDIDATE-FORM] Form cleared (new candidate mode)');
      }
    }
  }, [open, candidate, selectedJobId, jobs]);

  // Buscar dados da vaga selecionada
  const selectedJobData = jobs.find(job => job.id === jobId);
  const jobClientName = selectedJobData?.client || '';

  // Formata valor para moeda brasileira
  function formatCurrency(value: number): string {
    if (!value) return '';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
    }).format(value);
  }

  // Remove formatação e retorna apenas números
  function parseCurrency(value: string): number {
    const numbers = value.replace(/[^\d]/g, '');
    return numbers ? parseInt(numbers, 10) / 100 : 0;
  }

  // Handler para pretensão salarial
  function handleExpectedSalaryChange(e: React.ChangeEvent<HTMLInputElement>) {
    const rawValue = e.target.value;
    const numericValue = parseCurrency(rawValue);
    setExpectedSalary(numericValue);
    setExpectedSalaryDisplay(formatCurrency(numericValue));
  }

  // Handler para valor acordado
  function handleAgreedSalaryChange(e: React.ChangeEvent<HTMLInputElement>) {
    const rawValue = e.target.value;
    const numericValue = parseCurrency(rawValue);
    setAgreedSalary(numericValue);
    setAgreedSalaryDisplay(formatCurrency(numericValue));
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Upload do avatar se houver um arquivo novo
      let finalAvatarUrl = avatarUrl;
      
      if (avatar) {
        console.log('🔵 [AVATAR-UPLOAD] Uploading avatar to Supabase Storage...');
        
        // Converter imagem para base64
        const reader = new FileReader();
        const base64Promise = new Promise<string>((resolve, reject) => {
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(avatar);
        });
        
        const base64Data = await base64Promise;
        
        const headers = await getAuthHeaders();
        const response = await fetch(`${API_BASE_URL}/upload-avatar`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            image: base64Data,
            fileName: avatar.name,
            fileType: avatar.type
          }),
        });
        
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || 'Erro ao fazer upload da foto');
        }
        
        finalAvatarUrl = data.avatarUrl;
        console.log('🟢 [AVATAR-UPLOAD] Avatar uploaded successfully:', finalAvatarUrl);
        toast.success('Foto enviada com sucesso!');
      }
      
      await onSubmit({
        name: `${firstName.trim()} ${lastName.trim()}`.trim(), // ✅ Combinar firstName + lastName em "name"
        firstName,
        lastName,
        email,
        phone,
        linkedIn,
        expectedSalary,
        agreedSalary: agreedSalary || undefined,
        stage,
        notes,
        resumeUrl,
        resumeName,
        jobId,
        avatarUrl: finalAvatarUrl,
        source,
        summary,
        experience,
      });
      // Fechar modal apenas se onSubmit não lançar erro
      onClose();
    } catch (error) {
      // Se for erro de duplicação, apenas logar info (não é erro técnico)
      if (error.message?.includes('já cadastrado')) {
        console.info('[CANDIDATE-FORM] ℹ️ Form kept open - duplicate candidate detected');
      } else {
        console.error('[CANDIDATE-FORM] ❌ Technical error during submission:', error.message);
      }
      setErrorMessage(error.message || 'Erro ao salvar candidato');
    } finally {
      setIsLoading(false);
    }
  };

  // Handler para upload e extração de dados do CV
  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    console.log('🔵 [CV-UPLOAD] ========== UPLOAD INICIADO ==========');
    console.log('🔵 [CV-UPLOAD] File:', file.name, file.type, file.size);

    // Validar tipo de arquivo
    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
      toast.error('Formato inválido. Use PDF ou DOC/DOCX.');
      return;
    }

    // Validar tamanho (máx 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Arquivo muito grande. Tamanho máximo: 10MB');
      return;
    }

    setResume(file);
    setResumeName(file.name);
    setIsExtractingData(true);
    
    // Mostrar toast de loading
    const loadingToast = toast.loading('📄 Processando currículo, aguarde...', {
      description: 'Extraindo dados automaticamente do documento'
    });

    try {
      console.log('🔵 [CV-UPLOAD] Starting upload and extraction for:', file.name);
      
      // Criar FormData para enviar o arquivo
      const formData = new FormData();
      formData.append('resume', file);

      const headers = await getAuthHeaders();
      console.log('🔵 [CV-UPLOAD] Auth headers:', headers);
      
      // Remove Content-Type para deixar o browser definir automaticamente (com boundary do multipart)
      const headersWithoutContentType = { ...headers };
      delete headersWithoutContentType['Content-Type'];

      console.log('🔵 [CV-UPLOAD] Sending request to:', `${API_BASE_URL}/upload-resume`);
      
      const response = await fetch(`${API_BASE_URL}/upload-resume`, {
        method: 'POST',
        headers: headersWithoutContentType,
        body: formData,
      });

      console.log('🔵 [CV-UPLOAD] Response received!');
      console.log('🔵 [CV-UPLOAD] Response status:', response.status);
      console.log('🔵 [CV-UPLOAD] Response OK:', response.ok);
      console.log('🔵 [CV-UPLOAD] Response headers:', Object.fromEntries(response.headers.entries()));

      const data = await response.json();
      console.log('🔵 [CV-UPLOAD] ========== RESPONSE DATA ==========');
      console.log('🔵 [CV-UPLOAD] Full response:', JSON.stringify(data, null, 2));
      console.log('🔵 [CV-UPLOAD] Has extractedData?', !!data.extractedData);
      console.log('🔵 [CV-UPLOAD] extractedData:', data.extractedData);

      if (!response.ok) {
        console.error('🔴 [CV-UPLOAD] Response not OK:', data.error);
        throw new Error(data.error || 'Erro ao processar currículo');
      }

      // 🔍 DEBUG: Mostrar texto extraído do PDF
      if (data._debug) {
        console.log('🔍 [CV-UPLOAD] ========== DEBUG INFO ==========');
        console.log('🔍 [CV-UPLOAD] Text length:', data._debug.textLength);
        console.log('🔍 [CV-UPLOAD] Lines count:', data._debug.linesCount);
        console.log('🔍 [CV-UPLOAD] Text preview (first 1500 chars):');
        console.log(data._debug.textPreview);
        console.log('🔍 [CV-UPLOAD] ========== END DEBUG ==========');
      }

      // Preencher campos automaticamente com dados extraídos
      if (data.extractedData) {
        console.log('🔵 [CV-UPLOAD] ========== PROCESSING EXTRACTED DATA ==========');
        console.log('🔵 [CV-UPLOAD] FULL extractedData object:', JSON.stringify(data.extractedData, null, 2));
        console.log('🔵 [CV-UPLOAD] Keys found:', Object.keys(data.extractedData));
        console.log('🔵 [CV-UPLOAD] firstName:', data.extractedData.firstName);
        console.log('🔵 [CV-UPLOAD] lastName:', data.extractedData.lastName);
        console.log('🔵 [CV-UPLOAD] name:', data.extractedData.name);
        console.log('🔵 [CV-UPLOAD] email:', data.extractedData.email);
        console.log('🔵 [CV-UPLOAD] phone:', data.extractedData.phone);
        console.log('🔵 [CV-UPLOAD] linkedin:', data.extractedData.linkedin);
        
        let extractedFields = [];
        
        // Processar firstName e lastName vindos do backend
        if (data.extractedData.firstName || data.extractedData.name) {
          const extractedFirstName = data.extractedData.firstName || data.extractedData.name?.split(' ')[0] || '';
          const extractedLastName = data.extractedData.lastName || data.extractedData.name?.split(' ').slice(1).join(' ') || '';
          
          console.log('🟢 [CV-UPLOAD] Setting firstName to:', extractedFirstName);
          console.log('🟢 [CV-UPLOAD] Setting lastName to:', extractedLastName);
          
          if (extractedFirstName) {
            setFirstName(extractedFirstName);
            extractedFields.push('nome');
          }
          
          if (extractedLastName) {
            setLastName(extractedLastName);
            extractedFields.push('sobrenome');
          }
        } else {
          console.log('🔴 [CV-UPLOAD] No name found in extractedData');
        }
        
        if (data.extractedData.email) {
          console.log('🟢 [CV-UPLOAD] Setting email to:', data.extractedData.email);
          setEmail(data.extractedData.email);
          extractedFields.push('email');
        } else {
          console.log('🔴 [CV-UPLOAD] No email found in extractedData');
        }
        
        if (data.extractedData.phone) {
          console.log('🟢 [CV-UPLOAD] Setting phone to:', data.extractedData.phone);
          setPhone(data.extractedData.phone);
          extractedFields.push('telefone');
        } else {
          console.log('🔴 [CV-UPLOAD] No phone found in extractedData');
        }
        
        if (data.extractedData.linkedin) {
          console.log('🟢 [CV-UPLOAD] Setting LinkedIn to:', data.extractedData.linkedin);
          setLinkedIn(data.extractedData.linkedin);
          extractedFields.push('LinkedIn');
        } else {
          console.log('🔴 [CV-UPLOAD] No LinkedIn found in extractedData');
        }
        
        // 📝 Resumo Profissional
        if (data.extractedData.summary) {
          console.log('🟢 [CV-UPLOAD] Setting Summary to:', data.extractedData.summary.substring(0, 100) + '...');
          setSummary(data.extractedData.summary);
          extractedFields.push('Resumo');
        } else {
          console.log('🔴 [CV-UPLOAD] No Summary found in extractedData');
        }
        
        // 💼 Experiências Profissionais
        if (data.extractedData.experience) {
          console.log('🟢 [CV-UPLOAD] Setting Experience to:', data.extractedData.experience.substring(0, 150) + '...');
          setExperience(data.extractedData.experience);
          extractedFields.push('Experiências');
        } else {
          console.log('🔴 [CV-UPLOAD] No Experience found in extractedData');
        }
        
        // ✅ Verificar warnings do backend
        if (data.warnings && data.warnings.length > 0) {
          console.log('⚠️ [CV-UPLOAD] Warnings received:', data.warnings);
          
          // Salvar campos faltantes para destaque visual
          if (data.missingFields && data.missingFields.length > 0) {
            setMissingRequiredFields(data.missingFields);
            console.log('🚨 [CV-UPLOAD] Missing required fields:', data.missingFields);
          }
          
          // Construir mensagem de aviso
          const warningMessage = data.warnings.join(' • ');
          
          toast.warning(`Dados extraídos: ${extractedFields.join(', ')}`, {
            id: loadingToast,
            description: `⚠️ ${warningMessage} • Complete os campos manualmente`,
            duration: 7000,
          });
        } else {
          toast.success(`Dados extraídos: ${extractedFields.join(', ')}!`, {
            id: loadingToast,
            description: 'Verifique os campos e complete as informações'
          });
        }
      } else {
        console.log('⚠️ [CV-UPLOAD] No fields extracted');
        
        // 🚨 NENHUM campo extraído - mostrar alerta crítico
        if (data.warnings && data.warnings.length > 0) {
          // Salvar TODOS os campos como faltantes
          if (data.missingFields && data.missingFields.length > 0) {
            setMissingRequiredFields(data.missingFields);
            console.log('🚨 [CV-UPLOAD] ALL required fields missing:', data.missingFields);
          }
          
          const warningMessage = data.warnings.join(' • ');
          toast.error('Não foi possível extrair dados do currículo', {
            id: loadingToast,
            description: `⚠️ ${warningMessage} • Por favor, preencha manualmente`,
            duration: 8000,
          });
        } else {
          toast.info('Currículo enviado com sucesso! Preencha os dados do candidato abaixo.', {
            id: loadingToast,
            duration: 4000
          });
        }
      }

      // Salvar URL do CV
      if (data.resumeUrl) {
        console.log('🟢 [CV-UPLOAD] Setting resumeUrl to:', data.resumeUrl);
        setResumeUrl(data.resumeUrl);
      } else {
        console.log('🔴 [CV-UPLOAD] No resumeUrl in response');
      }
      
      console.log('🔵 [CV-UPLOAD] ========== UPLOAD COMPLETED ==========');
    } catch (error: any) {
      console.error('🔴 [CV-UPLOAD] ========== ERROR ==========');
      console.error('🔴 [CV-UPLOAD] Error:', error);
      console.error('🔴 [CV-UPLOAD] Error message:', error.message);
      console.error('🔴 [CV-UPLOAD] Error stack:', error.stack);
      toast.error(error.message || 'Erro ao processar currículo', {
        id: loadingToast,
        description: 'Tente novamente com outro arquivo'
      });
      // Limpar arquivo em caso de erro
      setResume(null);
      setResumeName('');
    } finally {
      setIsExtractingData(false);
      console.log('🔵 [CV-UPLOAD] isExtractingData set to false');
    }
  };

  // Remover CV anexado
  const handleRemoveResume = () => {
    setResume(null);
    setResumeName('');
    setResumeUrl('');
  };

  // Handler para upload de avatar
  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo de arquivo (apenas imagens)
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Formato inválido. Use JPG, PNG ou WEBP.');
      return;
    }

    // Validar tamanho (máx 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Imagem muito grande. Tamanho máximo: 2MB');
      return;
    }

    setAvatar(file);
    
    // Criar preview da imagem
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    
    toast.success('Foto carregada com sucesso!');
  };

  // Remover avatar
  const handleRemoveAvatar = () => {
    setAvatar(null);
    setAvatarUrl('');
    setAvatarPreview('');
  };

  // Handler para receber dados importados do LinkedIn
  const handleLinkedInImportData = (data: {
    firstName?: string;
    lastName?: string;
    linkedInUrl?: string;
    summary?: string;
    experience?: string;
    email?: string;
    phone?: string;
    currentRole?: string;
    currentCompany?: string;
  }) => {
    console.log('🔵 [LINKEDIN-IMPORT] Receiving data from modal:', data);
    
    // Preencher campos do formulário
    if (data.firstName) {
      setFirstName(data.firstName);
    }
    if (data.lastName) {
      setLastName(data.lastName);
    }
    if (data.linkedInUrl) {
      setLinkedIn(data.linkedInUrl);
    }
    if (data.summary) {
      setSummary(data.summary);
    }
    if (data.experience) {
      setExperience(data.experience);
    }
    if (data.email) {
      setEmail(data.email);
    }
    if (data.phone) {
      setPhone(data.phone);
    }
    if (data.currentRole) {
      // currentRole vai para o campo notes se existir
      setNotes((prevNotes) => {
        const roleInfo = `Cargo Atual: ${data.currentRole}`;
        return prevNotes ? `${prevNotes}\n\n${roleInfo}` : roleInfo;
      });
    }
    if (data.currentCompany) {
      // currentCompany vai para notes também
      setNotes((prevNotes) => {
        const companyInfo = `Empresa Atual: ${data.currentCompany}`;
        return prevNotes ? `${prevNotes}\n\n${companyInfo}` : companyInfo;
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{candidate ? 'Editar Candidato' : 'Novo Candidato'}</DialogTitle>
          <DialogDescription className="text-base">
            {candidate ? 'Atualize as informações do candidato.' : 'Adicione um novo candidato ao processo seletivo.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Área de Cliente e Vaga */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold text-purple-900">Seleção de Cliente e Vaga</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="client">
                  Cliente <span className="text-red-500">*</span>
                </Label>
                <Select 
                  value={clientName} 
                  onValueChange={(v: string) => {
                    setClientName(v);
                    setJobId(''); // Limpar vaga ao mudar cliente
                  }}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    {uniqueClients.map(client => (
                      <SelectItem key={client} value={client}>
                        {client}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="job">
                  Vaga <span className="text-red-500">*</span>
                </Label>
                <Select 
                  value={jobId} 
                  onValueChange={(v: any) => setJobId(v)} 
                  required
                  disabled={!clientName}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={clientName ? "Selecione uma vaga" : "Selecione um cliente primeiro"} />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredJobs.map(job => (
                      <SelectItem key={job.id} value={job.id}>
                        {job.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Upload de Currículo - PRIMEIRA AÇÃO */}
          <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-300 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center justify-center w-8 h-8 bg-purple-600 text-white rounded-full font-bold text-sm">
                1
              </div>
              <div>
                <Label className="text-lg font-bold text-purple-900">Importar Currículo</Label>
                <p className="text-xs text-purple-700 mt-0.5">✨ Faça upload do CV para preencher os dados automaticamente</p>
              </div>
            </div>
            
            {!resumeName ? (
              <div className="bg-white border-2 border-dashed border-purple-400 rounded-xl p-8 text-center hover:border-purple-600 hover:shadow-md transition-all cursor-pointer">
                <input
                  id="resume-upload"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeUpload}
                  className="hidden"
                  disabled={isExtractingData}
                />
                <label htmlFor="resume-upload" className="cursor-pointer">
                  {isExtractingData ? (
                    <div className="flex flex-col items-center gap-3 py-4">
                      <Loader2 className="size-14 text-purple-600 animate-spin" />
                      <div className="text-center">
                        <p className="text-lg font-bold text-purple-900">⏳ Processando currículo...</p>
                        <p className="text-sm text-gray-600 mt-2">Extraindo informações automaticamente</p>
                        <div className="flex items-center justify-center gap-2 mt-3">
                          <span className="text-xs text-purple-600 font-medium">📄 Nome</span>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-purple-600 font-medium">📧 Email</span>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-purple-600 font-medium">📱 Telefone</span>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-purple-600 font-medium">💼 LinkedIn</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-4">
                      <div className="p-5 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full">
                        <Upload className="size-12 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-lg font-bold text-gray-900">Clique ou arraste o currículo aqui</p>
                        <p className="text-sm text-gray-600 mt-1">Formatos aceitos: PDF, DOC ou DOCX (até 10MB)</p>
                      </div>
                      <div className="mt-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full shadow-md">
                        <p className="text-sm font-semibold">✨ Extração Inteligente de Dados</p>
                      </div>
                    </div>
                  )}
                </label>
              </div>
            ) : (
              <div className="bg-white border-2 border-green-400 rounded-xl p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-xl shadow-md">
                      <FileText className="size-7 text-white" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-gray-900">{resumeName}</p>
                      <p className="text-sm text-green-600 font-semibold flex items-center gap-1 mt-1">
                        <span className="text-base">✓</span> Currículo anexado com sucesso
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveResume}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <X className="size-5" />
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Importar do LinkedIn - SEGUNDA OPÇÃO */}
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-300 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full font-bold text-sm">
                <Linkedin className="size-4" />
              </div>
              <div>
                <Label className="text-lg font-bold text-blue-900">Importar do LinkedIn</Label>
                <p className="text-xs text-blue-700 mt-0.5">💼 Cole os dados do seu perfil do LinkedIn</p>
              </div>
            </div>
            
            <Button
              type="button"
              onClick={() => setShowLinkedInImport(true)}
              variant="outline"
              className="w-full border-2 border-blue-400 hover:border-blue-600 hover:bg-blue-50 text-blue-700 font-semibold"
            >
              <Linkedin className="size-4 mr-2" />
              Abrir Assistente de Importação
            </Button>
          </div>

          {/* Modal de Importação do LinkedIn */}
          <LinkedInImportModal
            open={showLinkedInImport}
            onClose={() => setShowLinkedInImport(false)}
            onImport={handleLinkedInImportData}
          />

          {/* Divisor */}
          <div className="border-t border-gray-200 my-4"></div>

          {/* Dados Pessoais */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-gray-900">2. Dados Pessoais</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">
                  Nome <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="João"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="lastName">
                  Sobrenome <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Silva"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">
                  Email <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="joao@email.com"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="phone">
                  Telefone <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(11) 99999-9999"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="linkedIn">LinkedIn</Label>
                <Input
                  id="linkedIn"
                  value={linkedIn}
                  onChange={(e) => setLinkedIn(e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="expectedSalary">
                  Pretensão Salarial (R$) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="expectedSalary"
                  type="text"
                  value={expectedSalaryDisplay}
                  onChange={handleExpectedSalaryChange}
                  placeholder="R$ 0,00"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="agreedSalary">
                  Valor Acordado (R$) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="agreedSalary"
                  type="text"
                  value={agreedSalaryDisplay}
                  onChange={handleAgreedSalaryChange}
                  placeholder="R$ 0,00"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="stage">Etapa</Label>
                <div className="h-10 px-3 py-2 bg-gray-50 border border-gray-200 rounded-md flex items-center">
                  <span className="text-sm text-gray-700 font-medium">
                    {stage === 'screening' && '📋 Talentos inscritos'}
                    {stage === 'approach' && '👋 Abordados'}
                    {stage === 'manager_interview' && '🎯 Fit Cultural'}
                    {stage === 'technical' && '💻 Fit Técnico'}
                    {stage === 'client_interview' && '🤝 Gestor Cliente'}
                    {stage === 'background_check' && '🔍 Background Check'}
                    {stage === 'offer' && '💼 Oferta'}
                    {stage === 'approved' && '✅ Aprovado'}
                  </span>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="source">
                  Fonte <span className="text-red-500">*</span>
                </Label>
                <Select value={source} onValueChange={(v: any) => setSource(v)} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Como encontrou o candidato?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hunting">🎯 Hunting</SelectItem>
                    <SelectItem value="linkedin">💼 LinkedIn</SelectItem>
                    <SelectItem value="indicacao">👥 Indicação</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notas</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Observações sobre o candidato..."
                rows={3}
              />
            </div>

            {/* 📝 Resumo Profissional */}
            <div className="space-y-2">
              <Label htmlFor="summary">
                📝 Resumo Profissional
                <span className="text-xs text-gray-500 ml-2">(extraído automaticamente do CV/LinkedIn)</span>
              </Label>
              <Textarea
                id="summary"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Resumo profissional do candidato, objetivos de carreira, principais qualificações..."
                rows={4}
                className="resize-none"
              />
            </div>

            {/* 💼 Experiências Profissionais */}
            <div className="space-y-2">
              <Label htmlFor="experience">
                💼 Experiências Profissionais
                <span className="text-xs text-gray-500 ml-2">(extraído automaticamente do CV/LinkedIn)</span>
              </Label>
              <Textarea
                id="experience"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="Experiências profissionais relevantes do candidato (empresas, cargos, períodos, responsabilidades)..."
                rows={6}
                className="resize-none"
              />
            </div>

            <div className="space-y-2">
              <Label>Foto de Perfil</Label>
              {!avatarPreview ? (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-400 transition-colors">
                  <input
                    id="avatar-upload"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                  <label htmlFor="avatar-upload" className="cursor-pointer">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center">
                        <User className="size-10 text-gray-400" />
                      </div>
                      <p className="text-sm font-medium text-gray-700">Clique para adicionar foto</p>
                      <p className="text-xs text-gray-500">JPG, PNG ou WEBP até 2MB</p>
                    </div>
                  </label>
                </div>
              ) : (
                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <img 
                        src={avatarPreview} 
                        alt="Avatar preview" 
                        className="w-16 h-16 rounded-full object-cover border-2 border-purple-200"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Foto de Perfil</p>
                        <p className="text-xs text-gray-500">Pronto para salvar</p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleRemoveAvatar}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Mensagem de erro */}
            {errorMessage && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <div className="text-red-600 font-bold text-lg">⚠️</div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-red-900">Erro ao salvar candidato</p>
                  <p className="text-sm text-red-700 mt-1">{errorMessage}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setErrorMessage('')}
                  className="text-red-600 hover:text-red-700 hover:bg-red-100"
                >
                  <X className="size-4" />
                </Button>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              {onDelete && candidate?.id && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button type="button" variant="destructive">
                      Excluir
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Excluir Candidato</AlertDialogTitle>
                      <AlertDialogDescription>
                        Tem certeza que deseja excluir este candidato? Esta ação não pode ser desfeita.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => onDelete(candidate.id)}
                      >
                        Excluir
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Salvando...' : candidate ? 'Salvar' : 'Criar Candidato'}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}