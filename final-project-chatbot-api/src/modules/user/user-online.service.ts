import { Injectable } from '@nestjs/common';
import { Redis } from 'ioredis';

export interface OnlineUserInfo {
  id: string;
  role: string;
  email: string;
}

@Injectable()
export class OnlineUserService {
  constructor(private readonly redis: Redis) {}

  private getOrgKey(organizationId: string): string {
    return `online_users:${organizationId}`;
  }

  private getUserKey(userId: string): string {
    return `user_online:${userId}`;
  }

  async addOnlineUser(
    organizationId: string,
    userId: string,
    userInfo: OnlineUserInfo,
  ): Promise<void> {
    const orgKey = this.getOrgKey(organizationId);
    const userKey = this.getUserKey(userId);

    await this.redis.sadd(orgKey, userId);
    await this.redis.setex(userKey, 1800, JSON.stringify(userInfo));
    await this.redis.expire(orgKey, 1800);
  }

  async removeOnlineUser(
    organizationId: string,
    userId: string,
  ): Promise<void> {
    const orgKey = this.getOrgKey(organizationId);
    const userKey = this.getUserKey(userId);

    await this.redis.srem(orgKey, userId);
    await this.redis.del(userKey);
  }

  async getOnlineUsers(organizationId: string): Promise<string[]> {
    const orgKey = this.getOrgKey(organizationId);
    return await this.redis.smembers(orgKey);
  }

  async isUserOnline(userId: string): Promise<boolean> {
    const userKey = this.getUserKey(userId);
    const exists = await this.redis.exists(userKey);
    return exists === 1;
  }

  async refreshUserSession(userId: string): Promise<void> {
    const userKey = this.getUserKey(userId);
    await this.redis.expire(userKey, 1800);
  }
}
