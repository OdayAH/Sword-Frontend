export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
  date_of_birth: string;
  phone: string;

};

export type LoginPayload = {
  email: string;
  password: string;
};

export function validateEmail(email: string): string | null {
  const v = email.trim();
  if (!v) return "Email cannot be empty";

  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  if (!ok) return "Invalid email format";

  return null;
}

export function validatePassword(password: string): string | null {
  const v = password;

  if (!v.trim()) return "Password cannot be empty";
  if (v.length < 8) return "Password must be at least 8 characters";
  if (/\s/.test(v)) return "Password cannot contain spaces";
  if (!/[A-Z]/.test(v)) return "Password must contain at least one capital letter";
  if (!/[0-9]/.test(v)) return "Password must contain at least one number";
  if (!/[^a-zA-Z0-9]/.test(v)) return "Password must contain at least one special character";

  return null;
}

export function validateName(name: string): string | null {
  const v = name.trim();
  if (!v) return "Name cannot be empty";
  return null;
}

export function validateRegister(payload: RegisterPayload): string[] {
  const errors: string[] = [];

  const nameErr = validateName(payload.name);
  if (nameErr) errors.push(nameErr);

  const emailErr = validateEmail(payload.email);
  if (emailErr) errors.push(emailErr);

  const passErr = validatePassword(payload.password);
  if (passErr) errors.push(passErr);

  return errors;
}

export function validateLogin(payload: LoginPayload): string[] {
  const errors: string[] = [];

  const emailErr = validateEmail(payload.email);
  if (emailErr) errors.push(emailErr);

  const passErr = validatePassword(payload.password);
  if (passErr) errors.push(passErr);

  return errors;
}
