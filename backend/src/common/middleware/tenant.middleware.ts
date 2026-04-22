import { Injectable, NestMiddleware, ForbiddenException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Extract tenant_id and company_id from headers or JWT payload
    const tenant_id = req.headers['x-tenant-id'] as string;
    const company_id = req.headers['x-company-id'] as string;

    // For now, we'll inject these from headers. In production, these would come from JWT
    if (!tenant_id || !company_id) {
      throw new ForbiddenException(
        'Missing required headers: x-tenant-id, x-company-id',
      );
    }

    // Inject into request
    (req as any).tenant_id = tenant_id;
    (req as any).company_id = company_id;

    next();
  }
}

@Injectable()
export class CompanyAccessMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // In production, this would validate that the user has access to the specified company
    // For now, we'll just pass through
    const tenant_id = (req as any).tenant_id;
    const company_id = (req as any).company_id;

    if (!tenant_id || !company_id) {
      throw new ForbiddenException(
        'Missing required tenant/company information',
      );
    }

    next();
  }
}
