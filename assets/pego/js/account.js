const field = (id) => document.getElementById(id);
const login = field('loginTab');
const register = field('registerTab');
const mode = field('authMode');
const name = field('fullName');
const password = field('password');
const togglePassword = field('togglePassword');

function showPassword(show) {
  password.type = show ? 'text' : 'password';
  togglePassword.textContent = show ? 'مخفی' : 'نمایش';
  togglePassword.setAttribute('aria-pressed', String(show));
}

// هر دو حالت از یک فرم استفاده می‌کنند و mode فقط وضعیت نمایشی فرم را مشخص می‌کند.
function setMode(registering, initial = false) {
  mode.value = registering ? 'register' : 'login';
  field('nameField').classList.toggle('hidden', !registering);
  name.disabled = !registering;
  name.required = registering;
  login.classList.toggle('active', !registering);
  register.classList.toggle('active', registering);
  login.setAttribute('aria-selected', String(!registering));
  register.setAttribute('aria-selected', String(registering));
  field('formDescription').textContent = registering ? 'حساب خودت را در پگو بساز.' : 'به پگو خوش اومدی.';
  field('submitBtn').textContent = registering ? 'ساخت حساب' : 'ورود به حساب';
  field('switchAuth').textContent = registering ? 'وارد شو' : 'ثبت‌نام کن';
  document.querySelector('.auth-footer span').textContent = registering ? 'حساب داری؟' : 'حساب نداری؟';
  field('recoveryLink')?.classList.toggle('hidden', registering);
  password.autocomplete = registering ? 'new-password' : 'current-password';
  if (!initial) password.value = '';
  showPassword(false);
}

login.addEventListener('click', () => setMode(false));
register.addEventListener('click', () => setMode(true));
field('switchAuth').addEventListener('click', () => setMode(mode.value === 'login'));
togglePassword.addEventListener('click', () => showPassword(password.type === 'password'));
setMode(mode.value === 'register', true);
