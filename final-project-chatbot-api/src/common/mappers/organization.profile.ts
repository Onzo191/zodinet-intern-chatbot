import { createMap } from '@automapper/core';
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import { Injectable } from '@nestjs/common';
import { OrganizationDTO } from 'src/modules/organization/dto/organization.dto';
import { Organization } from 'src/modules/organization/entities/organization.entity';
import { SiteDTO } from 'src/modules/site/dto/site.dto';
import { Site } from 'src/modules/site/entities/site.entity';
import { UserDTO } from 'src/modules/user/dto/user.dto';
import { User } from 'src/modules/user/entities/user.entity';

@Injectable()
export class OrganizationProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper) {
    super(mapper);
  }

  public override get profile() {
    return (mapper) => {
      // Nested mappings
      createMap(mapper, Site, SiteDTO);
      createMap(mapper, User, UserDTO);

      // Main mappings
      createMap(mapper, Organization, OrganizationDTO);
      createMap(mapper, OrganizationDTO, Organization);
    };
  }
}
