// توليد تجزئة كلمة مرور للمعلمة: npm run hash-password -- "كلمة المرور"
import { hashPassword } from '../core/auth.js';
const pw = process.argv[2];
if (!pw || pw.length < 8) { console.error('اكتبي كلمة مرور لا تقل عن ٨ أحرف'); process.exit(1); }
console.log(await hashPassword(pw));
