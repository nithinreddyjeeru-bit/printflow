import { one,run } from '../lib/db';
import { passwordHash } from '../lib/security';
const [command,email]=process.argv.slice(2);
if(!email||!['promote','reset-password'].includes(command)){console.error('Usage: npm run admin -- promote owner@example.com | reset-password owner@example.com (reads PRINTFLOW_RESET_PASSWORD from environment)');process.exit(1);}
const user=one('SELECT id FROM users WHERE email=?',email.toLowerCase());if(!user){console.error('Account not found. Register it first.');process.exit(1);}
if(command==='promote'){run('UPDATE users SET admin=1 WHERE id=?',user.id);console.log('Account granted local platform administrator access.');}
else{const password=process.env.PRINTFLOW_RESET_PASSWORD;if(!password||password.length<12)throw Error('Set PRINTFLOW_RESET_PASSWORD to a password of at least 12 characters.');run('UPDATE users SET password=? WHERE id=?',passwordHash(password),user.id);run('DELETE FROM sessions WHERE user_id=?',user.id);console.log('Password updated; all existing sessions revoked.');}
