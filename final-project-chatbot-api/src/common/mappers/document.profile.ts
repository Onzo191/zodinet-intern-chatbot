import { createMap } from '@automapper/core';
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import { Mapper } from '@automapper/core';
import { Injectable } from '@nestjs/common';
import { DocumentDTO } from '../../modules/document/dto/document.dto';
import { CreateDocumentDTO } from '../../modules/document/dto/create-document.dto';
import { UpdateDocumentDTO } from '../../modules/document/dto/update-document.dto';
import { Document } from '../../modules/document/entities/document.entity';

@Injectable()
export class DocumentProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper: Mapper) {
    super(mapper);
  }

  public override get profile() {
    return (mapper) => {
      createMap(mapper, Document, DocumentDTO);
      createMap(mapper, DocumentDTO, Document);

      createMap(mapper, CreateDocumentDTO, Document);

      createMap(mapper, UpdateDocumentDTO, Document);
    };
  }
}
