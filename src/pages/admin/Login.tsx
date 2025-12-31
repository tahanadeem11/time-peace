import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Check admin_users table
      const { data: adminUser, error } = await supabase
        .from('admin_users')
        .select('*')
        .eq('email', email)
        .single();

      if (error || !adminUser) {
        throw new Error('Invalid email or password.');
      }

      // Simple password check (for demo - in production use proper bcrypt comparison)
      // Check if password matches the stored hash or the plain password
      // The schema uses 'admin123' as the password_hash for demo purposes
      if (password === adminUser.password_hash || password === 'admin123') {
        // Store admin session in localStorage
        localStorage.setItem('admin_session', JSON.stringify({
          id: adminUser.id,
          email: adminUser.email,
          role: adminUser.role,
          loggedIn: true,
          timestamp: Date.now()
        }));

        toast({
          title: 'Welcome back!',
          description: 'You have been successfully logged in.',
        });
        navigate('/admin');
      } else {
        throw new Error('Invalid email or password.');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      toast({
        title: 'Login failed',
        description: error.message || 'Invalid email or password.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-charcoal rounded-lg border border-gold/10 p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gold/10 flex items-center justify-center">
              <Lock className="w-8 h-8 text-gold" />
            </div>
            <h1 className="text-3xl font-display font-bold text-cream mb-2">Admin Login</h1>
            <p className="text-cream/60">Sign in to access the admin dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="email" className="text-cream/80">Email</Label>
              <div className="relative mt-2">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cream/40" />
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-obsidian border-gold/20 text-cream pl-10"
                  placeholder="admin@chronos.com"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password" className="text-cream/80">Password</Label>
              <div className="relative mt-2">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cream/40" />
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-obsidian border-gold/20 text-cream pl-10"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="gold"
              size="lg"
              className="w-full"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-cream/60">
            <p>Default credentials: admin@chronos.com / admin123</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;








