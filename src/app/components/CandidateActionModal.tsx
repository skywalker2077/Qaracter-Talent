import { useState } from 'react';
import { Candidate } from '@/app/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';
import { Textarea } from '@/app/components/ui/textarea';
import { CheckCircle, XCircle } from 'lucide-react';

interface CandidateActionModalProps {
  candidate: Candidate | null;
  action: 'approve' | 'reject' | null;
  stageName: string;
  open: boolean;
  onClose: () => void;
  onConfirm: (candidateId: string, action: 'approve' | 'reject', observations: string) => void;
  isLoading?: boolean;
}

export function CandidateActionModal({
  candidate,
  action,
  stageName,
  open,
  onClose,
  onConfirm,
  isLoading = false,
}: CandidateActionModalProps) {
  const [observations, setObservations] = useState('');

  if (!candidate || !action) return null;

  const handleConfirm = () => {
    if (!observations.trim()) {
      console.log('[ACTION-MODAL] Observations empty, cannot confirm');
      return;
    }
    console.log('[ACTION-MODAL] Confirming action:', { candidateId: candidate.id, action, observations });
    onConfirm(candidate.id, action, observations);
    setObservations('');
  };

  const handleClose = () => {
    setObservations('');
    onClose();
  };

  const isApprove = action === 'approve';

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            {isApprove ? (
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            ) : (
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
            )}
            <div>
              <DialogTitle className="text-lg font-semibold text-gray-900">
                {isApprove ? 'Aprovar' : 'Reprovar'} Candidato
              </DialogTitle>
              <p className="text-sm text-gray-600">
                {candidate.name} - {stageName}
              </p>
            </div>
          </div>
          <DialogDescription className="text-sm text-gray-600">
            {isApprove 
              ? 'O candidato será movido para a próxima etapa do processo seletivo.'
              : 'O candidato será marcado como reprovado nesta etapa.'
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Observações (Obrigatório)
            </label>
            <Textarea
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              placeholder={
                isApprove
                  ? 'Ex: Candidato demonstrou excelente domínio técnico...'
                  : 'Ex: Não possui experiência necessária em...'
              }
              className="min-h-[120px] resize-none"
              disabled={isLoading}
            />
            {!observations.trim() && (
              <p className="text-xs text-gray-500 mt-1">
                {isApprove
                  ? 'Adicione comentários sobre os pontos positivos do candidato'
                  : 'Explique o motivo da reprovação para referência futura'
                }
              </p>
            )}
          </div>

          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={!observations.trim() || isLoading}
              className={
                isApprove
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Processando...
                </>
              ) : (
                <>
                  {isApprove ? 'Aprovar' : 'Reprovar'}
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}