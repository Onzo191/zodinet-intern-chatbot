import { createMap, forMember, mapFrom } from '@automapper/core';
import { AutomapperProfile, InjectMapper } from '@automapper/nestjs';
import { Injectable } from '@nestjs/common';
import { SiteDTO } from 'src/modules/site/dto/site.dto';
import { Site } from 'src/modules/site/entities/site.entity';
import { UserDTO } from 'src/modules/user/dto/user.dto';
import { User } from 'src/modules/user/entities/user.entity';
import { Conversation } from '../../modules/conversation/entities/conversation.entity';
import { ConversationDTO } from '../../modules/conversation/dto/conversation.dto';

@Injectable()
export class ConversationProfile extends AutomapperProfile {
  constructor(@InjectMapper() mapper) {
    super(mapper);
  }

  public override get profile() {
    return (mapper) => {
      createMap(mapper, User, UserDTO);
      createMap(mapper, UserDTO, User);

      createMap(
        mapper,
        Site,
        SiteDTO,
        forMember(
          (dest) => dest.businessHours,
          mapFrom((src) => src.businessHours || null),
        ),
        forMember(
          (dest) => dest.contactInfo,
          mapFrom((src) => src.contactInfo || null),
        ),
      );
      createMap(mapper, SiteDTO, Site);

      // createMap(mapper, Conversation, ConversationDTO);
      createMap(
        mapper,
        Conversation,
        ConversationDTO,
        forMember(
          (dest) => dest.feedback,
          mapFrom((src) => src.feedback || null),
        ),
      );
      createMap(mapper, ConversationDTO, Conversation);
    };
  }
}
