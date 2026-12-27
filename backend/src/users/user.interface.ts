export type UserRole = 'admin' | 'employee';

// The signed-in user as the rest of the app sees it: never the password hash.
export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  organizationId: number;
  organizationName: string;
}

// Gives @CurrentUser() and the authentication package our user type.
declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: User;
  }
}
