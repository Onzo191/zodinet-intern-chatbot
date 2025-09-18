import { createMap, forMember, mapFrom } from '@automapper/core';
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import { Injectable } from '@nestjs/common';
import { OrganizationDTO } from 'src/modules/organization/dto/organization.dto';
import { Organization } from 'src/modules/organization/entities/organization.entity';
import { SiteDTO } from 'src/modules/site/dto/site.dto';
import { Site } from 'src/modules/site/entities/site.entity';
import { UserDTO } from 'src/modules/user/dto/user.dto';
import { User } from 'src/modules/user/entities/user.entity';

@Injectable()
export class SiteProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper) {
    super(mapper);
  }

  public override get profile() {
    return (mapper) => {
      createMap(mapper, User, UserDTO);
      createMap(mapper, UserDTO, User);

      createMap(mapper, Organization, OrganizationDTO);
      createMap(mapper, OrganizationDTO, Organization);

      createMap(
        mapper,
        Site,
        SiteDTO,
        forMember(
          (dest) => dest.id,
          mapFrom((src) => src.id),
        ),
        forMember(
          (dest) => dest.name,
          mapFrom((src) => src.name),
        ),
        forMember(
          (dest) => dest.url,
          mapFrom((src) => src.url),
        ),
        forMember(
          (dest) => dest.owner,
          mapFrom((src) => src.owner),
        ),
        forMember(
          (dest) => dest.organization,
          mapFrom((src) => src.organization),
        ),
        forMember(
          (dest) => dest.knowledgeBaseStatus,
          mapFrom((src) => src.knowledgeBaseStatus),
        ),
        forMember(
          (dest) => dest.enable,
          mapFrom((src) => src.enable),
        ),
        forMember(
          (dest) => dest.description,
          mapFrom((src) => src.description || null),
        ),
        forMember(
          (dest) => dest.businessHours,
          mapFrom((src) => src.businessHours || null),
        ),
        forMember(
          (dest) => dest.contactInfo,
          mapFrom((src) => src.contactInfo || null),
        ),
        forMember(
          (dest) => dest.chatbotInstructions,
          mapFrom((src) => src.chatbotInstructions || null),
        ),
        forMember(
          (dest) => dest.logo,
          mapFrom((src) => src.logo || null),
        ),
        forMember(
          (dest) => dest.timezone,
          mapFrom((src) => src.timezone),
        ),
        forMember(
          (dest) => dest.createdAt,
          mapFrom((src) => src.createdAt),
        ),
        forMember(
          (dest) => dest.updatedAt,
          mapFrom((src) => src.updatedAt),
        ),
      );

      createMap(mapper, SiteDTO, Site);
    };
  }
}
