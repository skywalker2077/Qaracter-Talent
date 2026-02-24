export interface User {
  id: string;
  email: string;
  name: string;
}

// 🔗 Tipo combinado para usar nas views (combina dados do candidato + aplicação)
export interface CandidateWithApplication extends Candidate {
  applicationId: string; // ID da aplicação específica
  jobId: string;
  source?: 'hunting' | 'linkedin' | 'indicacao';
  stage: CandidateStage;
  expectedSalary?: number;
  agreedSalary?: number;
  notes?: string;
  history: StageHistory[];
  scores?: ScoreCard;
  applications?: CandidateApplication[]; // Todas as aplicações do candidato
}

export interface Job {
  id: string;
  title: string;
  seniority: 'junior' | 'pleno' | 'senior';
  client: string;
  description: string;
  requirements: string[];
  salaryRange: {
    min: number;
    max: number;
    currency: string;
  };
  workModel: 'remote' | 'hybrid' | 'onsite';
  status: 'draft' | 'active' | 'paused' | 'closed';
  customStages?: CandidateStage[]; // Etapas customizadas para esta vaga
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// 👤 Candidato - Dados pessoais (pode participar de múltiplas vagas)
export interface Candidate {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone: string;
  linkedIn?: string;
  avatarUrl?: string; // URL da foto do candidato
  currentRole?: string; // Cargo atual do candidato
  currentCompany?: string; // Empresa atual do candidato
  summary?: string; // 📝 Resumo profissional do candidato
  experience?: string; // 💼 Experiências profissionais do candidato
  resumeUrl?: string;
  resumeName?: string;
  createdAt: string;
  updatedAt: string;
}

// 📋 Aplicação/Participação do Candidato em uma Vaga específica
export interface CandidateApplication {
  id: string;
  candidateId: string; // Referência ao candidato
  jobId: string; // Referência à vaga
  source?: 'hunting' | 'linkedin' | 'indicacao'; // 🎯 Fonte do candidato para esta vaga
  stage: CandidateStage;
  expectedSalary?: number;
  agreedSalary?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  history: StageHistory[];
  scores?: ScoreCard;
}

export type CandidateStage = 
  | 'hunting'
  | 'approach'
  | 'screening'
  | 'technical'
  | 'manager_interview'
  | 'client_interview'
  | 'background_check'
  | 'offer'
  | 'approved'
  | 'rejected';

export interface StageHistory {
  stage: CandidateStage;
  timestamp: string;
  by: string;
  action?: 'approved' | 'rejected'; // Ação tomada nesta etapa
  notes?: string; // Notas gerais (campo antigo, mantido por compatibilidade)
  observations?: string; // Observações da aprovação/reprovação
}

export interface ScoreCard {
  technical: number;
  cultural: number;
  communication: number;
  experience: number;
  overall: number;
  notes: string;
}

export interface Feedback {
  id: string;
  candidateId: string;
  stage: CandidateStage;
  rating: number;
  comments: string;
  createdBy: string;
  createdAt: string;
}

// 📅 Entrevista agendada
export interface Interview {
  id: string;
  candidateId: string;
  applicationId: string;
  jobId: string;
  jobTitle: string;
  type: 'cultural' | 'technical' | 'manager';
  date: string; // Data no formato YYYY-MM-DD
  time: string; // Hora no formato HH:MM
  duration: number; // Duração em minutos
  location?: string;
  meetingLink?: string;
  notes?: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}