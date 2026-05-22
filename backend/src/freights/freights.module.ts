import { Module } from '@nestjs/common';
import { FreightsService } from './freights.service';
import { FreightsController } from './freights.controller';

@Module({
  providers: [FreightsService],
  controllers: [FreightsController],
})
export class FreightsModule {}
