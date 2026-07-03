// auth.js — Stackly Electronics Authentication JavaScript
'use strict';

{
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  // ── EYE TOGGLE ──
  const initEyeToggles = () => {
    $$('.input-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = btn.previousElementSibling || btn.parentElement.querySelector('input');
        if (!input) return;
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        btn.textContent = isPassword ? '🙈' : '👁️';
      });
    });
  };

  // ── VALIDATION HELPERS ──
  const validators = {
    name: (val) => {
      if (!val) return 'Full name is required';
      if (!/^[a-zA-Z\s]+$/.test(val)) return 'Name should contain letters only';
      if (val.trim().length < 2) return 'Name must be at least 2 characters';
      if (val.trim().length > 16) return 'Name must be 16 characters or less';
      return null;
    },
    email: (val) => {
      if (!val) return 'Email is required';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) return 'Please enter a valid email address';
      return null;
    },
    mobile: (val) => {
      if (!val) return 'Mobile number is required';
      if (!/^\d{10}$/.test(val)) return 'Mobile number must be exactly 10 digits';
      return null;
    },
    password: (val) => {
      if (!val) return 'Password is required';
      if (val.length < 8) return 'Password must be at least 8 characters';
      if (!/[A-Z]/.test(val)) return 'Must contain at least one uppercase letter';
      if (!/[a-z]/.test(val)) return 'Must contain at least one lowercase letter';
      if (!/[0-9]/.test(val)) return 'Must contain at least one number';
      if (!/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(val)) return 'Must contain at least one special character';
      return null;
    },
    confirmPassword: (val, password) => {
      if (!val) return 'Please confirm your password';
      if (val !== password) return 'Passwords do not match';
      return null;
    }
  };

  // ── SHOW FIELD ERROR ──
  const showError = (inputEl, msg) => {
    inputEl.classList.remove('success');
    inputEl.classList.add('error');
    const errEl = inputEl.closest('.form-group')?.querySelector('.field-error') ||
                  inputEl.parentElement?.nextElementSibling;
    if (errEl && errEl.classList.contains('field-error')) {
      errEl.textContent = '⚠ ' + msg;
      errEl.classList.remove('hidden');
    }
  };

  const showSuccess = (inputEl) => {
    inputEl.classList.remove('error');
    inputEl.classList.add('success');
    const errEl = inputEl.closest('.form-group')?.querySelector('.field-error') ||
                  inputEl.parentElement?.nextElementSibling;
    if (errEl && errEl.classList.contains('field-error')) {
      errEl.textContent = '';
      errEl.classList.add('hidden');
    }
  };

  const clearField = (inputEl) => {
    inputEl.classList.remove('error', 'success');
  };

  // ── PASSWORD STRENGTH ──
  const getStrength = (password) => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) score++;
    return Math.min(4, Math.floor(score * 4 / 5));
  };

  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['', '#EF4444', '#F97316', '#EAB308', '#10B981'];

  const initPasswordStrength = () => {
    const pwInput = $('#reg-password');
    const fill = $('.strength-fill');
    const label = $('.strength-label');
    if (!pwInput || !fill) return;

    pwInput.addEventListener('input', () => {
      const s = getStrength(pwInput.value);
      fill.className = `strength-fill strength-${s}`;
      fill.style.background = strengthColors[s];
      fill.style.width = (s * 25) + '%';
      if (label) {
        label.textContent = pwInput.value ? strengthLabels[s] : '';
        label.style.color = strengthColors[s];
      }
    });
  };

  // ── CHARACTER COUNTER ──
  const initCharCounter = () => {
    const nameInput = $('#reg-name');
    const counter = document.getElementById('name-counter');
    if (!nameInput || !counter) return;
    nameInput.addEventListener('input', () => {
      const len = nameInput.value.length;
      counter.textContent = `${len}/16`;
      counter.style.color = len > 13 ? '#EAB308' : len === 16 ? '#EF4444' : 'var(--white-40)';
    });
  };

  // ── LIVE VALIDATION ──
  const initLiveValidation = () => {
    // Name
    const nameInput = $('#reg-name');
    if (nameInput) {
      nameInput.addEventListener('input', () => {
        // Filter non-alpha
        nameInput.value = nameInput.value.replace(/[^a-zA-Z\s]/g, '').slice(0, 16);
        if (nameInput.value) {
          const err = validators.name(nameInput.value);
          err ? showError(nameInput, err) : showSuccess(nameInput);
        }
      });
      nameInput.addEventListener('blur', () => {
        const err = validators.name(nameInput.value);
        err ? showError(nameInput, err) : showSuccess(nameInput);
      });
    }

    // Email
    const emailInputs = $$('#reg-email, #login-email');
    emailInputs.forEach(emailInput => {
      emailInput.addEventListener('blur', () => {
        if (!emailInput.value) return clearField(emailInput);
        const err = validators.email(emailInput.value);
        err ? showError(emailInput, err) : showSuccess(emailInput);
      });
    });

    // Mobile
    const mobileInput = $('#reg-mobile');
    if (mobileInput) {
      mobileInput.addEventListener('input', () => {
        mobileInput.value = mobileInput.value.replace(/\D/g, '').slice(0, 10);
      });
      mobileInput.addEventListener('blur', () => {
        if (!mobileInput.value) return clearField(mobileInput);
        const err = validators.mobile(mobileInput.value);
        err ? showError(mobileInput, err) : showSuccess(mobileInput);
      });
    }

    // Password
    const pwInputs = $$('#reg-password, #login-password');
    pwInputs.forEach(pwInput => {
      pwInput.addEventListener('blur', () => {
        if (!pwInput.value) return clearField(pwInput);
        // Only validate strength for registration
        if (pwInput.id === 'reg-password') {
          const err = validators.password(pwInput.value);
          err ? showError(pwInput, err) : showSuccess(pwInput);
        } else {
          // Login password check (non-empty only)
          if (pwInput.value.trim().length > 0) {
            showSuccess(pwInput);
          } else {
            showError(pwInput, 'Password is required');
          }
        }
      });
    });

    // Confirm password
    const confirmPw = $('#reg-confirm-password');
    if (confirmPw) {
      confirmPw.addEventListener('blur', () => {
        const pw = $('#reg-password')?.value || '';
        if (!confirmPw.value) return clearField(confirmPw);
        const err = validators.confirmPassword(confirmPw.value, pw);
        err ? showError(confirmPw, err) : showSuccess(confirmPw);
      });
    }
  };

  // ── REGISTRATION FORM ──
  const initRegisterForm = () => {
    const form = document.getElementById('register-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      const name = $('#reg-name');
      const email = $('#reg-email');
      const mobile = $('#reg-mobile');
      const password = $('#reg-password');
      const confirmPw = $('#reg-confirm-password');

      // Validate all
      const nameErr = validators.name(name?.value || '');
      if (nameErr) { showError(name, nameErr); isValid = false; }
      else if (name) showSuccess(name);

      const emailErr = validators.email(email?.value || '');
      if (emailErr) { showError(email, emailErr); isValid = false; }
      else if (email) showSuccess(email);

      const mobileErr = validators.mobile(mobile?.value || '');
      if (mobileErr) { showError(mobile, mobileErr); isValid = false; }
      else if (mobile) showSuccess(mobile);

      const pwErr = validators.password(password?.value || '');
      if (pwErr) { showError(password, pwErr); isValid = false; }
      else if (password) showSuccess(password);

      const cpErr = validators.confirmPassword(confirmPw?.value || '', password?.value || '');
      if (cpErr) { showError(confirmPw, cpErr); isValid = false; }
      else if (confirmPw) showSuccess(confirmPw);

      if (!isValid) {
        if (window.showToast) showToast('Please fix the errors above.', 'error');
        return;
      }

      // Show loading
      const submitBtn = form.querySelector('.auth-submit');
      if (submitBtn) {
        submitBtn.innerHTML = '<span>Creating Account... ⏳</span>';
        submitBtn.disabled = true;
      }

      setTimeout(() => {
        if (window.showToast) showToast('🎉 Account created successfully! Redirecting to login...', 'success');
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 1500);
      }, 500);
    });
  };

  // ── LOGIN FORM ──
  const initLoginForm = () => {
    const form = document.getElementById('login-form');
    if (!form) return;

    // Remember me
    const rememberMe = $('#remember-me');
    const savedEmail = localStorage.getItem('stackly_email');
    const loginEmail = $('#login-email');
    if (savedEmail && loginEmail) loginEmail.value = savedEmail;
    if (rememberMe && savedEmail) rememberMe.checked = true;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      const email = $('#login-email');
      const password = $('#login-password');
      const role = $('#login-role');

      const emailErr = validators.email(email?.value || '');
      if (emailErr) { showError(email, emailErr); isValid = false; }
      else if (email) showSuccess(email);

      // Relax login password criteria (non-empty only)
      let pwErr = null;
      if (!password?.value || password.value.trim().length === 0) {
        pwErr = 'Password is required';
        showError(password, pwErr);
        isValid = false;
      } else {
        showSuccess(password);
      }

      if (!role?.value) {
        const roleErr = document.getElementById('role-error');
        if (roleErr) { roleErr.textContent = '⚠ Please select your role'; roleErr.style.display = 'flex'; }
        isValid = false;
      } else {
        const roleErr = document.getElementById('role-error');
        if (roleErr) roleErr.style.display = 'none';
      }

      // Check Remember me
      const rememberCheckbox = $('#remember-me');
      const rememberErr = document.getElementById('remember-error');
      if (rememberCheckbox && !rememberCheckbox.checked) {
        if (rememberErr) {
          rememberErr.textContent = '⚠ Please click on "Remember me" to login.';
          rememberErr.style.display = 'block';
        }
        isValid = false;
      } else if (rememberErr) {
        rememberErr.style.display = 'none';
      }


      if (!isValid) {
        if (window.showToast) showToast('Please check all input details.', 'error');
        return;
      }

      // Remember me
      if (rememberMe?.checked && email) {
        localStorage.setItem('stackly_email', email.value);
      } else {
        localStorage.removeItem('stackly_email');
      }

      // Show loading
      const submitBtn = form.querySelector('.auth-submit');
      if (submitBtn) {
        submitBtn.innerHTML = '<span>Signing In... ⏳</span>';
        submitBtn.disabled = true;
      }

      setTimeout(() => {
        if (window.showToast) showToast('✅ Login successful! Redirecting...', 'success');
        const selectedRole = role?.value;
        setTimeout(() => {
          if (selectedRole === 'admin') {
            window.location.href = 'admin-dashboard.html';
          } else {
            window.location.href = 'user-dashboard.html';
          }
        }, 1000);
      }, 1200);
    });
  };

  // ── FORGOT PASSWORD ──
  const initForgotPassword = () => {
    const forgotLink = document.getElementById('forgot-link');
    if (!forgotLink) return;
    forgotLink.addEventListener('click', (e) => {
      e.preventDefault();
      const email = $('#login-email')?.value;
      if (!email || validators.email(email)) {
        if (window.showToast) showToast('Please enter your email address first.', 'info');
        return;
      }
      if (window.showToast) showToast(`📧 Password reset link sent to ${email}`, 'success', 4000);
    });
  };

  // ── INIT ──
  document.addEventListener('DOMContentLoaded', () => {
    initEyeToggles();
    initLiveValidation();
    initPasswordStrength();
    initCharCounter();
    initRegisterForm();
    initLoginForm();
    initForgotPassword();
  });
}
