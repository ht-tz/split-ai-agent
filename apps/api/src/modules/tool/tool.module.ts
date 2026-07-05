import { Module } from '@nestjs/common';
import { ToolService } from './tool.service';
import { ToolController } from './tool.controller';
import { GenerateImageTool } from './builtin/generate-image.tool';
import { WebSearchTool } from './builtin/web-search.tool';
import { CodeRunnerTool } from './builtin/code-runner.tool';

@Module({
  controllers: [ToolController],
  providers: [ToolService, GenerateImageTool, WebSearchTool, CodeRunnerTool],
  exports: [ToolService],
})
export class ToolModule {}
