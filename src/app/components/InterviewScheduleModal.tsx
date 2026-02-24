import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Textarea } from '@/app/components/ui/textarea';
import { Calendar, Clock, MapPin, Video, Download, Send, Mail, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { API_BASE_URL, getAuthHeaders } from '@/lib/supabase';
import type { Candidate, Interview } from '@/app/types';

interface InterviewScheduleModalProps {
  candidate: Candidate | null;
  jobId?: string;
  applicationId?: string;
  jobTitle?: string;
  interviewType?: 'cultural' | 'technical' | 'manager';
  open: boolean;
  onClose: () => void;
  onInterviewScheduled?: () => void;
}

const interviewTypeLabels = {
  cultural: 'Fit Cultural',
  technical: 'Fit Técnico',
  manager: 'Gestor Cliente',
};

export function InterviewScheduleModal({ 
  candidate, 
  jobId, 
  applicationId, 
  jobTitle, 
  interviewType = 'cultural',
  open, 
  onClose,
  onInterviewScheduled
}: InterviewScheduleModalProps) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('60');
  const [location, setLocation] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [existingInterviews, setExistingInterviews] = useState<Interview[]>([]);
  const [loadingInterviews, setLoadingInterviews] = useState(false);

  // Carregar entrevistas existentes quando o modal abrir
  useEffect(() => {
    if (open && candidate?.id) {
      loadExistingInterviews();
    }
  }, [open, candidate?.id]);

  const loadExistingInterviews = async () => {
    if (!candidate?.id) return;
    
    try {
      setLoadingInterviews(true);
      console.log('[SCHEDULE-MODAL] 🔍 Buscando entrevistas para candidato:', candidate.id);
      
      const headers = await getAuthHeaders();
      const response = await fetch(
        `${API_BASE_URL}/interviews/candidate/${candidate.id}`,
        { headers }
      );
      
      if (response.ok) {
        const data = await response.json();
        console.log('[SCHEDULE-MODAL] 📦 Entrevistas encontradas:', data.interviews?.length || 0);
        setExistingInterviews(data.interviews || []);
      } else {
        console.error('[SCHEDULE-MODAL] ❌ Erro ao buscar entrevistas');
      }
    } catch (error) {
      console.error('[SCHEDULE-MODAL] ❌ Erro:', error);
    } finally {
      setLoadingInterviews(false);
    }
  };

  // Função para limpar o formulário
  const resetForm = () => {
    setDate('');
    setTime('');
    setDuration('60');
    setLocation('');
    setMeetingLink('');
    setNotes('');
  };

  const handleSchedule = async () => {
    if (!candidate || !date || !time) {
      toast.error('Preencha data e hora da entrevista');
      return;
    }

    console.log('[SCHEDULE] 🚀 Iniciando agendamento de entrevista');
    console.log('[SCHEDULE] Candidato:', candidate.name, candidate.id);
    console.log('[SCHEDULE] JobId:', jobId);
    console.log('[SCHEDULE] ApplicationId:', applicationId);
    console.log('[SCHEDULE] Data:', date, 'Hora:', time);

    setIsLoading(true);

    try {
      const headers = await getAuthHeaders();

      // 1. Salvar entrevista no banco de dados
      console.log('[SCHEDULE] 📤 Preparando para salvar no banco...');
      console.log('[SCHEDULE] 📤 candidateId:', candidate.id);
      console.log('[SCHEDULE] 📤 applicationId:', applicationId);
      console.log('[SCHEDULE] 📤 jobId:', jobId);
      
      const saveResponse = await fetch(`${API_BASE_URL}/interviews`, {
        method: 'POST',
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          candidateId: candidate.id,
          applicationId: applicationId || candidate.id,
          jobId: jobId || 'unknown',
          jobTitle: jobTitle || 'Vaga',
          type: interviewType,
          date,
          time,
          duration: parseInt(duration),
          location: location || null,
          meetingLink: meetingLink || null,
          notes: notes || null,
          createdBy: 'recruiter', // TODO: pegar do usuário autenticado
        }),
      });

      console.log('[SCHEDULE] 📥 Response status:', saveResponse.status);
      
      if (!saveResponse.ok) {
        const error = await saveResponse.json();
        console.error('[SCHEDULE] ❌ Erro do servidor:', error);
        throw new Error(error.error || 'Erro ao salvar entrevista');
      }

      const { interview } = await saveResponse.json();
      console.log('[SCHEDULE] ✅ Entrevista salva no banco:', interview.id);
      console.log('[SCHEDULE] ✅ Entrevista completa:', interview);

      // 2. Criar evento .ics
      const icsContent = generateICSFile({
        candidateName: candidate.name,
        candidateEmail: candidate.email,
        jobTitle: jobTitle || 'Vaga',
        interviewType: interviewTypeLabels[interviewType],
        date,
        time,
        duration: parseInt(duration),
        location,
        meetingLink,
        notes,
      });

      // 3. Download do arquivo .ics
      downloadICSFile(icsContent, `entrevista-${candidate.name.replace(/\s+/g, '-')}.ics`);

      // 4. Enviar email com detalhes
      await fetch(`${API_BASE_URL}/send-interview-invite`, {
        method: 'POST',
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          candidateId: candidate.id,
          candidateName: candidate.name,
          candidateEmail: candidate.email,
          jobTitle: jobTitle || 'Vaga',
          interviewType: interviewTypeLabels[interviewType],
          date,
          time,
          duration: parseInt(duration),
          location,
          meetingLink,
          notes,
        }),
      });

      toast.success('✅ Entrevista agendada com sucesso!', {
        description: 'Dados salvos, arquivo .ics baixado e email enviado.',
      });

      // ⚠️ Avisar sobre modo de desenvolvimento
      setTimeout(() => {
        toast.info('📧 Modo de Desenvolvimento Ativo', {
          description: '⚠️ Os emails estão sendo enviados para walker_viana@hotmail.com. Para enviar para candidatos reais, verifique um domínio em resend.com/domains',
          duration: 8000,
        });
      }, 2000);

      // Limpar formulário e fechar modal
      resetForm();
      onInterviewScheduled?.();
      onClose();
    } catch (error: any) {
      console.error('[SCHEDULE] Erro ao agendar:', error);
      toast.error('❌ Erro ao agendar entrevista', {
        description: error.message || 'Tente novamente',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      resetForm();
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Calendar className="w-5 h-5 text-blue-600" />
            Agendar Entrevista - {interviewTypeLabels[interviewType]}
          </DialogTitle>
          <DialogDescription>
            Agende uma entrevista com {candidate?.name} para a vaga {jobTitle}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* ⚠️ Aviso de Modo de Desenvolvimento */}
          <div className="bg-amber-50 border-2 border-amber-400 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="text-2xl">⚠️</div>
              <div className="flex-1">
                <p className="text-sm font-bold text-amber-900 mb-1">Modo de Desenvolvimento Ativo</p>
                <p className="text-xs text-amber-800">
                  Os emails estão sendo enviados para <strong>walker_viana@hotmail.com</strong> (email verificado).
                  <br />
                  Para enviar para candidatos reais, verifique um domínio em{' '}
                  <a
                    href="https://resend.com/domains"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold hover:text-amber-900"
                  >
                    resend.com/domains
                  </a>
                </p>
              </div>
            </div>
          </div>

          {/* Informações do candidato */}
          <div className="text-sm text-gray-600 space-y-1 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p><strong>Candidato:</strong> {candidate?.name}</p>
            <p><strong>Email:</strong> {candidate?.email}</p>
            <p><strong>Vaga:</strong> {jobTitle}</p>
            <p><strong>Tipo:</strong> {interviewTypeLabels[interviewType]}</p>
          </div>

          {/* Entrevistas já agendadas */}
          {loadingInterviews ? (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400"></div>
                Carregando entrevistas...
              </div>
            </div>
          ) : existingInterviews.length > 0 ? (
            <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-blue-900 mb-2">
                    📅 Entrevistas já agendadas ({existingInterviews.length})
                  </p>
                  <div className="space-y-2">
                    {existingInterviews.map((interview) => {
                      const interviewDate = new Date(`${interview.date}T${interview.time}`);
                      const isPast = interviewDate < new Date();
                      const statusColors = {
                        scheduled: 'bg-green-100 text-green-800 border-green-300',
                        completed: 'bg-gray-100 text-gray-700 border-gray-300',
                        cancelled: 'bg-red-100 text-red-700 border-red-300',
                      };
                      
                      return (
                        <div 
                          key={interview.id} 
                          className={`text-xs p-3 rounded border ${statusColors[interview.status] || statusColors.scheduled}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <p className="font-semibold">
                                {interviewTypeLabels[interview.type as keyof typeof interviewTypeLabels] || interview.type}
                              </p>
                              <p className="mt-1">
                                📅 {new Date(interview.date).toLocaleDateString('pt-BR')} às {interview.time}
                              </p>
                              <p>⏱️ Duração: {interview.duration} min</p>
                              {interview.meetingLink && (
                                <p className="truncate">
                                  🔗 <a href={interview.meetingLink} target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-900">
                                    Link da reunião
                                  </a>
                                </p>
                              )}
                              {interview.location && <p>📍 {interview.location}</p>}
                            </div>
                            <div className="flex flex-col items-end gap-1">
                              <span className={`text-xs px-2 py-0.5 rounded ${
                                interview.status === 'scheduled' ? 'bg-green-200' :
                                interview.status === 'completed' ? 'bg-gray-200' :
                                'bg-red-200'
                              }`}>
                                {interview.status === 'scheduled' ? '✓ Agendada' :
                                 interview.status === 'completed' ? '✓ Realizada' :
                                 '✗ Cancelada'}
                              </span>
                              {isPast && interview.status === 'scheduled' && (
                                <span className="text-xs text-orange-600 font-medium">
                                  ⚠️ Passada
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-blue-700 mt-3 font-medium">
                    ⚠️ Atenção: Verifique as entrevistas acima antes de agendar uma nova para evitar duplicatas.
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {/* Data e Hora */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2 flex items-center gap-2">
                <div className="bg-blue-100 p-1.5 rounded-md">
                  <Calendar className="w-5 h-5 text-blue-700" />
                </div>
                Data da Entrevista *
              </label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                required
                className="text-base font-medium"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2 flex items-center gap-2">
                <div className="bg-blue-100 p-1.5 rounded-md">
                  <Clock className="w-5 h-5 text-blue-700" />
                </div>
                Horário *
              </label>
              <Input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                className="text-base font-medium"
              />
            </div>
          </div>

          {/* Duração */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Duração (minutos)
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="30">30 minutos</option>
              <option value="45">45 minutos</option>
              <option value="60">1 hora</option>
              <option value="90">1 hora e 30 minutos</option>
              <option value="120">2 horas</option>
            </select>
          </div>

          {/* Local ou Link */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2 flex items-center gap-2">
                <div className="bg-orange-100 p-1.5 rounded-md">
                  <MapPin className="w-5 h-5 text-orange-700" />
                </div>
                Local (Presencial)
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10">
                  <MapPin className="w-5 h-5 text-orange-600" />
                </div>
                <Input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ex: Sala de reunião 3"
                  className="pl-11"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2 flex items-center gap-2">
                <div className="bg-purple-100 p-1.5 rounded-md">
                  <Video className="w-5 h-5 text-purple-700" />
                </div>
                Link da Reunião (Online)
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10">
                  <Video className="w-5 h-5 text-purple-600" />
                </div>
                <Input
                  type="url"
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  className="pl-11"
                />
              </div>
            </div>
          </div>

          {/* Observações */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Observações / Agenda
            </label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: Trazer portfólio, preparar apresentação técnica..."
              className="min-h-[100px]"
            />
          </div>

          {/* Dica */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-xs font-medium text-green-900 mb-1">💡 Como funciona:</p>
            <ul className="text-xs text-green-800 space-y-1 list-disc list-inside">
              <li>Um arquivo .ics será baixado automaticamente</li>
              <li>Abra o arquivo para adicionar ao Google Calendar, Outlook, ou Apple Calendar</li>
              <li>Um email com os detalhes será enviado ao candidato</li>
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isLoading}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSchedule}
            disabled={isLoading || !date || !time}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Agendando...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Agendar Entrevista
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Função para gerar arquivo .ics (iCalendar)
function generateICSFile(params: {
  candidateName: string;
  candidateEmail: string;
  jobTitle: string;
  interviewType: string;
  date: string;
  time: string;
  duration: number;
  location?: string;
  meetingLink?: string;
  notes?: string;
}): string {
  const { candidateName, candidateEmail, jobTitle, interviewType, date, time, duration, location, meetingLink, notes } = params;

  // Converter data e hora para formato UTC
  const startDateTime = new Date(`${date}T${time}`);
  const endDateTime = new Date(startDateTime.getTime() + duration * 60000);

  const formatDate = (d: Date) => {
    return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const startFormatted = formatDate(startDateTime);
  const endFormatted = formatDate(endDateTime);

  // Montar descrição
  let description = `Entrevista: ${interviewType}\\nCandidato: ${candidateName}\\nVaga: ${jobTitle}`;
  if (meetingLink) description += `\\n\\nLink da reunião: ${meetingLink}`;
  if (notes) description += `\\n\\nObservações:\\n${notes}`;

  // Montar local
  const locationStr = location || (meetingLink ? 'Reunião Online' : 'A definir');

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Qaracter Talent Flow//Interview Scheduler//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@qaracter.com.br`,
    `DTSTAMP:${formatDate(new Date())}`,
    `DTSTART:${startFormatted}`,
    `DTEND:${endFormatted}`,
    `SUMMARY:${interviewType} - ${candidateName}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${locationStr}`,
    `ATTENDEE;CN=${candidateName};RSVP=TRUE:mailto:${candidateEmail}`,
    'STATUS:CONFIRMED',
    'SEQUENCE:0',
    'BEGIN:VALARM',
    'TRIGGER:-PT30M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Lembrete: Entrevista em 30 minutos',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  return icsContent;
}

// Função para fazer download do arquivo .ics
function downloadICSFile(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}