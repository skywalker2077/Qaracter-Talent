// Helper function to fix unconfirmed users by deleting and recreating them
import { createClient } from "npm:@supabase/supabase-js@2";

export async function fixUnconfirmedUser(email: string, password: string, name: string) {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Missing Supabase credentials');
  }
  
  const supabase = createClient(supabaseUrl, serviceRoleKey);
  
  // Find existing user
  const { data: users, error: listError } = await supabase.auth.admin.listUsers();
  
  if (listError) {
    throw new Error(`Error listing users: ${listError.message}`);
  }
  
  const existingUser = users.users.find((u: any) => u.email === email);
  
  if (existingUser) {
    console.log(`[FIX-USER] Found existing user ${existingUser.id}, deleting...`);
    
    // Delete existing user
    const { error: deleteError } = await supabase.auth.admin.deleteUser(existingUser.id);
    
    if (deleteError) {
      console.error(`[FIX-USER] Error deleting user:`, deleteError.message);
      throw new Error(`Failed to delete user: ${deleteError.message}`);
    }
    
    console.log(`[FIX-USER] User deleted successfully`);
  }
  
  // Create new user with email confirmed
  console.log(`[FIX-USER] Creating new user with confirmed email...`);
  
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    user_metadata: { name },
    email_confirm: true
  });
  
  if (error) {
    console.error(`[FIX-USER] Error creating user:`, error.message);
    throw new Error(`Failed to create user: ${error.message}`);
  }
  
  console.log(`[FIX-USER] User created successfully with ID: ${data.user.id}`);
  console.log(`[FIX-USER] Email confirmed at: ${data.user.email_confirmed_at}`);
  
  return data.user;
}
