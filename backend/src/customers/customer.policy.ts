import { Policy } from '@nestjs/authorization';
import type { User } from '../users/user.interface.js';

// Who may do what with customers. This only decides on the role; WHICH
// customers a user can reach is limited to their organization by the service.
@Policy()
export class CustomerPolicy {
  view(user: User | null): boolean {
    return isStaff(user);
  }

  create(user: User | null): boolean {
    return isStaff(user);
  }

  update(user: User | null): boolean {
    return isStaff(user);
  }

  delete(user: User | null): boolean {
    return user?.role === 'admin';
  }
}

export function isStaff(user: User | null): boolean {
  return user?.role === 'admin' || user?.role === 'employee';
}
