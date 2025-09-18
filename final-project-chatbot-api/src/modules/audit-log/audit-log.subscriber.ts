/*eslint-disable*/
import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  UpdateEvent,
  RemoveEvent,
} from 'typeorm';
import { AuditLog } from './entities/audit-log.entity';

@EventSubscriber()
export class AuditLogSubscriber implements EntitySubscriberInterface {
  public async afterInsert(event: InsertEvent<any>) {
    if (event.metadata.name === 'AuditLog') return;

    await event.manager.getRepository(AuditLog).save({
      action: 'INSERT',
      entity: event.metadata.name,
      entityId: event.entity?.id ?? null,
      oldValue: null,
      newValue: event.entity,
    });
  }

  public async afterUpdate(event: UpdateEvent<any>) {
    if (event.metadata.name === 'AuditLog') return;

    await event.manager.getRepository(AuditLog).save({
      action: 'UPDATE',
      entity: event.metadata.name,
      entityId: event.entity?.id ?? null,
      oldValue: event.databaseEntity,
      newValue: event.entity,
    });
  }

  public async afterRemove(event: RemoveEvent<any>) {
    if (event.metadata.name === 'AuditLog') return;

    await event.manager.getRepository(AuditLog).save({
      action: 'DELETE',
      entity: event.metadata.name,
      entityId: event.entityId
        ? String(event.entityId)
        : (event.entity?.id ?? null),
      oldValue: event.databaseEntity ?? event.entity,
      newValue: null,
    });
  }
}
