import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';
import { Textarea } from '@/app/components/ui/textarea';
import { Mail, Send, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { API_BASE_URL, getAuthHeaders } from '@/lib/supabase';
import type { Candidate } from '@/app/types';

interface FeedbackModalProps {
  candidate: Candidate | null;
  jobTitle?: string;
  open: boolean;
  onClose: () => void;
  onFeedbackSent?: () => void;
}

export function FeedbackModal({ candidate, jobTitle, open, onClose, onFeedbackSent }: FeedbackModalProps) {
  const [feedback, setFeedback] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [useTemplate, setUseTemplate] = useState(true);

  // Template padrão de feedback
  const defaultTemplate = `Olá ${candidate?.name || '[Nome]'},

Agradecemos seu interesse pela vaga de ${jobTitle || '[Vaga]'} na Qaracter do Brasil.

Após uma análise criteriosa do seu perfil, identificamos que, no momento, sua experiência não está totalmente alinhada com os requisitos específicos que estamos buscando para esta posição.

Gostaríamos de reforçar que sua candidatura foi avaliada com atenção e reconhecemos suas qualificações. Encorajamos você a acompanhar nossas futuras oportunidades que possam estar mais alinhadas ao seu perfil profissional.

Desejamos sucesso em sua jornada profissional!

Atenciosamente,
Equipe Qaracter do Brasil`;

  const handleSendFeedback = async () => {
    if (!candidate) return;
    
    const finalFeedback = useTemplate ? defaultTemplate : feedback;
    
    if (!finalFeedback.trim()) {
      toast.error('Por favor, escreva um feedback antes de enviar');
      return;
    }

    setIsLoading(true);

    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/send-feedback`, {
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
          feedback: finalFeedback,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao enviar feedback');
      }

      toast.success('✅ Feedback enviado com sucesso!', {
        description: `Email enviado para ${candidate.email}`,
      });

      // Limpar formulário
      setFeedback('');
      setUseTemplate(true);
      
      onFeedbackSent?.();
      onClose();
    } catch (error: any) {
      console.error('[FEEDBACK] Erro ao enviar:', error);
      toast.error('❌ Erro ao enviar feedback', {
        description: error.message || 'Tente novamente',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setFeedback('');
      setUseTemplate(true);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Mail className="w-5 h-5 text-purple-600" />
            Enviar Feedback para o Candidato
          </DialogTitle>
          <DialogDescription>
            Envie um feedback profissional por email para {candidate?.name} ({candidate?.email}) sobre a vaga {jobTitle}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Informações do candidato */}
          <div className="text-sm text-gray-600 space-y-1 p-3 bg-gray-50 rounded-lg border border-gray-200">
            <p><strong>Candidato:</strong> {candidate?.name}</p>
            <p><strong>Email:</strong> {candidate?.email}</p>
            <p><strong>Vaga:</strong> {jobTitle}</p>
          </div>

          {/* Toggle para usar template */}
          <div className="flex items-center gap-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
            <input
              type="checkbox"
              id="use-template"
              checked={useTemplate}
              onChange={(e) => setUseTemplate(e.target.checked)}
              className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
            />
            <label htmlFor="use-template" className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
              <Sparkles className="w-4 h-4 text-purple-600" />
              Usar template padrão de feedback
            </label>
          </div>

          {/* Área de texto */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {useTemplate ? 'Preview do Template' : 'Mensagem Personalizada'}
            </label>
            <Textarea
              value={useTemplate ? defaultTemplate : feedback}
              onChange={(e) => {
                if (!useTemplate) {
                  setFeedback(e.target.value);
                }
              }}
              placeholder={useTemplate ? '' : 'Escreva um feedback personalizado para o candidato...'}
              className="min-h-[300px] font-sans text-sm"
              disabled={useTemplate}
            />
            <p className="text-xs text-gray-500 mt-2">
              {useTemplate 
                ? '💡 Você está usando o template padrão. Desmarque a opção acima para personalizar.'
                : '✏️ Escreva uma mensagem personalizada e profissional.'}
            </p>
          </div>

          {/* Dicas */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs font-medium text-blue-900 mb-1">💡 Dicas para um bom feedback:</p>
            <ul className="text-xs text-blue-800 space-y-1 list-disc list-inside">
              <li>Seja respeitoso e profissional</li>
              <li>Agradeça o interesse do candidato</li>
              <li>Seja breve e objetivo</li>
              <li>Evite detalhes muito específicos sobre a decisão</li>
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
            onClick={handleSendFeedback}
            disabled={isLoading || (!useTemplate && !feedback.trim())}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Enviando...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Enviar Feedback
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}