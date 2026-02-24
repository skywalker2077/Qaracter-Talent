import { useState, useEffect } from 'react';
import { Users, Layers, TrendingUp, Award } from 'lucide-react';
import { API_BASE_URL, getAuthHeaders } from '@/lib/supabase';

interface MultiPipelineMetricsProps {
  jobs: any[];
}

interface CandidateMetrics {
  uniqueCandidates: number;
  multiPipelineCandidates: number;
  topCandidates: Array<{
    name: string;
    email: string;
    applicationCount: number;
    jobs: string[];
  }>;
}

export function MultiPipelineMetrics({ jobs }: MultiPipelineMetricsProps) {
  const [metrics, setMetrics] = useState<CandidateMetrics>({
    uniqueCandidates: 0,
    multiPipelineCandidates: 0,
    topCandidates: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMetrics();
  }, [jobs]);

  const loadMetrics = async () => {
    try {
      setLoading(true);
      const headers = await getAuthHeaders();
      
      // Buscar todos os candidatos de todas as vagas
      const allCandidatesPromises = jobs.map(job =>
        fetch(`${API_BASE_URL}/jobs/${job.id}/candidates`, { headers })
          .then(res => res.json())
          .then(data => ({ jobId: job.id, jobTitle: job.title, candidates: data.candidates || [] }))
      );
      
      const jobsWithCandidates = await Promise.all(allCandidatesPromises);
      
      // Agrupar candidatos por email
      const candidatesByEmail = new Map<string, {
        name: string;
        email: string;
        jobs: Array<{ id: string; title: string }>;
      }>();
      
      jobsWithCandidates.forEach(({ jobId, jobTitle, candidates }) => {
        candidates.forEach((candidate: any) => {
          if (!candidate.email) return;
          
          const existing = candidatesByEmail.get(candidate.email);
          if (existing) {
            // Adicionar vaga se não existir
            if (!existing.jobs.find(j => j.id === jobId)) {
              existing.jobs.push({ id: jobId, title: jobTitle });
            }
          } else {
            candidatesByEmail.set(candidate.email, {
              name: candidate.name,
              email: candidate.email,
              jobs: [{ id: jobId, title: jobTitle }]
            });
          }
        });
      });
      
      // Calcular métricas
      const uniqueCandidates = candidatesByEmail.size;
      const multiPipeline = Array.from(candidatesByEmail.values()).filter(c => c.jobs.length > 1);
      const multiPipelineCandidates = multiPipeline.length;
      
      // Top 5 candidatos com mais aplicações
      const topCandidates = multiPipeline
        .sort((a, b) => b.jobs.length - a.jobs.length)
        .slice(0, 5)
        .map(c => ({
          name: c.name,
          email: c.email,
          applicationCount: c.jobs.length,
          jobs: c.jobs.map(j => j.title)
        }));
      
      setMetrics({
        uniqueCandidates,
        multiPipelineCandidates,
        topCandidates
      });
    } catch (error) {
      console.error('Error loading multi-pipeline metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const multiPipelinePercentage = metrics.uniqueCandidates > 0
    ? Math.round((metrics.multiPipelineCandidates / metrics.uniqueCandidates) * 100)
    : 0;

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 border border-purple-200">
        <div className="flex items-center gap-2 mb-4">
          <Layers className="w-5 h-5 text-purple-600 animate-pulse" />
          <h3 className="font-semibold text-gray-900">Carregando métricas...</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 border border-purple-200 shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-purple-600 rounded-lg">
          <Layers className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-bold text-gray-900">Multi-Pipeline Analytics</h3>
          <p className="text-xs text-gray-600">Candidatos em múltiplas vagas</p>
        </div>
      </div>

      {/* Cards de métricas */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {/* Total de candidatos únicos */}
        <div className="bg-white rounded-lg p-4 border border-purple-200">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-purple-600" />
            <span className="text-xs font-medium text-gray-600">Total Únicos</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{metrics.uniqueCandidates}</p>
        </div>

        {/* Candidatos em múltiplas vagas */}
        <div className="bg-white rounded-lg p-4 border border-purple-200">
          <div className="flex items-center gap-2 mb-2">
            <Layers className="w-4 h-4 text-purple-600" />
            <span className="text-xs font-medium text-gray-600">Multi-Pipeline</span>
          </div>
          <p className="text-2xl font-bold text-purple-600">{metrics.multiPipelineCandidates}</p>
        </div>

        {/* Percentual */}
        <div className="bg-white rounded-lg p-4 border border-purple-200">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-purple-600" />
            <span className="text-xs font-medium text-gray-600">% Multi</span>
          </div>
          <p className="text-2xl font-bold text-purple-600">{multiPipelinePercentage}%</p>
        </div>
      </div>

      {/* Top candidatos */}
      {metrics.topCandidates.length > 0 && (
        <div className="bg-white rounded-lg p-4 border border-purple-200">
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-4 h-4 text-purple-600" />
            <h4 className="text-sm font-semibold text-gray-900">Top Multi-Pipeline</h4>
          </div>
          <div className="space-y-2">
            {metrics.topCandidates.map((candidate, index) => (
              <div
                key={candidate.email}
                className="flex items-center justify-between p-2 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{candidate.name}</p>
                    <p className="text-xs text-gray-600">{candidate.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 text-purple-700">
                    <Layers className="w-3 h-3" />
                    <span className="text-sm font-bold">{candidate.applicationCount}</span>
                  </div>
                  <p className="text-xs text-gray-500">{candidate.applicationCount} vagas</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mensagem quando não há multi-pipeline */}
      {metrics.multiPipelineCandidates === 0 && (
        <div className="bg-white rounded-lg p-4 border border-purple-200 text-center">
          <Layers className="w-8 h-8 text-purple-300 mx-auto mb-2" />
          <p className="text-sm text-gray-600">
            Nenhum candidato em múltiplas vagas ainda
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Adicione candidatos existentes a novas vagas
          </p>
        </div>
      )}
    </div>
  );
}
