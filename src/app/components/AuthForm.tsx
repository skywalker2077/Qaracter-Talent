import { useState, useEffect } from 'react';
import { supabase, API_BASE_URL, publicAnonKey } from '@/lib/supabase';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Eye, EyeOff, CheckCircle2, XCircle, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import qaracterLogo from 'figma:asset/f048e4862ca088487e01f74ddc51fd03adf9b08f.png';

interface AuthFormProps {
  onAuthSuccess: () => void;
}

export function AuthForm({ onAuthSuccess }: AuthFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  
  // Login states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  
  // Signup states
  const [signupFirstName, setSignupFirstName] = useState('');
  const [signupLastName, setSignupLastName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  
  // Validation states
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [firstNameError, setFirstNameError] = useState('');
  const [lastNameError, setLastNameError] = useState('');
  
  // Password strength
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordStrengthLabel, setPasswordStrengthLabel] = useState('');

  // Email validation
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Password strength calculation
  const calculatePasswordStrength = (password: string): number => {
    let strength = 0;
    
    if (password.length >= 6) strength += 25;
    if (password.length >= 8) strength += 25;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength += 20;
    if (/\d/.test(password)) strength += 15;
    if (/[^a-zA-Z0-9]/.test(password)) strength += 15;
    
    return Math.min(strength, 100);
  };

  // Update password strength on change
  useEffect(() => {
    if (signupPassword) {
      const strength = calculatePasswordStrength(signupPassword);
      setPasswordStrength(strength);
      
      if (strength < 40) setPasswordStrengthLabel('Fraca');
      else if (strength < 70) setPasswordStrengthLabel('Média');
      else setPasswordStrengthLabel('Forte');
    } else {
      setPasswordStrength(0);
      setPasswordStrengthLabel('');
    }
  }, [signupPassword]);

  // Real-time validation for signup email
  useEffect(() => {
    if (signupEmail && !validateEmail(signupEmail)) {
      setEmailError('Email inválido');
    } else {
      setEmailError('');
    }
  }, [signupEmail]);

  // Real-time validation for password
  useEffect(() => {
    if (signupPassword && signupPassword.length < 6) {
      setPasswordError('Mínimo 6 caracteres');
    } else {
      setPasswordError('');
    }
  }, [signupPassword]);

  // Real-time validation for first name
  useEffect(() => {
    if (signupFirstName && signupFirstName.length < 2) {
      setFirstNameError('Nome muito curto');
    } else {
      setFirstNameError('');
    }
  }, [signupFirstName]);

  // Real-time validation for last name
  useEffect(() => {
    if (signupLastName && signupLastName.length < 2) {
      setLastNameError('Sobrenome muito curto');
    } else {
      setLastNameError('');
    }
  }, [signupLastName]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      console.log('Attempting login for:', loginEmail);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: loginPassword,
      });
      
      if (error) {
        console.error('Login error:', error);
        
        // Tratamento especial para erro de schema do database
        if (error.message.includes('Database error') || error.message.includes('querying schema')) {
          toast.error('⚠️ Sistema em configuração', {
            description: 'Por favor, use a aba "Cadastrar" para criar sua conta primeiro.',
            duration: 6000
          });
          setIsLoading(false);
          
          // Sugerir mudança para aba de cadastro
          setTimeout(() => {
            const signupTab = document.querySelector('[value="signup"]') as HTMLElement;
            if (signupTab) signupTab.click();
          }, 2000);
          return;
        }
        
        // If email not confirmed, use signup endpoint to fix the user
        if (error.message.includes('Email not confirmed')) {
          console.log('Email not confirmed. Attempting to delete and recreate user...');
          toast.info('Corrigindo conta não confirmada...');
          
          try {
            // First, delete the user
            console.log('[FIX] Step 1: Deleting problematic user...');
            const deleteResponse = await fetch(`${API_BASE_URL}/delete-user`, {
              method: 'POST',
              headers: { 
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ email: loginEmail }),
            });
            
            const deleteData = await deleteResponse.json();
            console.log('[FIX] Delete response:', deleteData);
            
            if (!deleteResponse.ok) {
              console.error('[FIX] Failed to delete user:', deleteData.error);
              toast.error(`Erro ao corrigir conta: ${deleteData.error || 'Erro desconhecido'}`);
              setIsLoading(false);
              return;
            }
            
            toast.info('Conta removida. Criando nova conta confirmada...');
            
            // Wait a bit for deletion to propagate
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Now recreate the user with signup
            console.log('[FIX] Step 2: Creating new confirmed user...');
            const signupResponse = await fetch(`${API_BASE_URL}/signup`, {
              method: 'POST',
              headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${publicAnonKey}`,
              },
              body: JSON.stringify({ 
                email: loginEmail,
                password: loginPassword,
                name: 'User'
              }),
            });
            
            console.log('[FIX] Signup response status:', signupResponse.status);
            
            const signupData = await signupResponse.json();
            console.log('[FIX] Signup response data:', signupData);
            
            if (!signupResponse.ok) {
              console.error('[FIX] Failed to recreate user:', signupData.error);
              toast.error(`Erro ao criar nova conta: ${signupData.error || 'Erro desconhecido'}`);
              setIsLoading(false);
              return;
            }
            
            toast.success('Conta corrigida! Fazendo login...');
            
            // Retry login after a delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            const { data: retryData, error: retryError } = await supabase.auth.signInWithPassword({
              email: loginEmail,
              password: loginPassword,
            });
            
            if (retryError) {
              console.error('[FIX] Retry login error:', retryError);
              toast.error('Erro ao fazer login após correção. Por favor, tente novamente.');
              setIsLoading(false);
              return;
            }
            
            console.log('[FIX] Login successful after fix for user:', retryData.user.email);
            toast.success('Login realizado com sucesso!');
            onAuthSuccess();
            return;
          } catch (fixError: any) {
            console.error('[FIX] Error fixing user:', fixError);
            toast.error('Erro ao corrigir conta. Entre em contato com o administrador.');
            setIsLoading(false);
            return;
          }
        }
        
        // Provide helpful error messages
        if (error.message.includes('Invalid login credentials')) {
          toast.error('❌ Email ou senha incorretos', {
            description: 'Verifique suas credenciais ou crie uma nova conta na aba "Cadastrar"',
            duration: 5000
          });
        } else if (error.message.includes('Email not confirmed')) {
          toast.error('Email não confirmado', {
            description: 'Sua conta precisa ser confirmada. Entre em contato com o administrador.',
            duration: 5000
          });
        } else {
          toast.error('Erro ao fazer login', {
            description: error.message,
            duration: 5000
          });
        }
        
        setIsLoading(false);
        return;
      }
      
      console.log('Login successful for user:', data.user.email);
      console.log('Session data:', {
        hasSession: !!data.session,
        hasAccessToken: !!data.session?.access_token,
        tokenPreview: data.session?.access_token?.substring(0, 20) + '...'
      });
      
      // Wait for session to be persisted in localStorage
      console.log('Waiting for session to persist...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Verify session was persisted
      const { data: { session: verifySession } } = await supabase.auth.getSession();
      console.log('Session verification after login:', {
        hasSession: !!verifySession,
        hasAccessToken: !!verifySession?.access_token,
        tokenPreview: verifySession?.access_token?.substring(0, 20) + '...'
      });
      
      if (!verifySession?.access_token) {
        console.error('WARNING: Session not persisted after login!');
        console.error('Login data had session:', !!data.session);
        console.error('But getSession returned:', verifySession);
        toast.error('Erro ao salvar sessão. Tente novamente.');
        setIsLoading(false);
        return;
      }
      
      toast.success('Login realizado com sucesso!');
      onAuthSuccess();
    } catch (error: any) {
      console.error('Unexpected login error:', error);
      toast.error(error.message || 'Erro ao fazer login');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields before submitting
    if (!signupFirstName || signupFirstName.length < 2) {
      toast.error('Por favor, insira seu nome');
      return;
    }
    
    if (!signupLastName || signupLastName.length < 2) {
      toast.error('Por favor, insira seu sobrenome');
      return;
    }
    
    if (!signupEmail || !validateEmail(signupEmail)) {
      toast.error('Por favor, insira um email válido');
      return;
    }
    
    if (!signupPassword || signupPassword.length < 6) {
      toast.error('A senha deve ter no mínimo 6 caracteres');
      return;
    }
    
    setIsLoading(true);
    
    try {
      console.log('Creating user account...');
      
      // Try to create via backend first
      const response = await fetch(`${API_BASE_URL}/signup`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({
          email: signupEmail,
          password: signupPassword,
          name: `${signupFirstName} ${signupLastName}`,
        }),
      });
      
      console.log('Signup response status:', response.status);
      
      if (response.status === 401) {
        toast.error('Cadastro temporariamente indisponível. Entre em contato com o administrador.');
        setIsLoading(false);
        return;
      }
      
      const data = await response.json();
      console.log('Signup response data:', data);
      
      if (!response.ok) {
        console.error('Error during signup for email', signupEmail + ':', data.error);
        
        // If user already exists, try to login instead
        if (data.error?.includes('already been registered') || data.error?.includes('already exists')) {
          toast.info('Conta já existe. Tentando fazer login...');
          
          const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
            email: signupEmail,
            password: signupPassword,
          });
          
          if (loginError) {
            console.error('Login error for existing user:', loginError);
            
            if (loginError.message.includes('Email not confirmed')) {
              toast.info('Confirmando email...');
              
              try {
                const confirmResponse = await fetch(`${API_BASE_URL}/confirm-email`, {
                  method: 'POST',
                  headers: { 
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({ email: signupEmail }),
                });
                
                const confirmData = await confirmResponse.json();
                
                if (confirmResponse.ok) {
                  toast.success('Email confirmado! Fazendo login...');
                  
                  await new Promise(resolve => setTimeout(resolve, 500));
                  
                  const { data: retryData, error: retryError } = await supabase.auth.signInWithPassword({
                    email: signupEmail,
                    password: signupPassword,
                  });
                  
                  if (retryError) {
                    toast.error('Senha incorreta para esta conta. Tente fazer login na aba "Entrar".');
                    setIsLoading(false);
                    return;
                  }
                  
                  toast.success('Login realizado com sucesso!');
                  onAuthSuccess();
                  return;
                } else {
                  toast.error('Não foi possível confirmar o email. Entre em contato com o administrador.');
                  setIsLoading(false);
                  return;
                }
              } catch (confirmError) {
                console.error('Error confirming email:', confirmError);
                toast.error('Erro ao confirmar email. Entre em contato com o administrador.');
                setIsLoading(false);
                return;
              }
            } else if (loginError.message.includes('Invalid login credentials')) {
              toast.error('Senha incorreta para esta conta. Tente fazer login na aba "Entrar".');
            } else {
              toast.error('Erro ao fazer login: ' + loginError.message);
            }
            setIsLoading(false);
            return;
          }
          
          console.log('Login successful for existing user:', loginData.user.email);
          toast.success('Login realizado com sucesso!');
          onAuthSuccess();
          return;
        }
        
        throw new Error(data.error || `Erro ao criar conta (${response.status})`);
      }
      
      toast.success('Conta criada! Fazendo login automático...');
      
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
        email: signupEmail,
        password: signupPassword,
      });
      
      if (loginError) {
        console.error('Auto-login error:', loginError);
        toast.info('Conta criada com sucesso! Use suas credenciais para fazer login.');
        
        setLoginEmail(signupEmail);
        setLoginPassword(signupPassword);
        
        setTimeout(() => {
          const loginTab = document.querySelector('[value="login"]') as HTMLElement;
          if (loginTab) loginTab.click();
        }, 500);
      } else {
        toast.success('Login realizado com sucesso!');
        onAuthSuccess();
      }
      
      // Clear signup fields
      setSignupFirstName('');
      setSignupLastName('');
      setSignupEmail('');
      setSignupPassword('');
      
    } catch (error: any) {
      console.error('Signup error:', error);
      toast.error(error.message || 'Erro ao criar conta');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-orange-100 p-4">
      <Card className="w-full max-w-md shadow-2xl border-orange-100">
        <CardHeader className="space-y-4 pb-6">
          {/* Logo da Qaracter */}
          <div className="flex items-center justify-center mb-2">
            <img 
              src={qaracterLogo} 
              alt="Qaracter" 
              className="h-20 w-auto"
            />
          </div>
          <CardTitle className="text-2xl font-bold text-center text-gray-900">
            Talent Flow
          </CardTitle>
          <CardDescription className="text-center text-base text-gray-600">
            Sistema de Recrutamento e Seleção ATS
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login" className="text-base">Entrar</TabsTrigger>
              <TabsTrigger value="signup" className="text-base">Cadastrar</TabsTrigger>
            </TabsList>
            
            {/* LOGIN TAB */}
            <TabsContent value="login" className="space-y-4">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="seu@email.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    autoComplete="email"
                    disabled={isLoading}
                    required
                    className="h-11"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="login-password">Senha</Label>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      autoComplete="current-password"
                      disabled={isLoading}
                      required
                      className="h-11 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      tabIndex={-1}
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full h-11 text-base bg-orange-500 hover:bg-orange-600 text-white" 
                  disabled={isLoading || !loginEmail || !loginPassword}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Entrando...
                    </>
                  ) : (
                    'Entrar'
                  )}
                </Button>
              </form>
              
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Primeira vez aqui?</span>
                </div>
              </div>
              
              <div className="p-4 bg-gradient-to-r from-orange-50 to-orange-100 border border-orange-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-orange-900 mb-1">
                      Ainda não tem uma conta?
                    </p>
                    <p className="text-xs text-orange-700">
                      Clique na aba <strong>"Cadastrar"</strong> acima para criar sua conta gratuitamente. 
                      O cadastro é rápido e você poderá acessar o sistema imediatamente.
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>
            
            {/* SIGNUP TAB */}
            <TabsContent value="signup" className="space-y-4">
              <form onSubmit={handleSignup} className="space-y-4">
                {/* First Name and Last Name */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="signup-first-name">Nome</Label>
                    <div className="relative">
                      <Input
                        id="signup-first-name"
                        type="text"
                        placeholder="João"
                        value={signupFirstName}
                        onChange={(e) => setSignupFirstName(e.target.value)}
                        autoComplete="given-name"
                        disabled={isLoading}
                        required
                        className={`h-11 pr-10 ${firstNameError ? 'border-red-500' : signupFirstName.length >= 2 ? 'border-green-500' : ''}`}
                      />
                      {signupFirstName && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          {firstNameError ? (
                            <XCircle className="w-3 h-3 text-red-500" />
                          ) : signupFirstName.length >= 2 ? (
                            <CheckCircle2 className="w-3 h-3 text-green-500" />
                          ) : null}
                        </div>
                      )}
                    </div>
                    {firstNameError && (
                      <p className="text-xs text-red-500 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {firstNameError}
                      </p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-last-name">Sobrenome</Label>
                    <div className="relative">
                      <Input
                        id="signup-last-name"
                        type="text"
                        placeholder="Silva"
                        value={signupLastName}
                        onChange={(e) => setSignupLastName(e.target.value)}
                        autoComplete="family-name"
                        disabled={isLoading}
                        required
                        className={`h-11 pr-10 ${lastNameError ? 'border-red-500' : signupLastName.length >= 2 ? 'border-green-500' : ''}`}
                      />
                      {signupLastName && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          {lastNameError ? (
                            <XCircle className="w-3 h-3 text-red-500" />
                          ) : signupLastName.length >= 2 ? (
                            <CheckCircle2 className="w-3 h-3 text-green-500" />
                          ) : null}
                        </div>
                      )}
                    </div>
                    {lastNameError && (
                      <p className="text-xs text-red-500 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {lastNameError}
                      </p>
                    )}
                  </div>
                </div>
                
                {/* Email Field */}
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <div className="relative">
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="seu@email.com"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      autoComplete="email"
                      disabled={isLoading}
                      required
                      className={`h-11 pr-10 ${emailError ? 'border-red-500' : signupEmail && validateEmail(signupEmail) ? 'border-green-500' : ''}`}
                    />
                    {signupEmail && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        {emailError ? (
                          <XCircle className="w-4 h-4 text-red-500" />
                        ) : validateEmail(signupEmail) ? (
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        ) : null}
                      </div>
                    )}
                  </div>
                  {emailError && (
                    <p className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {emailError}
                    </p>
                  )}
                </div>
                
                {/* Password Field */}
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Senha</Label>
                  <div className="relative">
                    <Input
                      id="signup-password"
                      type={showSignupPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      autoComplete="new-password"
                      disabled={isLoading}
                      required
                      minLength={6}
                      className={`h-11 pr-10 ${passwordError ? 'border-red-500' : signupPassword.length >= 6 ? 'border-green-500' : ''}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPassword(!showSignupPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      tabIndex={-1}
                    >
                      {showSignupPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  
                  {/* Password Strength Indicator */}
                  {signupPassword && (
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              passwordStrength < 40 ? 'bg-red-500' :
                              passwordStrength < 70 ? 'bg-yellow-500' :
                              'bg-green-500'
                            }`}
                            style={{ width: `${passwordStrength}%` }}
                          />
                        </div>
                        <span className={`text-xs font-medium ${
                          passwordStrength < 40 ? 'text-red-600' :
                          passwordStrength < 70 ? 'text-yellow-600' :
                          'text-green-600'
                        }`}>
                          {passwordStrengthLabel}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">
                        Use letras maiúsculas, minúsculas, números e símbolos para uma senha forte
                      </p>
                    </div>
                  )}
                  
                  {passwordError && (
                    <p className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {passwordError}
                    </p>
                  )}
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full h-11 text-base mt-6 bg-orange-500 hover:bg-orange-600 text-white" 
                  disabled={
                    isLoading || 
                    !signupFirstName || 
                    !signupLastName || 
                    !signupEmail || 
                    !signupPassword ||
                    !!emailError ||
                    !!passwordError ||
                    !!firstNameError ||
                    !!lastNameError
                  }
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Criando conta...
                    </>
                  ) : (
                    'Criar Conta'
                  )}
                </Button>
              </form>
              
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-blue-700">
                  <strong>🔒 Segurança:</strong> Seus dados são protegidos pela LGPD. 
                  A senha deve ter no mínimo 6 caracteres.
                </p>
              </div>
              
              <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-xs text-green-800">
                  <strong>✅ MVP Simplificado:</strong> Sua conta é ativada automaticamente. 
                  Você poderá fazer login imediatamente após o cadastro.
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}