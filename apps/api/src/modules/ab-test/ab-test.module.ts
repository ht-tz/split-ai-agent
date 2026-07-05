import { Module } from '@nestjs/common';
import { AbTestService } from './ab-test.service';
import { AbTestController } from './ab-test.controller';

@Module({
  controllers: [AbTestController],
  providers: [AbTestService],
  exports: [AbTestService],
})
export class AbTestModule {}
