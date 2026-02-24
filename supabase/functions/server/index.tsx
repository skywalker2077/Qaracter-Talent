import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { Hono } from 'npm:hono@3.11.7';
import { cors } from 'npm:hono@3.11.7/cors';
import { logger } from 'npm:hono@3.11.7/logger';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';
import * as kv from './kv_store.tsx';
// @ts-ignore
import * as pdfjs from 'npm:pdfjs-dist@4.0.379';

const app = new Hono();

// Middleware
app.use('*', cors());
app.use('*', logger(console.log));

// ========================================
// HEALTH CHECK ENDPOINT (para Docker)
// ========================================
app.get('/make-server-30115ddd/health', (c) => {
  return c.json({ 
    status: 'ok', 
    service: 'Qaracter Talent Flow API',
    timestamp: new Date().toISOString() 
  });
});

// Create Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// ID generators
function generateId(prefix: string = ''): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const randomPart = Array.from({ length: 8 }, () => 
    chars[Math.floor(Math.random() * chars.length)]
  ).join('');
  return prefix ? `${prefix}-${randomPart}` : randomPart;
}

// Health check
app.get('/make-server-30115ddd/health', (c) => {
  return c.json({ 
    status: 'ok', 
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    uptime: Deno.osUptime ? Deno.osUptime() : 'N/A',
    service: 'Qaracter Talent Flow ATS',
    version: '1.0.3' // Fixed search endpoint to return proper candidate IDs
  });
});

// ========================================
// AUTH ENDPOINTS
// ========================================

// Signup endpoint - creates a new user with email_confirm: true
app.post('/make-server-30115ddd/signup', async (c) => {
  try {
    const { email, password, name } = await c.req.json();
    
    console.log('[SIGNUP] Creating user:', email);
    
    if (!email || !password) {
      console.error('[SIGNUP] Missing email or password');
      return c.json({ error: 'Email and password are required' }, 400);
    }
    
    // Create user with admin API (bypasses email confirmation requirement)
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email
      user_metadata: { name: name || 'User' },
    });
    
    if (error) {
      console.error('[SIGNUP] Supabase error:', error);
      
      // Check for duplicate user
      if (error.message?.includes('already been registered') || error.message?.includes('already exists')) {
        return c.json({ error: 'User with this email already exists' }, 409);
      }
      
      return c.json({ error: error.message }, 400);
    }
    
    console.log('[SIGNUP] User created successfully:', data.user.email);
    
    return c.json({ 
      success: true, 
      user: {
        id: data.user.id,
        email: data.user.email,
      }
    });
  } catch (error: any) {
    console.error('[SIGNUP] Unexpected error:', error);
    return c.json({ error: error.message || 'Error creating user' }, 500);
  }
});

// Confirm email endpoint - marks a user's email as confirmed
app.post('/make-server-30115ddd/confirm-email', async (c) => {
  try {
    const { email } = await c.req.json();
    
    console.log('[CONFIRM-EMAIL] Confirming email for:', email);
    
    if (!email) {
      return c.json({ error: 'Email is required' }, 400);
    }
    
    // Get user by email
    const { data: users, error: listError } = await supabase.auth.admin.listUsers();
    
    if (listError) {
      console.error('[CONFIRM-EMAIL] Error listing users:', listError);
      return c.json({ error: listError.message }, 500);
    }
    
    const user = users.users.find((u) => u.email === email);
    
    if (!user) {
      console.error('[CONFIRM-EMAIL] User not found:', email);
      return c.json({ error: 'User not found' }, 404);
    }
    
    // Update user to mark email as confirmed
    const { data, error } = await supabase.auth.admin.updateUserById(user.id, {
      email_confirm: true,
    });
    
    if (error) {
      console.error('[CONFIRM-EMAIL] Error confirming email:', error);
      return c.json({ error: error.message }, 500);
    }
    
    console.log('[CONFIRM-EMAIL] Email confirmed successfully for:', email);
    
    return c.json({ 
      success: true,
      message: 'Email confirmed successfully'
    });
  } catch (error: any) {
    console.error('[CONFIRM-EMAIL] Unexpected error:', error);
    return c.json({ error: error.message || 'Error confirming email' }, 500);
  }
});

