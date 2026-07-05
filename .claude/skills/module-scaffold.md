# Module Scaffold Skill

快速创建新的 NestJS 模块或 React 页面。

## 使用方式

当用户需要创建新模块时，根据参数生成完整代码。

## 后端模块模板

创建 `apps/api/src/modules/<name>/` 目录，包含：

### <name>.module.ts
```typescript
import { Module } from '@nestjs/common';
import { <Name>Service } from './<name>.service';
import { <Name>Controller } from './<name>.controller';

@Module({
  controllers: [<Name>Controller],
  providers: [<Name>Service],
  exports: [<Name>Service],
})
export class <Name>Module {}
```

### <name>.controller.ts
- 使用 @ApiTags, @ApiOperation 装饰器
- 使用 JwtAuthGuard 保护路由
- 使用 CurrentUser 获取用户信息

### <name>.service.ts
- 注入 PrismaService
- 实现 CRUD 操作
- 包含错误处理

### dto/index.ts
- 使用 class-validator 验证
- 使用 @ApiProperty 装饰器

## 前端页面模板

创建 `apps/web/src/pages/<name>/` 目录，包含：

### <Name>Page.tsx
- React 19 函数组件
- lucide-react 图标
- Tailwind CSS 样式
- 导出 default 组件

### 对应的 API 客户端
创建 `apps/web/src/api/<name>.ts`

### 对应的路由
更新 `apps/web/src/router/index.tsx`

## 注意事项

1. 在 app.module.ts 注册新模块
2. 使用 camelCase 命名文件
3. 使用 PascalCase 命名类和组件
4. 所有公共方法必须有中文注释
