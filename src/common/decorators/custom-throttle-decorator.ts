import { Throttle } from '@nestjs/throttler';

//strict throttle  for auth and payments
export const StrictThrottle = () => {
  return Throttle({
    default: {
      ttl: 1000,
      limit: 10,
    },
  });
};

export const ModerateThrottle = () => {
  return Throttle({
    default: {
      ttl: 1000,
      limit: 5,
    },
  });
};

//Relaxed throttle for orders and other non auth and non payment routes for read calls

export const RelaxedThrottle = () => {
  return Throttle({
    default: {
      ttl: 1000,
      limit: 20,
    },
  });
};
