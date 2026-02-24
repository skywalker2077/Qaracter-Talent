import { useState } from 'react';
import { API_BASE_URL, getAuthHeaders } from '@/lib/supabase';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { toast } from 'sonner';
import { Trash2, Search, AlertCircle, RefreshCw, Bug } from 'lucide-react';

export function NuclearDeleteCandidate() {
  const [name, setName] = useState('Walker Viana');
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isDebugging, setIsDebugging] = useState(false);
  const [isLoadingAllCandidates, setIsLoadingAllCandidates] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [debugData, setDebugData] = useState<any>(null);
  const [allCandidatesData, setAllCandidatesData] = useState<any>(null);

  const handleLoadAllCandidates = async () => {
    try {
      setIsLoadingAllCandidates(true);
      setAllCandidatesData(null);

      console.log('[ALL-CANDIDATES] Fetching ALL candidates from /candidates endpoint...');

      const headers = await getAuthHeaders();
      
      const response = await fetch(`${API_BASE_URL}/candidates`, {
        method: 'GET',
        headers,
      });

      const data = await response.json();
      
      console.log('[ALL-CANDIDATES] Response:', data);
      console.log('[ALL-CANDIDATES] Total candidates:', data.candidates?.length);
      
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao buscar candidatos');
      }

      setAllCandidatesData(data);
      
      // Filtrar por nome
      const matching = (data.candidates || []).filter((c: any) => 
        c.name && c.name.toLowerCase().includes(name.toLowerCase())
      );
      
      console.log('[ALL-CANDIDATES] Matching candidates:', matching);
      
      if (matching.length > 0) {
        toast.warning(`⚠️ ATENÇÃO: Encontrados ${matching.length} candidato(s) no endpoint /candidates!`);
      } else {
        toast.success('✅ Nenhum candidato encontrado no endpoint /candidates');
      }
    } catch (error: any) {
      console.error('[ALL-CANDIDATES] Error:', error);
      toast.error(`Erro: ${error.message}`);
    } finally {
      setIsLoadingAllCandidates(false);
    }
  };

  const handleDebug = async () => {
    try {
      setIsDebugging(true);
      setDebugData(null);

      console.log('[DEBUG] Fetching RAW KV store data...');

      const headers = await getAuthHeaders();
      
      const response = await fetch(`${API_BASE_URL}/debug/raw-candidates`, {
        method: 'GET',
        headers,
      });

      const data = await response.json();
      
      console.log('[DEBUG] RAW DATA:', data);
      console.log('[DEBUG] Total records in KV store:', data.totalRecords);
      
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao buscar dados');
      }

      setDebugData(data);
      
      // Filtrar por nome
      const matching = data.records.filter((r: any) => 
        r.name && r.name.toLowerCase().includes(name.toLowerCase())
      );
      
      console.log('[DEBUG] Matching records in KV store:', matching);
      
      if (matching.length > 0) {
        toast.success(`Encontrados ${matching.length} registro(s) no KV store`);
      } else {
        toast.info('Nenhum registro encontrado no KV store com esse nome');
      }
    } catch (error: any) {
      console.error('[DEBUG] Error:', error);
      toast.error(`Erro: ${error.message}`);
    } finally {
      setIsDebugging(false);
    }
  };

  const handleNuclearDelete = async () => {
    if (!name.trim()) {
      toast.error('Por favor, insira um nome');
      return;
    }

    const confirmDelete = window.confirm(
      `⚠️ ATENÇÃO: Isso vai deletar PERMANENTEMENTE todos os candidatos com nome "${name}".\n\nTem certeza?`
    );

    if (!confirmDelete) {
      return;
    }

    try {
      setIsDeleting(true);
      setResult(null);

      console.log('='.repeat(80));
      console.log('💣 [NUCLEAR-DELETE-FRONTEND] Iniciando deleção nuclear...');
      console.log('💣 [NUCLEAR-DELETE-FRONTEND] Nome a deletar:', name);
      console.log('='.repeat(80));

      const headers = await getAuthHeaders();
      
      console.log('💣 [NUCLEAR-DELETE-FRONTEND] Headers:', headers);
      console.log('💣 [NUCLEAR-DELETE-FRONTEND] URL:', `${API_BASE_URL}/nuclear-delete-sql`);
      console.log('💣 [NUCLEAR-DELETE-FRONTEND] Body:', JSON.stringify({ name: name.trim() }));
      
      const response = await fetch(`${API_BASE_URL}/nuclear-delete-sql`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ name: name.trim() }),
      });

      console.log('💣 [NUCLEAR-DELETE-FRONTEND] Response status:', response.status);
      console.log('💣 [NUCLEAR-DELETE-FRONTEND] Response ok:', response.ok);

      const data = await response.json();
      
      console.log('='.repeat(80));
      console.log('💣 [NUCLEAR-DELETE-FRONTEND] Response completa:');
      console.log(JSON.stringify(data, null, 2));
      console.log('='.repeat(80));
      
      if (data.verification) {
        console.log('📊 [NUCLEAR-DELETE-FRONTEND] VERIFICAÇÃO:');
        console.log('   - Candidatos ANTES da deleção:', data.verification.candidatesBeforeDeletion);
        console.log('   - Candidatos DEPOIS da deleção:', data.verification.candidatesAfterDeletion);
        console.log('   - Ainda existem com o nome:', data.verification.stillMatchingName);
        console.log('   - Todos os deletes verificados:', data.verification.allDeletesVerified);
        
        if (data.verification.stillMatchingRecords && data.verification.stillMatchingRecords.length > 0) {
          console.log('🚨 [NUCLEAR-DELETE-FRONTEND] REGISTROS QUE AINDA EXISTEM:');
          data.verification.stillMatchingRecords.forEach((r: any, i: number) => {
            console.log(`   ${i + 1}. Nome: ${r.name}, Email: ${r.email}`);
            console.log(`      ID: ${r.id}`);
            console.log(`      Job ID: ${r.jobId}`);
            console.log(`      KV Key: ${r.key}`);
          });
        }
      }
      
      if (data.deletedRecords && data.deletedRecords.length > 0) {
        console.log('🗑️ [NUCLEAR-DELETE-FRONTEND] REGISTROS DELETADOS:');
        data.deletedRecords.forEach((r: any, i: number) => {
          console.log(`   ${i + 1}. Nome: ${r.name}, Email: ${r.email}`);
          console.log(`      KV Key: ${r.kvKey}`);
          console.log(`      Verificado: ${r.verified ? '✅' : '❌'}`);
          if (r.error) {
            console.log(`      ❌ ERRO: ${r.error}`);
          }
        });
      }
      
      console.log('='.repeat(80));
      
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao deletar candidato');
      }

      setResult(data);
      
      if (data.deletedCount > 0) {
        const allVerified = data.verification?.allDeletesVerified;
        if (allVerified) {
          toast.success(`💣 ${data.deletedCount} registro(s) deletado(s) e VERIFICADOS!`, {
            duration: 5000
          });
        } else {
          toast.warning(`⚠️ ${data.deletedCount} registro(s) deletados, mas alguns podem não ter sido verificados`, {
            duration: 7000
          });
        }
        
        // Aguardar e buscar novamente
        console.log('🔄 [NUCLEAR-DELETE-FRONTEND] Aguardando 2 segundos antes de verificar...');
        setTimeout(() => {
          console.log('🔍 [NUCLEAR-DELETE-FRONTEND] Fazendo verificação pós-deleção...');
          handleDebug();
          handleLoadAllCandidates();
        }, 2000);
      } else {
        toast.info('ℹ️ Nenhum candidato encontrado com esse nome');
      }
    } catch (error: any) {
      console.error('❌ [NUCLEAR-DELETE-FRONTEND] Error:', error);
      toast.error(`Erro: ${error.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleFullDebug = async () => {
    console.log('='.repeat(80));
    console.log('🔍 FULL DEBUG - Starting complete investigation...');
    console.log('='.repeat(80));
    
    await handleDebug();
    await new Promise(resolve => setTimeout(resolve, 500));
    await handleLoadAllCandidates();
    
    console.log('='.repeat(80));
    console.log('🔍 FULL DEBUG - Complete!');
    console.log('='.repeat(80));
  };

  const handleReloadPage = () => {
    toast.info('Recarregando página...');
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  // Filtrar dados de debug pelo nome
  const matchingRecords = debugData?.records.filter((r: any) => 
    r.name && r.name.toLowerCase().includes(name.toLowerCase())
  ) || [];

  // Filtrar candidatos do endpoint /candidates
  const matchingCandidates = allCandidatesData?.candidates?.filter((c: any) => 
    c.name && c.name.toLowerCase().includes(name.toLowerCase())
  ) || [];

  return (
    <Card className="max-w-4xl mx-auto mt-8 border-red-200">
      <CardHeader className="bg-red-50">
        <CardTitle className="flex items-center gap-2 text-red-900">
          <AlertCircle className="w-6 h-6" />
          🔥 NUCLEAR DELETE - Ferramenta de Deleção Forçada
        </CardTitle>
        <p className="text-sm text-red-700 mt-2">
          Esta ferramenta faz uma varredura completa no banco de dados e deleta TODOS os registros do candidato.
        </p>
      </CardHeader>
      <CardContent className="space-y-4 pt-6">
        {/* Campo de busca */}
        <div className="flex gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nome do candidato"
            className="flex-1 px-3 py-2 border rounded-md"
            disabled={isDeleting || isDebugging || isSearching || isLoadingAllCandidates}
          />
        </div>

        {/* Botões de ação */}
        <div className="grid grid-cols-2 gap-2">
          <Button 
            onClick={handleFullDebug} 
            disabled={isSearching || isDeleting || isDebugging || isLoadingAllCandidates || !name.trim()}
            variant="outline"
            className="w-full"
          >
            <Bug className="w-4 h-4 mr-2" />
            {(isDebugging || isLoadingAllCandidates) ? 'Investigando...' : '🔍 Full Debug'}
          </Button>
          
          <Button 
            onClick={handleNuclearDelete} 
            disabled={isDeleting || isSearching || isDebugging || isLoadingAllCandidates || !name.trim()}
            variant="destructive"
            className="w-full bg-red-600 hover:bg-red-700"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {isDeleting ? 'Deletando...' : '💣 Nuclear Delete'}
          </Button>
        </div>

        <Button
          onClick={handleReloadPage}
          variant="outline"
          className="w-full"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Recarregar Página Completa
        </Button>

        {/* Resultado do endpoint /candidates */}
        {allCandidatesData && (
          <div className="mt-4 p-4 bg-purple-50 rounded-md border border-purple-200">
            <h3 className="font-semibold mb-2 text-purple-900">📡 Endpoint /candidates (usado pela UI):</h3>
            <p className="text-sm text-purple-700 mb-2">
              Total de candidatos: {allCandidatesData.candidates?.length || 0}
            </p>
            <p className="text-sm text-purple-700 mb-3">
              Candidatos com nome "{name}": {matchingCandidates.length}
            </p>
            
            {matchingCandidates.length > 0 ? (
              <div className="space-y-2">
                <p className="text-red-600 font-medium">
                  ⚠️ PROBLEMA: Ainda existem {matchingCandidates.length} candidato(s) sendo retornados pela API:
                </p>
                {matchingCandidates.map((candidate: any, idx: number) => (
                  <div key={idx} className="text-sm bg-white p-3 rounded border border-red-300">
                    <p><strong>Nome:</strong> {candidate.name}</p>
                    <p><strong>Email:</strong> {candidate.email || 'N/A'}</p>
                    <p><strong>ID:</strong> <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">{candidate.id}</code></p>
                    <p><strong>Job ID:</strong> {candidate.jobId}</p>
                    <p><strong>Stage:</strong> {candidate.stage || 'N/A'}</p>
                    <p><strong>Job Title:</strong> {candidate.jobTitle || 'N/A'}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-green-600 font-medium">
                ✅ Nenhum candidato retornado pelo endpoint /candidates
              </p>
            )}
          </div>
        )}

        {/* Resultado do debug KV store */}
        {debugData && (
          <div className="mt-4 p-4 bg-blue-50 rounded-md border border-blue-200">
            <h3 className="font-semibold mb-2 text-blue-900">💾 KV Store (armazenamento direto):</h3>
            <p className="text-sm text-blue-700 mb-2">
              Total de registros no banco: {debugData.totalRecords}
            </p>
            <p className="text-sm text-blue-700 mb-3">
              Registros com nome "{name}": {matchingRecords.length}
            </p>
            
            {matchingRecords.length > 0 ? (
              <div className="space-y-2">
                <p className="text-red-600 font-medium">
                  ⚠️ Encontrados {matchingRecords.length} registro(s) no KV store:
                </p>
                {matchingRecords.map((record: any, idx: number) => (
                  <div key={idx} className="text-sm bg-white p-3 rounded border border-red-200">
                    <p><strong>KV Key:</strong> <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">{record.kvKey}</code></p>
                    <p><strong>Nome:</strong> {record.name}</p>
                    <p><strong>Email:</strong> {record.email || 'N/A'}</p>
                    <p><strong>ID:</strong> {record.id}</p>
                    <p><strong>Job ID:</strong> {record.jobId}</p>
                    <p><strong>Stage:</strong> {record.stage || 'N/A'}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-green-600 font-medium">
                ✅ Nenhum registro encontrado no KV store
              </p>
            )}
          </div>
        )}

        {/* Resultado da deleção */}
        {result && (
          <div className="mt-4 p-4 bg-gray-50 rounded-md border border-gray-200">
            <h3 className="font-semibold mb-2">🗑️ Resultado da Deleção:</h3>
            {result.deletedCount > 0 ? (
              <div className="space-y-3">
                <p className="text-green-600 font-medium text-lg">
                  ✅ {result.deletedCount} registro(s) deletado(s) PERMANENTEMENTE!
                </p>
                
                {result.deletedRecords && result.deletedRecords.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-semibold">Registros deletados:</p>
                    {result.deletedRecords.map((record: any, idx: number) => (
                      <div key={idx} className="text-sm bg-white p-2 rounded border">
                        <p><strong>KV Key:</strong> <code className="text-xs">{record.kvKey}</code></p>
                        <p><strong>Nome:</strong> {record.name}</p>
                        <p><strong>Email:</strong> {record.email}</p>
                      </div>
                    ))}
                  </div>
                )}
                
                {result.verification && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-sm font-semibold mb-2">Verificação:</p>
                    <p className="text-sm">• Candidatos antes: {result.verification.candidatesBeforeDeletion}</p>
                    <p className="text-sm">• Candidatos depois: {result.verification.candidatesAfterDeletion}</p>
                    <p className="text-sm">• Ainda existem com o nome: {result.verification.stillMatchingName}</p>
                    
                    {result.verification.stillMatchingName > 0 && (
                      <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded">
                        <p className="text-sm text-yellow-800 font-medium">
                          ⚠️ ATENÇÃO: Ainda existem {result.verification.stillMatchingName} registro(s) com esse nome!
                        </p>
                        {result.verification.stillMatchingRecords.map((r: any, i: number) => (
                          <p key={i} className="text-xs text-yellow-700">
                            - {r.name} ({r.email})
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-600">
                ℹ️ Nenhum candidato deletado
              </p>
            )}
          </div>
        )}

        {/* Comparação */}
        {debugData && allCandidatesData && (
          <div className="mt-4 p-4 bg-yellow-50 rounded-md border border-yellow-300">
            <h3 className="font-semibold mb-2 text-yellow-900">🔎 Análise Comparativa:</h3>
            <div className="space-y-2 text-sm">
              <p>
                <strong>KV Store:</strong> {matchingRecords.length} registro(s) com nome "{name}"
              </p>
              <p>
                <strong>Endpoint /candidates:</strong> {matchingCandidates.length} candidato(s) com nome "{name}"
              </p>
              
              {matchingRecords.length === 0 && matchingCandidates.length > 0 && (
                <div className="mt-2 p-2 bg-red-100 border border-red-300 rounded">
                  <p className="text-red-800 font-medium">
                    🚨 PROBLEMA DETECTADO: O KV store está limpo, mas o endpoint /candidates ainda retorna o candidato!
                  </p>
                  <p className="text-red-700 text-xs mt-1">
                    Isso indica que pode haver cache ou um problema no endpoint /candidates.
                  </p>
                </div>
              )}
              
              {matchingRecords.length > 0 && matchingCandidates.length > 0 && (
                <div className="mt-2 p-2 bg-orange-100 border border-orange-300 rounded">
                  <p className="text-orange-800 font-medium">
                    ⚠️ Candidato ainda existe em ambos os lugares. Clique em "Nuclear Delete" novamente.
                  </p>
                </div>
              )}
              
              {matchingRecords.length === 0 && matchingCandidates.length === 0 && (
                <div className="mt-2 p-2 bg-green-100 border border-green-300 rounded">
                  <p className="text-green-800 font-medium">
                    ✅ SUCESSO! Candidato foi removido completamente do sistema.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Instruções */}
        <div className="pt-4 border-t border-red-200">
          <p className="text-sm text-gray-700 leading-relaxed">
            <strong className="text-red-600">⚠️ INSTRUÇÕES:</strong><br />
            1. <strong>Full Debug:</strong> Clique aqui para investigar onde o candidato está armazenado<br />
            2. <strong>Nuclear Delete:</strong> Clique para deletar TODOS os registros<br />
            3. <strong>Recarregar Página:</strong> Após deletar, recarregue para ver as alterações<br />
            4. <strong>Console:</strong> Abra o Console do navegador (F12) para ver logs detalhados<br />
            <br />
            <span className="text-red-600 font-medium">Esta ação é IRREVERSÍVEL!</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}