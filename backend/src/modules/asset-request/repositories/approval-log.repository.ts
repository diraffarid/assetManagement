import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ApprovalLog, ApprovalAction } from '../entities/approval-log.entity';

@Injectable()
export class ApprovalLogRepository extends Repository<ApprovalLog> {
  constructor(private dataSource: DataSource) {
    super(ApprovalLog, dataSource.createEntityManager());
  }

  async findByRequestId(request_id: string): Promise<ApprovalLog[]> {
    return this.find({
      where: { request_id },
      order: { created_at: 'ASC' },
    });
  }

  async findLatestByRequestId(request_id: string): Promise<ApprovalLog | null> {
    return this.findOne({
      where: { request_id },
      order: { created_at: 'DESC' },
    });
  }

  async findByApprover(approved_by: string): Promise<ApprovalLog[]> {
    return this.find({
      where: { approved_by },
      relations: ['request'],
      order: { created_at: 'DESC' },
    });
  }

  async findByApproverAndRole(
    approved_by: string,
    approver_role: string,
  ): Promise<ApprovalLog[]> {
    return this.find({
      where: { approved_by, approver_role },
      order: { created_at: 'DESC' },
    });
  }

  async findApprovalsByRequest(request_id: string): Promise<ApprovalLog[]> {
    return this.find({
      where: {
        request_id,
        action: ApprovalAction.APPROVED,
      },
      order: { created_at: 'ASC' },
    });
  }

  async findRejectionsByRequest(request_id: string): Promise<ApprovalLog[]> {
    return this.find({
      where: {
        request_id,
        action: ApprovalAction.REJECTED,
      },
      order: { created_at: 'DESC' },
    });
  }

  async hasApproval(request_id: string): Promise<boolean> {
    const count = await this.count({
      where: {
        request_id,
        action: ApprovalAction.APPROVED,
      },
    });
    return count > 0;
  }

  async hasRejection(request_id: string): Promise<boolean> {
    const count = await this.count({
      where: {
        request_id,
        action: ApprovalAction.REJECTED,
      },
    });
    return count > 0;
  }

  async countApprovals(request_id: string): Promise<number> {
    return this.count({
      where: {
        request_id,
        action: ApprovalAction.APPROVED,
      },
    });
  }

  async getApprovalHistory(request_id: string): Promise<ApprovalLog[]> {
    return this.find({
      where: { request_id },
      order: { created_at: 'DESC' },
    });
  }

  async createApprovalLog(
    request_id: string,
    approved_by: string,
    action: ApprovalAction,
    approver_role?: string,
    remarks?: string,
  ): Promise<ApprovalLog> {
    const log = this.create({
      request_id,
      approved_by,
      action,
      approver_role,
      remarks,
    });
    return this.save(log);
  }
}
