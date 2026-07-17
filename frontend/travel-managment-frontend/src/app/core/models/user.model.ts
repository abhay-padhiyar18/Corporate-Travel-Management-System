export type Role = 'Employee' | 'Manager' | 'Finance' | 'Admin';

export interface User {
  id: number;
  username: string;
  email: string;
  role: Role;
  name: string;
  avatar?: string;
  phoneNumber?: string;
  address?: string;
  department?: string;
}