// Delete user endpoint - removes a user completely
app.post('/make-server-30115ddd/delete-user', async (c) => {
  try {
    const { email } = await c.req.json();
    
    console.log('[DELETE-USER] Deleting user:', email);
    
    if (!email) {
      return c.json({ error: 'Email is required' }, 400);
    }
    
    // Get user by email
    const { data: users, error: listError } = await supabase.auth.admin.listUsers();
    
    if (listError) {
      console.error('[DELETE-USER] Error listing users:', listError);
      return c.json({ error: listError.message }, 500);
    }
    
    const user = users.users.find((u) => u.email === email);
    
    if (!user) {
      console.log('[DELETE-USER] User not found (already deleted?):', email);
      // Return success even if user doesn't exist
      return c.json({ 
        success: true,
        message: 'User does not exist (may have been already deleted)'
      });
    }
    
    // Delete user
    const { error } = await supabase.auth.admin.deleteUser(user.id);
    
    if (error) {
      console.error('[DELETE-USER] Error deleting user:', error);
      return c.json({ error: error.message }, 500);
    }
    
    console.log('[DELETE-USER] User deleted successfully:', email);
    
    return c.json({ 
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error: any) {
    console.error('[DELETE-USER] Unexpected error:', error);
    return c.json({ error: error.message || 'Error deleting user' }, 500);
  }
});

// ========================================
// JOBS ENDPOINTS
// ========================================

// Jobs endpoints
app.get('/make-server-30115ddd/jobs', async (c) => {
  try {
    const jobs = await kv.getByPrefix('job:');
    
    // Filter out invalid entries and sort
    const validJobs = jobs
      .filter((j: any) => j && j.id)
      .sort((a: any, b: any) => {
        const dateA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
    
    return c.json({ jobs: validJobs });
  } catch (error: any) {
    console.error('[GET-JOBS] Error:', error);
    return c.json({ error: error.message }, 500);
  }
});

app.post('/make-server-30115ddd/jobs', async (c) => {
  try {
    const body = await c.req.json();
    const jobId = generateId('job');
    
    const job = {
      id: jobId,
      ...body,
      status: body.status || 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`job:${jobId}`, job);
    
    return c.json({ job });
  } catch (error: any) {
    console.error('[CREATE-JOB] Error:', error);
    return c.json({ error: error.message }, 500);
  }
});

app.put('/make-server-30115ddd/jobs/:id', async (c) => {
  try {
    const jobId = c.req.param('id');
    const body = await c.req.json();
    
    const existingJob = await kv.get(`job:${jobId}`);
    if (!existingJob) {
      return c.json({ error: 'Job not found' }, 404);
    }
    
    const updatedJob = {
      ...existingJob,
      ...body,
      id: jobId,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`job:${jobId}`, updatedJob);
    
    return c.json({ job: updatedJob });
  } catch (error: any) {
    console.error('[UPDATE-JOB] Error:', error);
    return c.json({ error: error.message }, 500);
  }
});

app.delete('/make-server-30115ddd/jobs/:id', async (c) => {
  try {
    const jobId = c.req.param('id');
    
    // Delete all candidates for this job
    const candidates = await kv.getByPrefix(`candidate:${jobId}:`);
    for (const candidate of candidates) {
      await kv.del(`candidate:${candidate.jobId}:${candidate.id}`);
    }
    
    // Delete the job
    await kv.del(`job:${jobId}`);
    
    return c.json({ success: true });
  } catch (error: any) {
    console.error('[DELETE-JOB] Error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Candidates endpoints
app.get('/make-server-30115ddd/jobs/:jobId/candidates', async (c) => {
  try {
    const jobId = c.req.param('jobId');
    console.log('[GET-CANDIDATES] 🔍 Fetching candidates for job:', jobId);
    
    const candidates = await kv.getByPrefix(`candidate:${jobId}:`);
    console.log('[GET-CANDIDATES] 📊 Found candidates:', candidates.length);
    
    // Filter out invalid and return sorted
    const validCandidates = candidates
      .filter((candidate: any) => candidate && candidate.id)
      .sort((a: any, b: any) => {
        const dateA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
    
    console.log('[GET-CANDIDATES] ✅ Returning', validCandidates.length, 'valid candidates');
    return c.json({ candidates: validCandidates });
  } catch (error: any) {
    console.error('[GET-CANDIDATES] ❌ Error:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

app.post('/make-server-30115ddd/jobs/:jobId/candidates', async (c) => {
  try {
    const jobId = c.req.param('jobId');
    const body = await c.req.json();
    
    console.log('[CREATE-CANDIDATE] Starting for job:', jobId);
    console.log('[CREATE-CANDIDATE] Body:', body);
    
    // Buscar job para validação
    const job = await kv.get(`job:${jobId}`);
    if (!job) {
      console.error('[CREATE-CANDIDATE] Job not found:', jobId);
      return c.json({ error: 'Job not found' }, 404);
    }
    
    console.log('[CREATE-CANDIDATE] Job found:', job.title);
    
    // Verificar duplicação: buscar todos os candidatos do sistema
    const allCandidates = await kv.getByPrefix('candidate:');
    console.log('[CREATE-CANDIDATE] Total candidates in system:', allCandidates.length);
    
    // Encontrar candidatos com o mesmo email
    const duplicates = allCandidates.filter((c: any) => 
      c?.email?.toLowerCase() === body.email?.toLowerCase()
    );
    
    console.log('[CREATE-CANDIDATE] Duplicates found:', duplicates.length);
    
    if (duplicates.length > 0) {
      // Verificar se já está na mesma vaga
      const duplicateInSameJob = duplicates.find((c: any) => c.jobId === jobId);
      
      if (duplicateInSameJob) {
        console.log('[CREATE-CANDIDATE] ❌ Duplicate in same job detected');
        return c.json({ 
          error: `Candidato ${body.email} já cadastrado nesta vaga`, 
          duplicateCandidate: {
            ...duplicateInSameJob,
            jobTitle: job.title
          }
        }, 409);
      }
      
      // Se está em outra vaga, registrar no log mas permitir
      console.log('[CREATE-CANDIDATE] ℹ️ Candidate exists in other jobs:', duplicates.map((d: any) => d.jobId));
    }
    
    const candidateId = generateId('candidate');
    const candidate = {
      id: candidateId,
      jobId: jobId,
      ...body,
      stage: body.stage || 'screening',
      history: body.history || [{
        stage: body.stage || 'screening',
        timestamp: new Date().toISOString(),
        by: 'system'
      }],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    console.log('[CREATE-CANDIDATE] 🆕 Creating new candidate:', {
      id: candidateId,
      email: candidate.email,
      jobId: jobId,
      stage: candidate.stage
    });
    
    await kv.set(`candidate:${jobId}:${candidateId}`, candidate);
    console.log('[CREATE-CANDIDATE] ✅ Candidate created successfully');
    
    return c.json({ candidate });
  } catch (error: any) {
    console.error('[CREATE-CANDIDATE] ❌ Error:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

app.get('/make-server-30115ddd/candidates/search', async (c) => {
  try {
    console.log('[SEARCH-CANDIDATES] Starting search');
    
    // Get all candidates from the system (todas as vagas)
    const allCandidates = await kv.getByPrefix('candidate:');
    console.log('[SEARCH-CANDIDATES] Found', allCandidates.length, 'candidates');
    
    // Get all jobs to enrich candidate data
    const allJobs = await kv.getByPrefix('job:');
    const jobsMap = new Map(allJobs.map((j: any) => [j.id, j]));
    
    // Group by email to find unique candidates
    const candidatesByEmail = new Map();
    
    for (const candidate of allCandidates) {
      if (!candidate?.email) continue;
      
      const email = candidate.email.toLowerCase();
      const job = jobsMap.get(candidate.jobId);
      
      // Build application object
      const application = { 
        applicationId: candidate.id, // ID específico desta aplicação
        jobId: candidate.jobId, 
        jobTitle: job?.title || 'Unknown',
        jobClient: job?.client || 'Unknown',
        stage: candidate.stage,
        source: candidate.source,
        expectedSalary: candidate.expectedSalary,
        agreedSalary: candidate.agreedSalary,
        notes: candidate.notes,
        createdAt: candidate.createdAt,
        updatedAt: candidate.updatedAt,
      };
      
      if (!candidatesByEmail.has(email)) {
        // First time seeing this email - create candidate record
        candidatesByEmail.set(email, {
          id: candidate.id, // Use ID from first application found
          email: candidate.email,
          name: candidate.name,
          phone: candidate.phone,
          linkedIn: candidate.linkedIn,
          currentRole: candidate.currentRole,
          currentCompany: candidate.currentCompany,
          avatarUrl: candidate.avatarUrl,
          resumeUrl: candidate.resumeUrl,
          resumeName: candidate.resumeName,
          createdAt: candidate.createdAt,
          applications: [application]
        });
        
        console.log('[SEARCH-CANDIDATES] New candidate:', candidate.id, email);
      } else {
        // Already seen this email - add application
        const existing = candidatesByEmail.get(email);
        existing.applications.push(application);
        
        console.log('[SEARCH-CANDIDATES] Added application to existing:', email);
      }
    }
    
    // Convert to array
    const uniqueCandidates = Array.from(candidatesByEmail.values()).map((c: any) => ({
      ...c,
      totalApplications: c.applications.length
    }));
    
    console.log('[SEARCH-CANDIDATES] Returning', uniqueCandidates.length, 'unique candidates');
    console.log('[SEARCH-CANDIDATES] Sample IDs:', uniqueCandidates.slice(0, 3).map(c => ({ id: c.id, email: c.email })));
    
    return c.json({ candidates: uniqueCandidates });
  } catch (error: any) {
    console.error('[SEARCH-CANDIDATES] Error:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

app.get('/make-server-30115ddd/candidates/by-email/:email', async (c) => {
  try {
    const email = decodeURIComponent(c.req.param('email')).toLowerCase();
    console.log('[GET-BY-EMAIL] Searching for:', email);
    
    const allCandidates = await kv.getByPrefix('candidate:');
    const matchingCandidates = allCandidates.filter((c: any) => 
      c?.email?.toLowerCase() === email
    );
    
    // Enrich with job titles
    const enrichedCandidates = await Promise.all(
      matchingCandidates.map(async (candidate: any) => {
        const job = await kv.get(`job:${candidate.jobId}`);
        return {
          ...candidate,
          jobTitle: job?.title || 'Unknown',
          jobClient: job?.client || 'Unknown'
        };
      })
    );
    
    console.log('[GET-BY-EMAIL] Found', enrichedCandidates.length, 'applications');
    
    return c.json({ candidates: enrichedCandidates });
  } catch (error: any) {
    console.error('[GET-BY-EMAIL] Error:', error);
    return c.json({ error: error.message }, 500);
  }
});

app.put('/make-server-30115ddd/candidates/:id', async (c) => {
  try {
    const candidateId = c.req.param('id');
    const body = await c.req.json();
    
    console.log('[UPDATE-CANDIDATE] Updating candidate ID:', candidateId);
    console.log('[UPDATE-CANDIDATE] New data:', body);
    
    // Validate required fields
    if (!body.name || !body.email) {
      return c.json({ error: 'Name and email are required' }, 400);
    }
    
    // 1. First, find the candidate by ID to get their original email
    const allCandidates = await kv.getByPrefix('candidate:');
    console.log('[UPDATE-CANDIDATE] Total candidates in system:', allCandidates.length);
    
    const originalCandidate = allCandidates.find((c: any) => c?.id === candidateId);
    
    if (!originalCandidate) {
      console.error('[UPDATE-CANDIDATE] ❌ Candidate not found with ID:', candidateId);
      return c.json({ error: 'Candidato não encontrado' }, 404);
    }
    
    console.log('[UPDATE-CANDIDATE] Found original candidate with email:', originalCandidate.email);
    
    // 2. Find ALL applications of this candidate using their original email
    const candidatesToUpdate = allCandidates.filter((c: any) => 
      c?.email?.toLowerCase() === originalCandidate.email?.toLowerCase()
    );
    
    console.log(`[UPDATE-CANDIDATE] Found ${candidatesToUpdate.length} applications to update`);
    
    // 3. Update all instances
    const updates = [];
    for (const candidate of candidatesToUpdate) {
      const key = `candidate:${candidate.jobId}:${candidate.id}`;
      const updatedCandidate = {
        ...candidate,
        name: body.name.trim(),
        email: body.email.trim().toLowerCase(),
        phone: body.phone?.trim() || candidate.phone,
        linkedIn: body.linkedIn?.trim() || candidate.linkedIn,
        currentRole: body.currentRole?.trim() || candidate.currentRole,
        currentCompany: body.currentCompany?.trim() || candidate.currentCompany,
        updatedAt: new Date().toISOString(),
      };
      
      updates.push(kv.set(key, updatedCandidate));
      console.log('[UPDATE-CANDIDATE] Updating key:', key);
    }
    
    await Promise.all(updates);
    
    console.log('[UPDATE-CANDIDATE] ✅ Successfully updated', candidatesToUpdate.length, 'applications');
    return c.json({ 
      success: true,
      updatedCount: candidatesToUpdate.length,
      message: `Candidato atualizado em ${candidatesToUpdate.length} vaga(s)`
    });
  } catch (error: any) {
    console.error('[UPDATE-CANDIDATE] ❌ Error:', error);
    return c.json({ error: 'Erro ao atualizar candidato: ' + error.message }, 500);
  }
});

app.post('/make-server-30115ddd/candidates/:id/move', async (c) => {
  try {
    const candidateId = c.req.param('id');
    const { action, observations, userName } = await c.req.json(); // ✅ Receber userName
    
    console.log('[MOVE-CANDIDATE] Starting move with action:', { candidateId, action, observations, userName });
    console.log('[MOVE-CANDIDATE] 📥 userName from request:', userName);

    // Validação
    if (!action || !['approve', 'reject'].includes(action)) {
      return c.json({ error: 'Invalid action. Must be "approve" or "reject"' }, 400);
    }

    if (!observations || !observations.trim()) {
      return c.json({ error: 'Observations are required' }, 400);
    }

    // Get all candidates to find the one with this ID
    const allCandidates = await kv.getByPrefix('candidate:');
    console.log('[MOVE-CANDIDATE] Total candidates in system:', allCandidates.length);
    
    const existingCandidate = allCandidates.find((c: any) => c?.id === candidateId);

    if (!existingCandidate) {
      console.error('[MOVE-CANDIDATE] Candidate not found:', candidateId);
      return c.json({ error: 'Candidate not found' }, 404);
    }
    
    console.log('[MOVE-CANDIDATE] Found candidate:', {
      id: existingCandidate.id,
      name: existingCandidate.name,
      currentStage: existingCandidate.stage,
      jobId: existingCandidate.jobId
    });

    // Buscar a vaga do candidato para obter as customStages
    const job = await kv.get(`job:${existingCandidate.jobId}`);
    
    if (!job) {
      console.error('[MOVE-CANDIDATE] Job not found:', existingCandidate.jobId);
      return c.json({ error: 'Job not found' }, 404);
    }

    // Definir todas as etapas possíveis em ordem
    const ALL_STAGES = [
      'screening',
      'approach',
      'manager_interview',
      'technical',
      'client_interview',
      'background_check',
      'offer',
      'approved'
    ];

    // Usar customStages da vaga, se existir
    const stagesForThisJob = job.customStages || ALL_STAGES;
    console.log('[MOVE-CANDIDATE] Stages for this job:', stagesForThisJob);

    const currentStage = existingCandidate.stage;
    const currentIndex = stagesForThisJob.indexOf(currentStage);
    
    console.log('[MOVE-CANDIDATE] Current stage:', currentStage, '(index:', currentIndex, ')');

    let newStage: string;
    
    if (action === 'approve') {
      // Aprovar: mover para a próxima etapa
      if (currentIndex === -1) {
        // Stage atual não está no pipeline, colocar na primeira etapa
        newStage = stagesForThisJob[0];
        console.log('[MOVE-CANDIDATE] ⚠️ Current stage not in pipeline, moving to first stage:', newStage);
      } else if (currentIndex >= stagesForThisJob.length - 1) {
        // Já está na última etapa ou além, mover para 'approved'
        newStage = 'approved';
        console.log('[MOVE-CANDIDATE] ✅ Already at last stage, moving to approved');
      } else {
        // Mover para a próxima etapa
        newStage = stagesForThisJob[currentIndex + 1];
        console.log('[MOVE-CANDIDATE] ➡️ Moving to next stage:', newStage);
      }
    } else {
      // Rejeitar
      newStage = 'rejected';
      console.log('[MOVE-CANDIDATE] ❌ Rejecting candidate');
    }

    console.log('[MOVE-CANDIDATE] 🎯 FINAL DECISION: Moving from "' + currentStage + '" to "' + newStage + '"');

    // Adicionar ao histórico
    const historyEntry = {
      stage: newStage,
      timestamp: new Date().toISOString(),
      by: userName || 'Sistema', // ✅ Usar nome do usuário autenticado
      action: action === 'approve' ? 'approved' : 'rejected',
      observations: observations.trim(),
    };
    
    console.log('[MOVE-CANDIDATE] 📝 History entry created:', historyEntry);
    console.log('[MOVE-CANDIDATE] 📝 userName received from frontend:', userName);

    // Adicionar observação ao campo notes do candidato
    const actionLabel = action === 'approve' ? 'Aprovação' : 'Reprovação';
    const timestamp = new Date().toLocaleString('pt-BR', { 
      dateStyle: 'short', 
      timeStyle: 'short' 
    });
    const newNote = `[${actionLabel} - ${timestamp}]\n${observations.trim()}`;
    
    // Concatenar com notas existentes
    const existingNotes = existingCandidate.notes || '';
    const updatedNotes = existingNotes 
      ? `${existingNotes}\n\n${newNote}` 
      : newNote;

    console.log('[MOVE-CANDIDATE] 📦 Existing history:', existingCandidate.history);
    console.log('[MOVE-CANDIDATE] 📦 Existing history length:', existingCandidate.history?.length || 0);
    
    const updatedCandidate = {
      ...existingCandidate,
      stage: newStage,
      notes: updatedNotes, // ✅ Adicionar observação ao campo notes
      history: [...(existingCandidate.history || []), historyEntry],
      updatedAt: new Date().toISOString(),
    };
    
    console.log('[MOVE-CANDIDATE] 📦 Updated history:', updatedCandidate.history);
    console.log('[MOVE-CANDIDATE] 📦 Updated history length:', updatedCandidate.history.length);

    console.log('[MOVE-CANDIDATE] Updated candidate object:', {
      id: updatedCandidate.id,
      name: updatedCandidate.name,
      jobId: updatedCandidate.jobId,
      oldStage: currentStage,
      newStage: newStage,
      historyCount: updatedCandidate.history.length,
    });

    // Salvar candidato atualizado - reconstruir key a partir do jobId e candidateId
    const key = `candidate:${existingCandidate.jobId}:${candidateId}`;
    console.log('[MOVE-CANDIDATE] 💾 Saving to key:', key);
    console.log('[MOVE-CANDIDATE] 💾 Stage being saved:', updatedCandidate.stage);
    
    await kv.set(key, updatedCandidate);

    // Verificar se salvou corretamente
    const verification = await kv.get(key);
    console.log('[MOVE-CANDIDATE] ✅ Verification after save - stage in DB:', verification?.stage);
    console.log('[MOVE-CANDIDATE] ✅ Verification history:', verification?.history);
    console.log('[MOVE-CANDIDATE] ✅ updatedCandidate history before return:', updatedCandidate.history);
    
    console.log('[MOVE-CANDIDATE] ✅ Candidate moved successfully');
    return c.json({ candidate: updatedCandidate });
  } catch (error: any) {
    console.error(`[MOVE-CANDIDATE] Error: ${error}`);
    return c.json({ error: error.message }, 500);
  }
});

app.delete('/make-server-30115ddd/candidates/:id', async (c) => {
  try {
    const candidateId = c.req.param('id');
    
    console.log('[DELETE-CANDIDATE] Starting deletion for:', candidateId);
    
    // Find candidate across all jobs
    const allCandidates = await kv.getByPrefix('candidate:');
    const candidateToDelete = allCandidates.find((c: any) => c?.id === candidateId);
    
    if (!candidateToDelete) {
      console.error('[DELETE-CANDIDATE] Candidate not found:', candidateId);
      return c.json({ error: 'Candidate not found' }, 404);
    }
    
    console.log('[DELETE-CANDIDATE] Found candidate:', candidateToDelete.name, 'in job:', candidateToDelete.jobId);
    
    const key = `candidate:${candidateToDelete.jobId}:${candidateId}`;
    await kv.del(key);
    
    console.log('[DELETE-CANDIDATE] ✅ Candidate deleted successfully');
    return c.json({ success: true });
  } catch (error: any) {
    console.error('[DELETE-CANDIDATE] Error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Nuclear delete endpoint (secret)
app.post('/make-server-30115ddd/nuclear-delete', async (c) => {
  try {
    console.log('[NUCLEAR-DELETE] ⚠️ Starting nuclear delete operation...');
    
    // Delete all candidates
    const allCandidates = await kv.getByPrefix('candidate:');
    console.log('[NUCLEAR-DELETE] Deleting', allCandidates.length, 'candidates...');
    
    for (const candidate of allCandidates) {
      const key = `candidate:${candidate.jobId}:${candidate.id}`;
      await kv.del(key);
    }
    
    // Delete all jobs
    const allJobs = await kv.getByPrefix('job:');
    console.log('[NUCLEAR-DELETE] Deleting', allJobs.length, 'jobs...');
    
    for (const job of allJobs) {
      await kv.del(`job:${job.id}`);
    }
    
    console.log('[NUCLEAR-DELETE] ✅ Nuclear delete completed successfully');
    return c.json({ 
      success: true, 
      deleted: {
        candidates: allCandidates.length,
        jobs: allJobs.length
      }
    });
  } catch (error: any) {
    console.error('[NUCLEAR-DELETE] ❌ Error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Send feedback endpoint
app.post('/make-server-30115ddd/send-feedback', async (c) => {
  try {
    const { candidateId, candidateName, candidateEmail, jobTitle, feedback } = await c.req.json();
    
    console.log('[SEND-FEEDBACK] Sending feedback to:', candidateEmail);
    console.log('[SEND-FEEDBACK] Candidate:', candidateName);
    console.log('[SEND-FEEDBACK] Job:', jobTitle);
    
    // Validação
    if (!candidateEmail || !candidateName || !jobTitle || !feedback) {
      return c.json({ error: 'Campos obrigatórios: candidateEmail, candidateName, jobTitle, feedback' }, 400);
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(candidateEmail)) {
      return c.json({ error: 'Email inválido' }, 400);
    }
    
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
    
    if (!RESEND_API_KEY) {
      console.error('[SEND-FEEDBACK] ❌ RESEND_API_KEY não configurada');
      return c.json({ 
        error: 'Serviço de email não configurado. Configure a RESEND_API_KEY nas variáveis de ambiente.' 
      }, 500);
    }

    // Template de email profissional
    const emailHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
          .feedback-box { background: white; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0; border-radius: 4px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Qaracter do Brasil</h1>
            <p>Feedback sobre seu processo seletivo</p>
          </div>
          <div class="content">
            <p>Olá <strong>${candidateName}</strong>,</p>
            <p>Gostaríamos de agradecer seu interesse na vaga de <strong>${jobTitle}</strong>.</p>
            
            <div class="feedback-box">
              <h3 style="margin-top: 0; color: #667eea;">Feedback da Equipe:</h3>
              ${feedback.replace(/\n/g, '<br>')}
            </div>
            
            <p>Agradecemos sua participação em nosso processo seletivo e desejamos muito sucesso em sua jornada profissional.</p>
            
            <p style="margin-top: 30px;">
              Atenciosamente,<br>
              <strong>Equipe de Recrutamento</strong><br>
              Qaracter do Brasil
            </p>
          </div>
          <div class="footer">
            <p>Este é um email automático. Por favor, não responda.</p>
            <p>Qaracter do Brasil © ${new Date().getFullYear()}</p>
          </div>
        </div>
      </body>
      </html>
    `;
    
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Qaracter Recrutamento <onboarding@resend.dev>',
        to: candidateEmail,
        subject: `Feedback - ${jobTitle} - Qaracter do Brasil`,
        html: emailHTML,
      }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      console.error('[SEND-FEEDBACK] ❌ Resend API error:', error);
      throw new Error(`Erro ao enviar email: ${JSON.stringify(error)}`);
    }

    const result = await response.json();
    console.log('[SEND-FEEDBACK] ✅ Email enviado com sucesso! ID:', result.id);
    
    return c.json({ 
      success: true,
      message: `Feedback enviado para ${candidateEmail}`,
      emailId: result.id
    });
  } catch (error: any) {
    console.error('[SEND-FEEDBACK] ❌ Error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// ========================================
// INTERVIEW ENDPOINTS
// ========================================

// Create interview (save interview data)
app.post('/make-server-30115ddd/interviews', async (c) => {
  try {
    const { candidateId, applicationId, jobId, jobTitle, type, date, time, duration, location, meetingLink, notes, createdBy } = await c.req.json();
    
    console.log('[CREATE-INTERVIEW] 🚀 Creating interview for candidate:', candidateId);
    console.log('[CREATE-INTERVIEW] 📋 Full request body:', JSON.stringify({ candidateId, applicationId, jobId, jobTitle, type, date, time, duration, location, meetingLink, notes, createdBy }, null, 2));
    console.log('[CREATE-INTERVIEW] Type:', type, 'Date:', date, 'Time:', time);
    
    // Validação
    if (!candidateId || !applicationId || !jobId || !jobTitle || !type || !date || !time || !duration) {
      console.error('[CREATE-INTERVIEW] ❌ Missing required fields:', {
        candidateId: !!candidateId,
        applicationId: !!applicationId,
        jobId: !!jobId,
        jobTitle: !!jobTitle,
        type: !!type,
        date: !!date,
        time: !!time,
        duration: !!duration,
      });
      return c.json({ error: 'Campos obrigatórios: candidateId, applicationId, jobId, jobTitle, type, date, time, duration' }, 400);
    }
    
    const interviewId = generateId('interview');
    const now = new Date().toISOString();
    
    const interview = {
      id: interviewId,
      candidateId,
      applicationId,
      jobId,
      jobTitle,
      type,
      date,
      time,
      duration,
      location: location || null,
      meetingLink: meetingLink || null,
      notes: notes || null,
      status: 'scheduled',
      createdBy: createdBy || 'system',
      createdAt: now,
      updatedAt: now,
    };
    
    console.log('[CREATE-INTERVIEW] 💾 Saving interview:', interviewId);
    
    // Salvar no KV store
    await kv.set(`interview:${interviewId}`, interview);
    console.log('[CREATE-INTERVIEW] ✅ Interview saved with key: interview:' + interviewId);
    
    // Indexar por candidato para busca rápida
    const candidateInterviews = await kv.get(`candidate-interviews:${candidateId}`) || [];
    candidateInterviews.push(interviewId);
    await kv.set(`candidate-interviews:${candidateId}`, candidateInterviews);
    console.log('[CREATE-INTERVIEW] ✅ Indexed by candidate:', candidateId);
    
    // Indexar por aplicação
    const applicationInterviews = await kv.get(`application-interviews:${applicationId}`) || [];
    applicationInterviews.push(interviewId);
    await kv.set(`application-interviews:${applicationId}`, applicationInterviews);
    console.log('[CREATE-INTERVIEW] ✅ Indexed by application:', applicationId);
    
    console.log('[CREATE-INTERVIEW] 🎉 Interview created successfully:', interviewId);
    
    return c.json({ 
      success: true, 
      interview 
    });
  } catch (error: any) {
    console.error('[CREATE-INTERVIEW] ❌ Error:', error);
    console.error('[CREATE-INTERVIEW] ❌ Stack trace:', error.stack);
    return c.json({ error: error.message || 'Error creating interview' }, 500);
  }
});

// Get interviews for a candidate
app.get('/make-server-30115ddd/interviews/candidate/:candidateId', async (c) => {
  try {
    const candidateId = c.req.param('candidateId');
    
    console.log('[GET-INTERVIEWS] 🔍 Fetching interviews for candidate:', candidateId);
    console.log('[GET-INTERVIEWS] 🔑 Looking for key: candidate-interviews:' + candidateId);
    
    const interviewIds = await kv.get(`candidate-interviews:${candidateId}`) || [];
    
    console.log('[GET-INTERVIEWS] 📋 Interview IDs found:', interviewIds);
    console.log('[GET-INTERVIEWS] 📊 Number of interviews:', interviewIds.length);
    
    if (interviewIds.length === 0) {
      console.log('[GET-INTERVIEWS] ⚠️ No interviews found for this candidate');
      
      // 🔍 DEBUG: Tentar buscar todas as entrevistas para ver se estão salvas
      const allInterviews = await kv.getByPrefix('interview:');
      console.log('[GET-INTERVIEWS] 🔍 DEBUG: Total interviews in system:', allInterviews.length);
      if (allInterviews.length > 0) {
        console.log('[GET-INTERVIEWS] 🔍 DEBUG: Sample interviews:', allInterviews.slice(0, 3).map(i => ({ id: i.id, candidateId: i.candidateId })));
      }
      
      // 🔍 DEBUG: Verificar índice
      const allIndexKeys = await kv.getByPrefix('candidate-interviews:');
      console.log('[GET-INTERVIEWS] 🔍 DEBUG: All index keys:', allIndexKeys);
      
      return c.json({ interviews: [] });
    }
    
    const keys = interviewIds.map((id: string) => `interview:${id}`);
    console.log('[GET-INTERVIEWS] 🔑 Keys to fetch:', keys);
    
    const interviews = await kv.mget(keys);
    
    console.log('[GET-INTERVIEWS] 📦 Raw interviews from mget:', JSON.stringify(interviews, null, 2));
    console.log('[GET-INTERVIEWS] 📊 Number of interviews fetched:', interviews?.length || 0);
    
    // Ordenar por data (mais recentes primeiro)
    const sortedInterviews = interviews.sort((a: any, b: any) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateB.getTime() - dateA.getTime();
    });
    
    console.log('[GET-INTERVIEWS] ✅ Returning interviews:', sortedInterviews.length);
    
    return c.json({ interviews: sortedInterviews });
  } catch (error: any) {
    console.error('[GET-INTERVIEWS] ❌ Error:', error);
    console.error('[GET-INTERVIEWS] ❌ Stack:', error.stack);
    return c.json({ error: error.message }, 500);
  }
});

// Get interviews for an application
app.get('/make-server-30115ddd/interviews/application/:applicationId', async (c) => {
  try {
    const applicationId = c.req.param('applicationId');
    
    console.log('[GET-INTERVIEWS] Fetching interviews for application:', applicationId);
    
    const interviewIds = await kv.get(`application-interviews:${applicationId}`) || [];
    
    if (interviewIds.length === 0) {
      return c.json({ interviews: [] });
    }
    
    const interviews = await kv.mget(interviewIds.map((id: string) => `interview:${id}`));
    
    // Ordenar por data (mais recentes primeiro)
    const sortedInterviews = interviews.sort((a: any, b: any) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateB.getTime() - dateA.getTime();
    });
    
    return c.json({ interviews: sortedInterviews });
  } catch (error: any) {
    console.error('[GET-INTERVIEWS] Error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Send interview invite endpoint
app.post('/make-server-30115ddd/send-interview-invite', async (c) => {
  try {
    const { candidateId, candidateName, candidateEmail, jobTitle, interviewType, date, time, duration, location, meetingLink, notes } = await c.req.json();
    
    console.log('[SEND-INTERVIEW] Sending interview invite to:', candidateEmail);
    console.log('[SEND-INTERVIEW] Interview type:', interviewType);
    console.log('[SEND-INTERVIEW] Date/Time:', date, time);
    
    // Validação
    if (!candidateEmail || !candidateName || !jobTitle || !date || !time) {
      return c.json({ error: 'Campos obrigatórios: candidateEmail, candidateName, jobTitle, date, time' }, 400);
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(candidateEmail)) {
      return c.json({ error: 'Email inválido' }, 400);
    }
    
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
    
    if (!RESEND_API_KEY) {
      console.error('[SEND-INTERVIEW] ❌ RESEND_API_KEY não configurada');
      return c.json({ 
        error: 'Serviço de email não configurado. Configure a RESEND_API_KEY nas variáveis de ambiente.' 
      }, 500);
    }

    // 🔧 Modo de desenvolvimento: enviar para email verificado se Resend estiver em modo de teste
    const VERIFIED_EMAIL = 'walker_viana@hotmail.com'; // Email verificado no Resend
    const isDevelopmentMode = true; // Sempre true até domínio ser verificado
    const recipientEmail = isDevelopmentMode ? VERIFIED_EMAIL : candidateEmail;
    
    if (isDevelopmentMode) {
      console.log('[SEND-INTERVIEW] ⚠️ MODO DE DESENVOLVIMENTO: Email será enviado para', VERIFIED_EMAIL);
      console.log('[SEND-INTERVIEW] Email original do candidato:', candidateEmail);
      console.log('[SEND-INTERVIEW] Para enviar para o candidato real, verifique um domínio em resend.com/domains');
    }

    // 📅 GERAR ARQUIVO .ICS (iCalendar)
    console.log('[SEND-INTERVIEW] 📅 Gerando arquivo .ics...');
    
    // Converter data e hora para formato UTC
    const startDateTime = new Date(`${date}T${time}`);
    const endDateTime = new Date(startDateTime.getTime() + (duration || 60) * 60000);

    const formatICSDate = (d: Date) => {
      return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const startFormatted = formatICSDate(startDateTime);
    const endFormatted = formatICSDate(endDateTime);

    // Montar descrição
    let icsDescription = `Entrevista: ${interviewType}\\nCandidato: ${candidateName}\\nVaga: ${jobTitle}`;
    if (meetingLink) icsDescription += `\\n\\nLink da reunião: ${meetingLink}`;
    if (notes) icsDescription += `\\n\\nObservações:\\n${notes}`;

    // Montar local
    const icsLocation = location || (meetingLink ? 'Reunião Online' : 'A definir');

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Qaracter Talent Flow//Interview Scheduler//PT',
      'CALSCALE:GREGORIAN',
      'METHOD:REQUEST',
      'BEGIN:VEVENT',
      `UID:${Date.now()}@qaracter.com.br`,
      `DTSTAMP:${formatICSDate(new Date())}`,
      `DTSTART:${startFormatted}`,
      `DTEND:${endFormatted}`,
      `SUMMARY:${interviewType} - ${candidateName}`,
      `DESCRIPTION:${icsDescription}`,
      `LOCATION:${icsLocation}`,
      `ORGANIZER;CN=Qaracter Recrutamento:mailto:onboarding@resend.dev`,
      `ATTENDEE;CN=${candidateName};RSVP=TRUE;PARTSTAT=NEEDS-ACTION;ROLE=REQ-PARTICIPANT:mailto:${candidateEmail}`,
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

    // Converter .ics para base64 para anexo
    const encoder = new TextEncoder();
    const icsBytes = encoder.encode(icsContent);
    const icsBase64 = btoa(String.fromCharCode(...icsBytes));
    
    console.log('[SEND-INTERVIEW] ✅ Arquivo .ics gerado com sucesso');

    // Template de email profissional MELHORADO
    const emailHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6; 
            color: #333; 
            margin: 0;
            padding: 0;
            background-color: #f5f7fa;
          }
          .email-wrapper {
            background-color: #f5f7fa;
            padding: 40px 20px;
          }
          .container { 
            max-width: 600px; 
            margin: 0 auto; 
            background-color: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
            color: white; 
            padding: 40px 30px; 
            text-align: center;
          }
          .header-icon {
            font-size: 48px;
            margin-bottom: 10px;
          }
          .header h1 {
            margin: 0;
            font-size: 28px;
            font-weight: 700;
          }
          .header p {
            margin: 10px 0 0 0;
            font-size: 16px;
            opacity: 0.95;
          }
          .content { 
            padding: 40px 30px;
          }
          .greeting {
            font-size: 18px;
            margin-bottom: 20px;
            color: #2d3748;
          }
          .intro-text {
            font-size: 15px;
            color: #4a5568;
            margin-bottom: 30px;
            line-height: 1.8;
          }
          .details-card { 
            background: linear-gradient(to right, #f7fafc 0%, #edf2f7 100%);
            padding: 25px; 
            border-left: 5px solid #667eea; 
            margin: 30px 0; 
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
          }
          .details-card h3 {
            margin: 0 0 20px 0; 
            color: #2d3748;
            font-size: 18px;
            font-weight: 600;
          }
          .detail-row {
            padding: 12px 0;
            border-bottom: 1px solid #e2e8f0;
            display: flex;
            align-items: flex-start;
          }
          .detail-row:last-child {
            border-bottom: none;
          }
          .detail-icon {
            font-size: 20px;
            margin-right: 12px;
            min-width: 24px;
          }
          .detail-label {
            font-weight: 600;
            color: #4a5568;
            min-width: 100px;
          }
          .detail-value {
            color: #2d3748;
            flex: 1;
          }
          .detail-value a {
            color: #667eea;
            text-decoration: none;
            word-break: break-all;
          }
          .cta-section {
            text-align: center;
            margin: 35px 0;
            padding: 30px;
            background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%);
            border-radius: 8px;
          }
          .cta-title {
            font-size: 16px;
            color: #2d3748;
            margin-bottom: 15px;
            font-weight: 600;
          }
          .button { 
            display: inline-block; 
            padding: 14px 32px; 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white !important; 
            text-decoration: none; 
            border-radius: 8px;
            font-weight: 600;
            font-size: 15px;
            box-shadow: 0 4px 6px rgba(102, 126, 234, 0.3);
          }
          .info-box {
            background: #e6fffa;
            border: 2px solid #81e6d9;
            border-radius: 8px;
            padding: 20px;
            margin: 25px 0;
          }
          .info-box-title {
            font-weight: 600;
            color: #234e52;
            margin-bottom: 10px;
            font-size: 15px;
          }
          .info-list {
            margin: 0;
            padding-left: 20px;
            color: #2c7a7b;
          }
          .info-list li {
            margin: 8px 0;
            font-size: 14px;
          }
          .dev-warning {
            background: #fffbeb;
            border: 2px solid #fbbf24;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 25px;
          }
          .notes-box {
            background: #fff5f5;
            border-left: 4px solid #fc8181;
            padding: 20px;
            margin: 25px 0;
            border-radius: 4px;
          }
          .notes-title {
            font-weight: 600;
            color: #c53030;
            margin-bottom: 10px;
            font-size: 15px;
          }
          .footer { 
            text-align: center; 
            padding: 30px; 
            background-color: #f7fafc;
            color: #718096;
            font-size: 13px;
            border-top: 1px solid #e2e8f0;
          }
          .footer-brand {
            font-weight: 600;
            color: #2d3748;
            margin-bottom: 10px;
          }
          .divider {
            height: 1px;
            background: linear-gradient(to right, transparent, #cbd5e0, transparent);
            margin: 30px 0;
          }
        </style>
      </head>
      <body>
        <div class="email-wrapper">
          <div class="container">
            <div class="header">
              <div class="header-icon">📅</div>
              <h1>Convite para Entrevista</h1>
              <p>Qaracter do Brasil - Processo Seletivo</p>
            </div>
            
            <div class="content">
              ${isDevelopmentMode ? `
              <div class="dev-warning">
                <div style="font-weight: 700; color: #92400e; margin-bottom: 8px;">⚠️ MODO DE DESENVOLVIMENTO ATIVO</div>
                <p style="color: #78350f; font-size: 14px; margin: 5px 0;">
                  <strong>Email de destino original:</strong> ${candidateEmail}<br>
                  <strong>Enviado para:</strong> walker_viana@hotmail.com<br><br>
                  Para enviar emails reais, verifique um domínio em 
                  <a href="https://resend.com/domains" target="_blank" style="color: #92400e; font-weight: 600;">resend.com/domains</a>
                </p>
              </div>
              ` : ''}
              
              <p class="greeting">Olá <strong>${candidateName}</strong>,</p>
              
              <p class="intro-text">
                É com grande satisfação que convidamos você para participar de uma entrevista 
                referente à vaga de <strong>${jobTitle}</strong>. 
                Esta é uma excelente oportunidade para conhecermos melhor sua trajetória profissional 
                e compartilharmos mais detalhes sobre a posição.
              </p>
              
              <div class="details-card">
                <h3>📋 Detalhes da Entrevista</h3>
                
                <div class="detail-row">
                  <span class="detail-icon">🎯</span>
                  <span class="detail-label">Tipo:</span>
                  <span class="detail-value">${interviewType}</span>
                </div>
                
                <div class="detail-row">
                  <span class="detail-icon">📅</span>
                  <span class="detail-label">Data:</span>
                  <span class="detail-value">${new Date(date).toLocaleDateString('pt-BR', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}</span>
                </div>
                
                <div class="detail-row">
                  <span class="detail-icon">⏰</span>
                  <span class="detail-label">Horário:</span>
                  <span class="detail-value">${time} (horário de Brasília)</span>
                </div>
                
                <div class="detail-row">
                  <span class="detail-icon">⏱️</span>
                  <span class="detail-label">Duração:</span>
                  <span class="detail-value">${duration || 60} minutos</span>
                </div>
                
                ${location ? `
                <div class="detail-row">
                  <span class="detail-icon">📍</span>
                  <span class="detail-label">Local:</span>
                  <span class="detail-value">${location}</span>
                </div>
                ` : ''}
                
                ${meetingLink ? `
                <div class="detail-row">
                  <span class="detail-icon">🔗</span>
                  <span class="detail-label">Link:</span>
                  <span class="detail-value"><a href="${meetingLink}">${meetingLink}</a></span>
                </div>
                ` : ''}
              </div>
              
              ${notes ? `
              <div class="notes-box">
                <div class="notes-title">📝 Observações Importantes</div>
                <div style="color: #742a2a; font-size: 14px;">${notes.replace(/\n/g, '<br>')}</div>
              </div>
              ` : ''}
              
              <div class="cta-section">
                <div class="cta-title">📎 Adicione esta entrevista à sua agenda</div>
                <p style="color: #718096; font-size: 14px; margin-bottom: 20px;">
                  Clique no arquivo <strong>entrevista.ics</strong> anexado a este email
                </p>
                ${meetingLink ? `
                <a href="${meetingLink}" class="button">🔗 Acessar Link da Reunião</a>
                ` : ''}
              </div>
              
              <div class="info-box">
                <div class="info-box-title">💡 Como confirmar sua presença:</div>
                <ul class="info-list">
                  <li><strong>Abra o arquivo anexado</strong> "entrevista.ics" - será reconhecido automaticamente pelo seu calendário</li>
                  <li><strong>Clique em "Aceitar"</strong> para confirmar e adicionar à sua agenda</li>
                  <li><strong>Configure um lembrete</strong> para não perder o horário</li>
                  <li>Em caso de dúvidas, <strong>responda este email</strong> o quanto antes</li>
                </ul>
              </div>
              
              <div class="divider"></div>
              
              <div class="info-box" style="background: #fef5e7; border-color: #f39c12;">
                <div style="font-weight: 600; color: #7d5a0a; margin-bottom: 10px;">✨ Prepare-se para a entrevista:</div>
                <ul style="margin: 0; padding-left: 20px; color: #7d5a0a;">
                  <li style="margin: 8px 0; font-size: 14px;">Tenha em mãos seu currículo atualizado</li>
                  <li style="margin: 8px 0; font-size: 14px;">Revise sua experiência profissional e principais conquistas</li>
                  <li style="margin: 8px 0; font-size: 14px;">Prepare perguntas sobre a vaga e a empresa</li>
                  <li style="margin: 8px 0; font-size: 14px;">Teste sua conexão e equipamento com antecedência</li>
                  <li style="margin: 8px 0; font-size: 14px;">Escolha um ambiente tranquilo e profissional</li>
                </ul>
              </div>
              
              <p style="margin-top: 35px; font-size: 15px; color: #4a5568;">
                Estamos ansiosos para conhecê-lo(a) melhor e discutir como você pode contribuir 
                para o sucesso da nossa equipe.
              </p>
              
              <p style="margin-top: 30px; font-size: 15px; color: #2d3748;">
                <strong>Atenciosamente,</strong><br>
                <span style="color: #667eea; font-weight: 600; font-size: 16px;">Equipe de Recrutamento</span><br>
                <span style="color: #718096;">Qaracter do Brasil</span>
              </p>
            </div>
            
            <div class="footer">
              <div class="footer-brand">Qaracter do Brasil</div>
              <p style="margin: 10px 0;">Este é um email automático gerado pelo Qaracter Talent Flow ATS.</p>
              <p style="margin: 5px 0; color: #a0aec0;">© ${new Date().getFullYear()} Qaracter do Brasil. Todos os direitos reservados.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
    
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Qaracter Recrutamento <onboarding@resend.dev>',
        to: recipientEmail,
        subject: `📅 Convite para Entrevista - ${jobTitle}`,
        html: emailHTML,
        attachments: [
          {
            filename: 'entrevista.ics',
            content: icsBase64,
            type: 'text/calendar'
          }
        ]
      }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      console.error('[SEND-INTERVIEW] ❌ Resend API error:', error);
      throw new Error(`Erro ao enviar email: ${JSON.stringify(error)}`);
    }

    const result = await response.json();
    console.log('[SEND-INTERVIEW] ✅ Email enviado com sucesso! ID:', result.id);
    
    return c.json({ 
      success: true,
      message: `Convite de entrevista enviado para ${candidateEmail}`,
      emailId: result.id
    });
  } catch (error: any) {
    console.error('[SEND-INTERVIEW] ❌ Error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// ========================================
// RESUME UPLOAD ENDPOINT
// ========================================

// Test endpoint
app.get('/make-server-30115ddd/test-upload', async (c) => {
  return c.json({ success: true, message: 'Upload endpoint is working!' });
});

// Upload resume and extract data (simplified - just saves file)
app.post('/make-server-30115ddd/upload-resume', async (c) => {
  console.log('[UPLOAD-RESUME] 📤 ========== REQUEST RECEIVED ==========');
  
  let formData;
  let file;
  
  try {
    console.log('[UPLOAD-RESUME] 📤 Parsing form data...');
    formData = await c.req.formData();
    console.log('[UPLOAD-RESUME] ✅ Form data parsed');
    
    file = formData.get('resume');
    console.log('[UPLOAD-RESUME] 📄 File extracted from form:', file ? 'YES' : 'NO');
    
    console.log('[UPLOAD-RESUME] 📄 File received:', file ? 'yes' : 'no');
    
    if (!file || !(file instanceof File)) {
      console.error('[UPLOAD-RESUME] ❌ No file in request');
      return c.json({ error: 'Arquivo não encontrado na requisição' }, 400);
    }
    
    console.log('[UPLOAD-RESUME] 📄 File details:', {
      name: file.name,
      type: file.type,
      size: file.size
    });
    
    // Validar tipo
    const validTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    if (!validTypes.includes(file.type)) {
      console.error('[UPLOAD-RESUME] ❌ Invalid file type:', file.type);
      return c.json({ error: 'Tipo de arquivo inválido. Use PDF ou DOC/DOCX.' }, 400);
    }
    
    // Validar tamanho (10MB)
    if (file.size > 10 * 1024 * 1024) {
      console.error('[UPLOAD-RESUME] ❌ File too large:', file.size);
      return c.json({ error: 'Arquivo muito grande. Tamanho máximo: 10MB' }, 400);
    }
    
    // Gerar nome único para o arquivo
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 8);
    const extension = file.name.split('.').pop();
    const fileName = `resume-${timestamp}-${randomString}.${extension}`;
    
    console.log('[UPLOAD-RESUME] 💾 Generated filename:', fileName);
    
    // Salvar arquivo no Supabase Storage
    const bucketName = 'make-30115ddd-resumes';
    
    // Verificar/criar bucket
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
    
    if (!bucketExists) {
      console.log('[UPLOAD-RESUME] 📦 Creating bucket:', bucketName);
      const { error: createError } = await supabase.storage.createBucket(bucketName, {
        public: false,
      });
      
      if (createError) {
        console.error('[UPLOAD-RESUME] ❌ Error creating bucket:', createError);
        throw new Error('Erro ao criar bucket de armazenamento');
      }
    }
    
    // Converter File para ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    
    console.log('[UPLOAD-RESUME] ⬆️ Uploading to Supabase Storage...');
    
    // Upload para o Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(fileName, uint8Array, {
        contentType: file.type,
        upsert: false,
      });
    
    if (uploadError) {
      console.error('[UPLOAD-RESUME] ❌ Upload error:', uploadError);
      throw new Error('Erro ao fazer upload do arquivo: ' + uploadError.message);
    }
    
    console.log('[UPLOAD-RESUME] ✅ File uploaded successfully:', uploadData.path);
    
    // Gerar URL assinada (válida por 1 ano)
    const { data: signedUrlData, error: signedUrlError } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(fileName, 60 * 60 * 24 * 365);
    
    if (signedUrlError) {
      console.error('[UPLOAD-RESUME] ❌ Error generating signed URL:', signedUrlError);
      throw new Error('Erro ao gerar URL do arquivo');
    }
    
    const resumeUrl = signedUrlData.signedUrl;
    console.log('[UPLOAD-RESUME] 🔗 Signed URL generated');
    
    // ========================================
    // EXTRAÇÃO DE DADOS DO CV (Básica com Regex)
    // ========================================
    
    console.log('[UPLOAD-RESUME] 🔍 Starting data extraction...');
    
    let extractedData: any = null;
    let extractedText = ''; // 🔍 Para debug
    
    try {
      // ========== USAR PDF.JS PARA EXTRAIR TEXTO CORRETAMENTE ==========
      let text = '';
      
      // Verificar se é PDF
      if (file.type === 'application/pdf') {
        console.log('[UPLOAD-RESUME] 📄 Using PDF.js to extract text from PDF...');
        
        try {
          // Carregar PDF com PDF.js
          const loadingTask = pdfjs.getDocument({ data: uint8Array });
          const pdfDocument = await loadingTask.promise;
          
          console.log('[UPLOAD-RESUME] 📑 PDF loaded, pages:', pdfDocument.numPages);
          
          // Extrair texto de todas as páginas (máximo 5 páginas para performance)
          const maxPages = Math.min(pdfDocument.numPages, 5);
          const textParts: string[] = [];
          
          for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
            const page = await pdfDocument.getPage(pageNum);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => item.str).join(' ');
            textParts.push(pageText);
            console.log(`[UPLOAD-RESUME] 📄 Page ${pageNum} extracted, chars: ${pageText.length}`);
          }
          
          text = textParts.join('\n');
          console.log('[UPLOAD-RESUME] ✅ PDF text extracted successfully, total chars:', text.length);
          console.log('[UPLOAD-RESUME] 🔍 Text preview (first 500 chars):', text.substring(0, 500));
          console.log('[UPLOAD-RESUME] 🔍 Text preview (chars 500-1000):', text.substring(500, 1000));
          console.log('[UPLOAD-RESUME] 🔍 Last 300 chars:', text.substring(text.length - 300));
          
        } catch (pdfError: any) {
          console.error('[UPLOAD-RESUME] ⚠️ PDF.js extraction failed:', pdfError.message);
          // Fallback para decodificação simples (não vai funcionar para PDFs comprimidos)
          const decoder = new TextDecoder('utf-8', { fatal: false });
          text = decoder.decode(uint8Array);
          console.log('[UPLOAD-RESUME] ⚠️ Using fallback text extraction');
        }
      } else {
        // Para arquivos DOC/DOCX, usar decodificação simples
        const decoder = new TextDecoder('utf-8', { fatal: false });
        text = decoder.decode(uint8Array);
        console.log('[UPLOAD-RESUME] 📄 Text extracted (non-PDF), chars:', text.length);
      }
      
      // 🔍 Salvar texto para debug na resposta
      extractedText = text;
      
      // EXTRAÇÃO INLINE DE DADOS
      const extractedInfo: any = {};
      
      // 🚨 DEBUG: Mostrar todo o texto extraído para análise
      console.log('[UPLOAD-RESUME] 🚨 ========== FULL TEXT DUMP (first 2000 chars) ==========');
      console.log(text.substring(0, 2000));
      console.log('[UPLOAD-RESUME] 🔍 Text preview (first 500 chars):', text.substring(0, 500));
      console.log('[UPLOAD-RESUME] 🔍 Text preview (chars 500-1000):', text.substring(500, 1000));
      console.log('[UPLOAD-RESUME] 🔍 Last 300 chars:', text.substring(text.length - 300));
      
      // 🔍 DEBUG: Encontrar TODAS as seções em CAPS
      const capsSecRegex = /\n\s*([A-Z][A-Z\s&]{5,40})\s*\n/g;
      const capsSections = [];
      let match;
      while ((match = capsSecRegex.exec(text)) !== null) {
        capsSections.push(match[1].trim());
      }
      console.log('[UPLOAD-RESUME] 🔍 All CAPS sections found:', capsSections);
      
      console.log('[UPLOAD-RESUME] 🚨 ========== END FULL TEXT DUMP ==========');
      
      // 1. Email
      console.log('[UPLOAD-RESUME] 🔍 Searching for email...');
      const emailRegex = /([a-zA-Z0-9._+-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi;
      const emailMatches = text.match(emailRegex);
      console.log('[UPLOAD-RESUME] 📧 Email matches found:', emailMatches?.length || 0);
      if (emailMatches && emailMatches.length > 0) {
        extractedInfo.email = emailMatches[0].toLowerCase();
        console.log('[UPLOAD-RESUME] ✅ Email:', extractedInfo.email);
      } else {
        console.log('[UPLOAD-RESUME] ❌ No email found');
      }
      
      // 2. Telefone
      console.log('[UPLOAD-RESUME] 🔍 Searching for phone...');
      // 🔧 FIX: Aceitar espaços antes/depois de hífens e parênteses
      const phoneRegex = /(?:\+?\s?55\s?)?(?:\(?\s?\d{2}\s?\)?\s?)?\d{4,5}\s?[-\s]?\s?\d{4}/g;
      const phoneMatches = text.match(phoneRegex);
      console.log('[UPLOAD-RESUME] 📱 Phone matches found:', phoneMatches?.length || 0);
      if (phoneMatches && phoneMatches.length > 0) {
        console.log('[UPLOAD-RESUME] 📱 All phone matches:', phoneMatches);
        const validPhone = phoneMatches.find(p => p.replace(/\D/g, '').length >= 10);
        if (validPhone) {
          extractedInfo.phone = validPhone.trim().replace(/\s+/g, ' '); // Manter formatação original
          console.log('[UPLOAD-RESUME] ✅ Phone:', extractedInfo.phone);
        } else {
          console.log('[UPLOAD-RESUME] ❌ No valid phone (10+ digits) found');
        }
      } else {
        console.log('[UPLOAD-RESUME] ❌ No phone found');
      }
      
      // 3. LinkedIn
      console.log('[UPLOAD-RESUME] 🔍 Searching for LinkedIn...');
      
      // 🔧 FIX: Melhor captura de LinkedIn (incluindo URLs quebradas em linhas)
      // Remove espaços e quebras de linha do texto para capturar URLs quebradas
      const textOneLine = text.replace(/\s+/g, ' ');
      
      // Debug: Mostrar trecho do texto com LinkedIn
      const linkedinIndex = textOneLine.indexOf('linkedin.com');
      if (linkedinIndex !== -1) {
        console.log('[UPLOAD-RESUME] 🔍 LinkedIn context:', textOneLine.substring(linkedinIndex - 20, linkedinIndex + 100));
      }
      
      // 🔧 FIX: Capturar LinkedIn até a barra final (incluindo hífens com espaços)
      const linkedinPatterns = [
        /(?:https?:\/\/)?(?:www\.)?(?:br\.)?linkedin\.com\/in\/([a-zA-Z0-9\-]+(?:\/)?)/gi,
        /linkedin\.com\/in\/([a-zA-Z0-9\-]+(?:\/)?)/gi,
        /linkedin:\s*([a-zA-Z0-9\-]+)/gi
      ];
      
      for (const pattern of linkedinPatterns) {
        const matches = textOneLine.match(pattern);
        if (matches && matches.length > 0) {
          console.log('[UPLOAD-RESUME] 💼 LinkedIn match found:', matches[0]);
          let linkedinUrl = matches[0];
          if (!linkedinUrl.startsWith('http')) {
            if (linkedinUrl.includes('linkedin.com')) {
              // 🐛 FIX: Evitar duplicar "www."
              const cleanUrl = linkedinUrl.replace(/^(www\.)?/, '');
              linkedinUrl = 'https://www.' + cleanUrl;
            } else {
              const username = linkedinUrl.replace(/linkedin:?\s*/gi, '');
              linkedinUrl = `https://www.linkedin.com/in/${username}`;
            }
          }
          // 🔧 FIX: Usar "linkedin" (minúsculo) para compatibilidade com frontend
          extractedInfo.linkedin = linkedinUrl;
          console.log('[UPLOAD-RESUME] ✅ LinkedIn:', extractedInfo.linkedin);
          break;
        }
      }
      if (!extractedInfo.linkedin) {
        console.log('[UPLOAD-RESUME] ❌ No LinkedIn found');
      }
      
      // 4. Nome - COM FILTRO DE METADADOS PDF
      console.log('[UPLOAD-RESUME] 🔍 Searching for name...');
      const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      console.log('[UPLOAD-RESUME] 📊 Total lines extracted:', lines.length);
      
      // DEBUG: Ver primeiras linhas extraídas
      console.log('[UPLOAD-RESUME] 📝 First 30 lines for name extraction:');
      lines.slice(0, 30).forEach((line, idx) => {
        console.log(`  [${idx}]: "${line.substring(0, 100)}"`);
      });
      
      // Helper: Extrai nome de uma linha (até encontrar números/símbolos)
      const extractNameFromLine = (line: string): string | null => {
        // Se a linha tem números ou símbolos, pegar só a parte antes deles
        const match = line.match(/^([A-Za-zÀ-ÿ\s]+?)(?:\s*[-–—]\s*|\d|$)/);
        if (match && match[1]) {
          let name = match[1].trim();
          let words = name.split(/\s+/);
          
          // Filtrar palavras que NÃO são parte de um nome (nacionalidade, estado civil, etc)
          const notNameWords = ['brasileiro', 'brasileira', 'solteiro', 'solteira', 'casado', 'casada', 'divorciado', 'divorciada', 'viúvo', 'viúva'];
          words = words.filter(w => !notNameWords.includes(w.toLowerCase()));
          
          // Pegar no máximo as primeiras 3-4 palavras (padrão brasileiro: Nome + 1-2 sobrenomes)
          if (words.length > 4) {
            words = words.slice(0, 3);
          }
          
          name = words.join(' ');
          
          // Validar: 2-4 palavras, 5-60 chars
          if (words.length >= 2 && words.length <= 4 && name.length >= 5 && name.length <= 60) {
            return name;
          }
        }
        return null;
      };
      
      const isPdfMetadata = (line: string) => {
        return line.startsWith('/') || 
               line.includes('<<') || line.includes('>>') ||
               line.match(/^\d+\s+\d+\s+obj/) ||
               line.includes('endobj') ||
               line.toLowerCase().includes('currículo') ||
               line.toLowerCase().includes('curriculum') ||
               line.toLowerCase().includes('resume') ||
               line.toLowerCase().includes('página') ||
               line.length < 3;
      };
      
      for (let i = 0; i < Math.min(30, lines.length); i++) {
        const line = lines[i];
        const lowerLine = line.toLowerCase();
        
        // 🔧 FIX: PRIORIDADE 1 - Se é a primeira linha e tem nome em CAPS (ex: "WALKER VIANA  DevOps Engineer")
        if (i === 0 && !extractedInfo.name) {
          // Pegar parte antes de símbolos ou lowercase sequence
          const namePart = line.split(/\s{2,}|[|&–—•]|\s+[a-z]{3,}/)[0].trim();
          const words = namePart.split(/\s+/);
          const allCaps = words.every(w => w === w.toUpperCase() && /[A-Z]/.test(w));
          const hasMultipleWords = words.length >= 2 && words.length <= 5;
          
          if (allCaps && hasMultipleWords && namePart.length >= 5 && namePart.length <= 60) {
            extractedInfo.name = namePart;
            console.log(`[UPLOAD-RESUME] ✅ Name (first line CAPS): "${extractedInfo.name}"`);
            break;
          }
        }
        
        // NOVA LÓGICA: Tentar extrair nome de linhas longas ANTES de rejeitar
        // Isso pega casos como "Eduardo Batista Quaresma - 28/12/1974 - ..."
        if (line.length > 60 && !extractedInfo.name) {
          const extractedName = extractNameFromLine(line);
          if (extractedName) {
            extractedInfo.name = extractedName;
            console.log(`[UPLOAD-RESUME] ✅ Name (extracted from long line ${i}): "${extractedName}"`);
            break;
          }
        }
        
        if (isPdfMetadata(line)) {
          console.log(`[UPLOAD-RESUME] ⏭️ Skipping line ${i} (metadata): "${line.substring(0, 60)}"`);
          continue;
        }
        
        const nameKeywords = ['nome completo:', 'nome:', 'name:', 'candidato:'];
        for (const keyword of nameKeywords) {
          if (lowerLine.includes(keyword)) {
            const afterKeyword = line.substring(lowerLine.indexOf(keyword) + keyword.length).trim();
            if (afterKeyword.length >= 3 && afterKeyword.length < 60 && !isPdfMetadata(afterKeyword)) {
              extractedInfo.name = afterKeyword;
              console.log('[UPLOAD-RESUME] ✅ Name (keyword):', extractedInfo.name);
              break;
            }
          }
        }
        
        if (extractedInfo.name) break;
        
        if (line.length >= 5) {
          // 🔧 FIX: Primeiro tentar extrair nome da linha mesmo que tenha símbolos (ex: "Raphael Peleje | DevOps")
          const namePart = line.split(/\s*[|–—•]\s*/)[0].trim(); // Pegar parte antes de |, –, —, •
          
          if (namePart.length >= 5 && namePart.length <= 60) {
            const words = namePart.split(/\s+/);
            const hasMultipleWords = words.length >= 2 && words.length <= 6;
            const hasCapitals = /[A-Z]/.test(namePart);
            const noEmail = !namePart.includes('@');
            const noUrl = !namePart.includes('http') && !namePart.includes('www.');
            const noSpecialChars = !namePart.match(/[<>\/\\{}[\]()]/);
            const mostlyLetters = (namePart.match(/[a-zA-Z]/g) || []).length > namePart.length * 0.7;
            
            console.log(`[UPLOAD-RESUME] 🔍 Testing line ${i}: "${namePart}" - words=${words.length}, capitals=${hasCapitals}, email=${!noEmail}, url=${!noUrl}, specialChars=${!noSpecialChars}, letters=${mostlyLetters}`);
            
            if (hasMultipleWords && hasCapitals && noEmail && noUrl && noSpecialChars && mostlyLetters) {
              extractedInfo.name = namePart;
              console.log('[UPLOAD-RESUME] ✅ Name (heuristic):', extractedInfo.name);
              break;
            }
          }
        }
      }
      
      // Dividir nome completo em nome e sobrenome
      if (extractedInfo.name && extractedInfo.name.includes(' ')) {
        const nameParts = extractedInfo.name.trim().split(/\s+/);
        if (nameParts.length >= 2) {
          extractedInfo.firstName = nameParts[0];
          extractedInfo.lastName = nameParts.slice(1).join(' ');
          console.log('[UPLOAD-RESUME] 📝 Split name:', {
            firstName: extractedInfo.firstName,
            lastName: extractedInfo.lastName
          });
          // Remover campo 'name' pois temos firstName e lastName
          delete extractedInfo.name;
        }
      }
      
      // 5. Resumo Profissional
      console.log('[UPLOAD-RESUME] 🔍 Extracting summary...');
      
      // 🔧 NOVA ABORDAGEM: Buscar "PROFESSIONAL SUMMARY" e pegar texto até próxima seção em CAPS
      const summaryIndex = text.search(/PROFESSIONAL\s+SUMMARY/i);
      if (summaryIndex !== -1) {
        console.log('[UPLOAD-RESUME] 🎯 Found "PROFESSIONAL SUMMARY" at index:', summaryIndex);
        
        // Pegar texto após "PROFESSIONAL SUMMARY" (pular o título)
        let afterSummary = text.substring(summaryIndex).replace(/PROFESSIONAL\s+SUMMARY[\s:]*/i, '').trim();
        
        // Encontrar próxima seção em CAPS (TECHNICAL, EXPERIENCE, EDUCATION, etc)
        const nextSectionMatch = afterSummary.match(/\n\s*(TECHNICAL\s+SKILLS|PROFESSIONAL\s+EXPERIENCE|EXPERIENCE|EDUCATION|SKILLS|HABILIDADES)/i);
        
        if (nextSectionMatch && nextSectionMatch.index) {
          const summaryText = afterSummary.substring(0, nextSectionMatch.index).trim().replace(/\s+/g, ' ');
          if (summaryText.length >= 50 && summaryText.length <= 1500) {
            extractedInfo.summary = summaryText;
            console.log('[UPLOAD-RESUME] ✅ Summary extracted (length):', extractedInfo.summary.length);
            console.log('[UPLOAD-RESUME] 📝 Summary preview:', extractedInfo.summary.substring(0, 150) + '...');
          } else {
            console.log('[UPLOAD-RESUME] ⚠️ Summary found but length invalid:', summaryText.length);
          }
        } else {
          // Se não encontrou próxima seção, pegar os primeiros 500 chars
          const summaryText = afterSummary.substring(0, 500).trim().replace(/\s+/g, ' ');
          if (summaryText.length >= 50) {
            extractedInfo.summary = summaryText;
            console.log('[UPLOAD-RESUME] ✅ Summary extracted (no next section, length):', extractedInfo.summary.length);
          }
        }
      } else {
        console.log('[UPLOAD-RESUME] ❌ "PROFESSIONAL SUMMARY" not found in text');
      }
      
      if (!extractedInfo.summary) {
        console.log('[UPLOAD-RESUME] ❌ No summary extracted');
      }
      
      // 6. Experiências Profissionais
      console.log('[UPLOAD-RESUME] 🔍 Extracting experience...');
      
      // 🔧 NOVA ABORDAGEM: Buscar "PROFESSIONAL EXPERIENCE" e pegar texto até próxima seção
      const expIndex = text.search(/PROFESSIONAL\s+EXPERIENCE/i);
      if (expIndex !== -1) {
        console.log('[UPLOAD-RESUME] 🎯 Found "PROFESSIONAL EXPERIENCE" at index:', expIndex);
        
        // Pegar texto após "PROFESSIONAL EXPERIENCE"
        let afterExp = text.substring(expIndex).replace(/PROFESSIONAL\s+EXPERIENCE[\s:]*/i, '').trim();
        
        // Encontrar próxima seção em CAPS
        const nextSectionMatch = afterExp.match(/\n\s*(EDUCATION|FORMAÇÃO|ACADEMIC|CERTIFICATIONS|CERTIFICAÇÕES|LANGUAGES|IDIOMAS)/i);
        
        if (nextSectionMatch && nextSectionMatch.index) {
          const expText = afterExp.substring(0, nextSectionMatch.index).trim().replace(/\s+/g, ' ');
          if (expText.length >= 100 && expText.length <= 5000) {
            extractedInfo.experience = expText;
            console.log('[UPLOAD-RESUME] ✅ Experience extracted (length):', extractedInfo.experience.length);
            console.log('[UPLOAD-RESUME] 📝 Experience preview:', extractedInfo.experience.substring(0, 200) + '...');
          } else {
            console.log('[UPLOAD-RESUME] ⚠️ Experience found but length invalid:', expText.length);
          }
        } else {
          // Se não encontrou próxima seção, pegar os primeiros 2000 chars
          const expText = afterExp.substring(0, 2000).trim().replace(/\s+/g, ' ');
          if (expText.length >= 100) {
            extractedInfo.experience = expText;
            console.log('[UPLOAD-RESUME] ✅ Experience extracted (no next section, length):', extractedInfo.experience.length);
          }
        }
      } else {
        console.log('[UPLOAD-RESUME] ❌ "PROFESSIONAL EXPERIENCE" not found in text');
      }
      
      if (!extractedInfo.experience) {
        console.log('[UPLOAD-RESUME] ❌ No experience extracted');
      }
      
      extractedData = Object.keys(extractedInfo).length > 0 ? extractedInfo : null;
      
      if (extractedData) {
        console.log('[UPLOAD-RESUME] ✅ Data extracted:', JSON.stringify(extractedData, null, 2));
      } else {
        console.log('[UPLOAD-RESUME] ⚠️ No data could be extracted');
      }
      
    } catch (extractError: any) {
      console.error('[UPLOAD-RESUME] ⚠️ Error during extraction:', extractError.message);
      // Não falhar o upload por erro de extração
    }
    
    console.log('[UPLOAD-RESUME] ✅ Upload completed successfully');
    
    return c.json({
      success: true,
      resumeUrl,
      resumeName: file.name,
      message: 'Currículo enviado com sucesso',
      extractedData: extractedData,
      _debug: {
        textLength: extractedText.length,
        textPreview: extractedText.substring(0, 1500),
        linesCount: extractedText.split('\n').filter(l => l.trim()).length
      }
    });
  } catch (error: any) {
    console.error('[UPLOAD-RESUME] ❌ ========== ERROR ==========');
    console.error('[UPLOAD-RESUME] ❌ Error name:', error.name);
    console.error('[UPLOAD-RESUME] ❌ Error message:', error.message);
    console.error('[UPLOAD-RESUME] ❌ Error stack:', error.stack);
    console.error('[UPLOAD-RESUME] ❌ Full error:', JSON.stringify(error, null, 2));
    
    return c.json({ 
      success: false,
      error: error.message || 'Erro ao processar currículo',
      details: error.stack
    }, 500);
  }
});

// 🔹 Rota para importar dados do LinkedIn
app.post('/make-server-30115ddd/import-linkedin', async (c) => {
  try {
    console.log('[LINKEDIN-IMPORT] 🔵 ========== IMPORT STARTED ==========');
    
    const body = await c.req.json();
    const { url } = body;
    
    if (!url) {
      return c.json({
        success: false,
        error: 'URL do LinkedIn é obrigatória'
      }, 400);
    }
    
    console.log('[LINKEDIN-IMPORT] URL received:', url);
    
    // Validar formato da URL do LinkedIn
    if (!url.includes('linkedin.com/in/')) {
      return c.json({
        success: false,
        error: 'URL inválida. Use o formato: https://linkedin.com/in/nome-pessoa'
      }, 400);
    }
    
    // ⚠️ IMPORTANTE: LinkedIn bloqueia scraping automático (erro 999)
    // Por isso, vamos extrair o nome da própria URL e apenas salvar a URL
    
    let extractedData: any = {
      linkedin: url
    };
    
    try {
      // Tentar extrair nome do slug da URL
      // Exemplo: https://linkedin.com/in/joao-silva-123abc -> "joao silva"
      const urlMatch = url.match(/linkedin\.com\/in\/([^\/\?]+)/i);
      if (urlMatch && urlMatch[1]) {
        let slug = urlMatch[1];
        
        // Remover números e caracteres especiais do final
        slug = slug.replace(/-[0-9a-z]+$/i, '');
        
        // Substituir hífens por espaços
        let nameFromUrl = slug.replace(/-/g, ' ');
        
        // Capitalizar primeira letra de cada palavra
        nameFromUrl = nameFromUrl.split(' ')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join(' ');
        
        console.log('[LINKEDIN-IMPORT] Name extracted from URL:', nameFromUrl);
        
        // Dividir em nome e sobrenome
        const nameParts = nameFromUrl.split(/\s+/);
        if (nameParts.length >= 2) {
          extractedData.firstName = nameParts[0];
          extractedData.lastName = nameParts.slice(1).join(' ');
          extractedData.name = nameFromUrl;
        }
      }
      
      console.log('[LINKEDIN-IMPORT] ✅ Extraction completed:', JSON.stringify(extractedData, null, 2));
      
    } catch (extractError: any) {
      console.error('[LINKEDIN-IMPORT] ⚠️ Error during URL parsing:', extractError.message);
    }
    
    // Sempre retornar sucesso, mas com aviso
    return c.json({
      success: true,
      extractedData,
      warnings: [
        '⚠️ LinkedIn bloqueia extração automática de dados',
        'URL do LinkedIn foi salva',
        extractedData.name ? `Nome extraído da URL: ${extractedData.name}` : 'Complete o nome manualmente',
        'Por favor, preencha os demais campos manualmente'
      ],
      message: 'URL do LinkedIn salva com sucesso'
    });
    
  } catch (error: any) {
    console.error('[LINKEDIN-IMPORT] ❌ ========== ERROR ==========');
    console.error('[LINKEDIN-IMPORT] ❌ Error:', error.message);
    
    return c.json({
      success: false,
      error: error.message || 'Erro ao importar dados do LinkedIn'
    }, 500);
  }
});

// ========================================
// LINKEDIN SCRAPING ENDPOINT (com Puppeteer)
// ========================================

app.post('/make-server-30115ddd/scrape-linkedin', async (c) => {
  console.log('[LINKEDIN-SCRAPE] 🚀 ========== REQUEST RECEIVED ==========');
  
  try {
    const { linkedInUrl } = await c.req.json();
    
    console.log('[LINKEDIN-SCRAPE] 🔗 LinkedIn URL:', linkedInUrl);
    
    if (!linkedInUrl || !linkedInUrl.includes('linkedin.com/in/')) {
      console.error('[LINKEDIN-SCRAPE] ❌ Invalid LinkedIn URL');
      return c.json({
        success: false,
        error: 'URL do LinkedIn inválida. Use o formato: https://linkedin.com/in/nome-sobrenome'
      }, 400);
    }
    
    // ⚠️ LIMITAÇÃO: Puppeteer NÃO funciona em Supabase Edge Functions
    // Motivo: Deno.statSync e operações de filesystem são bloqueadas por segurança
    // Alternativas: APIs pagas (ScrapingBee ~$49/mês, Bright Data, ProxyCrawl ~$29/mês)
    
    console.log('[LINKEDIN-SCRAPE] ℹ️ Edge Functions não suportam Puppeteer/Playwright');
    console.log('[LINKEDIN-SCRAPE] ℹ️ Usando parsing de URL (método compatível)');
    
    // Dados extraídos
    const extractedData: any = {
      linkedIn: linkedInUrl
    };
    
    // EXTRAIR NOME DA URL (único método que funciona sem scraping)
    try {
      const urlMatch = linkedInUrl.match(/linkedin\.com\/in\/([^\/\?]+)/i);
      if (urlMatch && urlMatch[1]) {
        let slug = urlMatch[1];
        
        // Remover números e caracteres especiais do final
        slug = slug.replace(/-[0-9a-z]+$/i, '');
        
        // Substituir hífens por espaços
        let nameFromUrl = slug.replace(/-/g, ' ');
        
        // Capitalizar primeira letra de cada palavra
        nameFromUrl = nameFromUrl.split(' ')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join(' ');
        
        console.log('[LINKEDIN-SCRAPE] 📝 Name extracted from URL:', nameFromUrl);
        
        // Dividir em nome e sobrenome
        const nameParts = nameFromUrl.split(/\s+/);
        if (nameParts.length >= 2) {
          extractedData.firstName = nameParts[0];
          extractedData.lastName = nameParts.slice(1).join(' ');
          extractedData.name = nameFromUrl;
        } else if (nameParts.length === 1) {
          extractedData.firstName = nameParts[0];
          extractedData.name = nameFromUrl;
        }
      }
      
      console.log('[LINKEDIN-SCRAPE] ✅ URL parsing completed:', JSON.stringify(extractedData, null, 2));
      
    } catch (extractError: any) {
      console.error('[LINKEDIN-SCRAPE] ⚠️ URL parsing failed:', extractError.message);
    }
    
    // Retornar dados + orientação para uso do modal assistido
    return c.json({
      success: true,
      extractedData,
      limitedExtraction: true,
      method: 'url-parsing',
      warnings: [
        '⚠️ Scraping automático não disponível em Edge Functions (limitações de segurança)',
        'URL do LinkedIn foi salva e nome foi extraído da URL',
        '💡 Use o "Modal de Importação Assistida" para copiar e colar informações do perfil',
        '🚀 Alternativa: APIs pagas de scraping (ScrapingBee, Bright Data) se precisar automação real'
      ],
      message: 'Nome extraído da URL. Use o modo assistido para mais dados.'
    })
    
  } catch (error: any) {
    console.error('[LINKEDIN-SCRAPE] ❌ ========== ERROR ==========');
    console.error('[LINKEDIN-SCRAPE] ❌ Error:', error.message);
    console.error('[LINKEDIN-SCRAPE] ❌ Stack:', error.stack);
    
    return c.json({
      success: false,
      error: error.message || 'Erro ao processar URL do LinkedIn'
    }, 500);
  }
});

// Start server
Deno.serve(app.fetch);