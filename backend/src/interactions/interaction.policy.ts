import { Policy } from '@nestjs/authorization';
import { isStaff } from '../customers/customer.policy.js';
import type { User } from '../users/user.interface.js';

// There is no update or delete: the history is a permanent record.
@Policy()
export class InteractionPolicy {
  view(user: User | null): boolean {
    return isStaff(user);
  }

  create(user: User | null): boolean {
    return isStaff(user);
  }
}
